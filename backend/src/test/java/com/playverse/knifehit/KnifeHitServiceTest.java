package com.playverse.knifehit;

import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.knifehit.document.KnifeHitLevel;
import com.playverse.knifehit.document.KnifeHitProgress;
import com.playverse.knifehit.document.KnifeHitSession;
import com.playverse.knifehit.repository.KnifeHitLevelRepository;
import com.playverse.knifehit.repository.KnifeHitProgressRepository;
import com.playverse.knifehit.repository.KnifeHitSessionRepository;
import com.playverse.knifehit.service.KnifeHitLevelGenerator;
import com.playverse.knifehit.service.KnifeHitService;
import com.playverse.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class KnifeHitServiceTest {

    private KnifeHitLevelRepository levelRepo;
    private KnifeHitSessionRepository sessionRepo;
    private KnifeHitProgressRepository progressRepo;
    private KnifeHitLevelGenerator generator;
    private WalletService walletService;
    private KnifeHitService service;

    @BeforeEach
    void setUp() {
        levelRepo = Mockito.mock(KnifeHitLevelRepository.class);
        sessionRepo = Mockito.mock(KnifeHitSessionRepository.class);
        progressRepo = Mockito.mock(KnifeHitProgressRepository.class);
        generator = new KnifeHitLevelGenerator();
        walletService = Mockito.mock(WalletService.class);
        service = new KnifeHitService(levelRepo, sessionRepo, progressRepo, generator, walletService);

        Wallet wallet = new Wallet();
        wallet.setUserId("user-1");
        wallet.setDiamondBalance(20L);
        when(walletService.getOrCreateWallet("user-1")).thenReturn(wallet);
    }

    @Test
    void generatedLevelsHaveBossesEveryTenthLevel() {
        KnifeHitLevel lvl10 = generator.generateLevel(10);
        assertTrue(lvl10.isBoss());
        assertEquals(1, lvl10.getWorldNumber());
        assertEquals(25L, lvl10.getRewardDiamonds());

        KnifeHitLevel lvl1 = generator.generateLevel(1);
        assertFalse(lvl1.isBoss());
        assertEquals(5L, lvl1.getRewardDiamonds());
    }

    @Test
    void completeLevelUnlocksNextAndCreditsDiamonds() {
        KnifeHitLevel lvl1 = generator.generateLevel(1);
        lvl1.setId("lvl-1");

        KnifeHitProgress progress = new KnifeHitProgress();
        progress.setUserId("user-1");
        progress.setHighestUnlockedLevel(1);
        progress.setLives(3);

        when(levelRepo.findByLevelNumber(1)).thenReturn(Optional.of(lvl1));
        when(progressRepo.findByUserId("user-1")).thenReturn(Optional.of(progress));
        when(progressRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(sessionRepo.save(any())).thenAnswer(inv -> {
            KnifeHitSession s = inv.getArgument(0);
            if (s.getId() == null) s.setId("sess-1");
            return s;
        });

        Map<String, Object> started = service.startGame("user-1", 1);
        KnifeHitSession session = (KnifeHitSession) started.get("session");
        when(sessionRepo.findByIdAndUserId("sess-1", "user-1")).thenReturn(Optional.of(session));

        Map<String, Object> res = service.completeLevel("user-1", "sess-1", 450L, 1);
        assertEquals(5L, res.get("diamondsEarned"));
        assertEquals(2, progress.getHighestUnlockedLevel());
        verify(walletService).creditDiamonds(
            eq("user-1"),
            eq(5L),
            eq(TransactionType.GAME_REWARD),
            eq("sess-1"),
            eq("knife_hit_win_sess-1"),
            anyString()
        );
    }
}
