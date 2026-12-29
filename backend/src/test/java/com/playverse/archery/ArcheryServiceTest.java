package com.playverse.archery;

import com.playverse.archery.document.ArcheryLevel;
import com.playverse.archery.document.ArcheryProgress;
import com.playverse.archery.document.ArcherySession;
import com.playverse.archery.repository.ArcheryLevelRepository;
import com.playverse.archery.repository.ArcheryProgressRepository;
import com.playverse.archery.repository.ArcherySessionRepository;
import com.playverse.archery.service.ArcheryLevelConfigService;
import com.playverse.archery.service.ArcheryService;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ArcheryServiceTest {

    private ArcheryLevelRepository levelRepo;
    private ArcherySessionRepository sessionRepo;
    private ArcheryProgressRepository progressRepo;
    private ArcheryLevelConfigService configService;
    private WalletService walletService;
    private ArcheryService service;

    @BeforeEach
    void setUp() {
        levelRepo = Mockito.mock(ArcheryLevelRepository.class);
        sessionRepo = Mockito.mock(ArcherySessionRepository.class);
        progressRepo = Mockito.mock(ArcheryProgressRepository.class);
        configService = new ArcheryLevelConfigService();
        walletService = Mockito.mock(WalletService.class);
        service = new ArcheryService(levelRepo, sessionRepo, progressRepo, configService, walletService);

        Wallet wallet = new Wallet();
        wallet.setUserId("user-1");
        wallet.setDiamondBalance(0L);
        when(walletService.getOrCreateWallet("user-1")).thenReturn(wallet);
        for (int i = 1; i <= 10; i++) {
            when(levelRepo.findByLevelNumber(i)).thenReturn(Optional.of(configService.buildLevel(i)));
        }
    }

    @Test
    void bossLevelHasThreePhasesAndEightRequiredHits() {
        ArcheryLevel boss = configService.buildLevel(10);
        assertTrue(boss.isBoss());
        assertEquals(12, boss.getArrowCount());
        assertEquals(8, boss.getObjectiveValue());
        assertEquals(200L, boss.getRewardCoins());
        assertEquals(3, boss.getBossPhases().size());
    }

    @Test
    void replayCompletedLevelDoesNotDuplicateReward() {
        ArcheryProgress progress = new ArcheryProgress();
        progress.setUserId("user-1");
        progress.setHighestUnlockedLevel(1);

        when(progressRepo.findByUserId("user-1")).thenReturn(Optional.of(progress));
        when(progressRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(sessionRepo.save(any())).thenAnswer(inv -> {
            ArcherySession s = inv.getArgument(0);
            if (s.getId() == null) s.setId("arch-1");
            return s;
        });

        Map<String, Object> started = service.startLevel("user-1", 1);
        ArcherySession s1 = (ArcherySession) started.get("session");
        when(sessionRepo.findByIdAndUserId("arch-1", "user-1")).thenReturn(Optional.of(s1));

        Map<String, Object> first = service.completeLevel("user-1", "arch-1", 120L, 1, 1, 1);
        assertEquals(20L, first.get("coinsEarned"));
        assertEquals(2, progress.getHighestUnlockedLevel());
        verify(walletService, times(1)).creditDiamonds(
            eq("user-1"), eq(20L), eq(TransactionType.GAME_REWARD), eq("arch-1"), eq("archery_win_1_user-1"), anyString()
        );

        // Replay level 1
        ArcherySession s2 = new ArcherySession();
        s2.setId("arch-2");
        s2.setUserId("user-1");
        s2.setLevelNumber(1);
        when(sessionRepo.findByIdAndUserId("arch-2", "user-1")).thenReturn(Optional.of(s2));

        Map<String, Object> replay = service.completeLevel("user-1", "arch-2", 120L, 1, 1, 1);
        assertEquals(0L, replay.get("coinsEarned"));
        assertEquals(false, replay.get("firstClear"));
        verify(walletService, times(1)).creditDiamonds(any(), anyLong(), any(), any(), any(), any());
    }
}
