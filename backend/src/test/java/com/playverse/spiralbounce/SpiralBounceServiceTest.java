package com.playverse.spiralbounce;

import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.service.WalletService;
import com.playverse.spiralbounce.document.SpiralBounceLevel;
import com.playverse.spiralbounce.document.SpiralBounceProgress;
import com.playverse.spiralbounce.document.SpiralBounceSession;
import com.playverse.spiralbounce.repository.SpiralBounceLevelRepository;
import com.playverse.spiralbounce.repository.SpiralBounceProgressRepository;
import com.playverse.spiralbounce.repository.SpiralBounceSessionRepository;
import com.playverse.spiralbounce.service.SpiralBounceLevelGenerator;
import com.playverse.spiralbounce.service.SpiralBounceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class SpiralBounceServiceTest {

    private SpiralBounceLevelRepository levelRepo;
    private SpiralBounceSessionRepository sessionRepo;
    private SpiralBounceProgressRepository progressRepo;
    private SpiralBounceLevelGenerator generator;
    private WalletService walletService;
    private SpiralBounceService service;

    @BeforeEach
    void setUp() {
        levelRepo = Mockito.mock(SpiralBounceLevelRepository.class);
        sessionRepo = Mockito.mock(SpiralBounceSessionRepository.class);
        progressRepo = Mockito.mock(SpiralBounceProgressRepository.class);
        generator = new SpiralBounceLevelGenerator();
        walletService = Mockito.mock(WalletService.class);
        service = new SpiralBounceService(levelRepo, sessionRepo, progressRepo, generator, walletService);

        Wallet wallet = new Wallet();
        wallet.setUserId("user-1");
        wallet.setDiamondBalance(10L);
        when(walletService.getOrCreateWallet("user-1")).thenReturn(wallet);
    }

    @Test
    void generatesLevelsWithValidPlatforms() {
        SpiralBounceLevel lvl = generator.generateLevel(1);
        assertTrue(lvl.getPlatformCount() >= 10);
        assertFalse(lvl.getPlatformConfigurations().isEmpty());
        assertEquals(5L, lvl.getRewardDiamonds());
    }

    @Test
    void completeLevelUnlocksNextAndCreditsDiamonds() {
        SpiralBounceLevel lvl1 = generator.generateLevel(1);
        lvl1.setId("sb-lvl-1");

        SpiralBounceProgress progress = new SpiralBounceProgress();
        progress.setUserId("user-1");
        progress.setHighestUnlockedLevel(1);

        when(levelRepo.findByLevelNumber(1)).thenReturn(Optional.of(lvl1));
        when(progressRepo.findByUserId("user-1")).thenReturn(Optional.of(progress));
        when(progressRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(sessionRepo.save(any())).thenAnswer(inv -> {
            SpiralBounceSession s = inv.getArgument(0);
            if (s.getId() == null) s.setId("sb-1");
            return s;
        });

        Map<String, Object> started = service.startGame("user-1", 1);
        SpiralBounceSession sess = (SpiralBounceSession) started.get("session");
        when(sessionRepo.findByIdAndUserId("sb-1", "user-1")).thenReturn(Optional.of(sess));

        Map<String, Object> comp = service.completeLevel("user-1", "sb-1", 850L, lvl1.getPlatformCount(), 5);
        assertEquals(5L, comp.get("diamondsEarned"));
        assertEquals(2, progress.getHighestUnlockedLevel());
        verify(walletService).creditDiamonds(
            eq("user-1"),
            eq(5L),
            eq(TransactionType.GAME_REWARD),
            eq("sb-1"),
            eq("spiral_bounce_win_sb-1"),
            anyString()
        );
    }
}
