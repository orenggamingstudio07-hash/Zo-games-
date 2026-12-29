package com.playverse.liquidsort;

import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.liquidsort.document.LiquidSortGameState;
import com.playverse.liquidsort.document.LiquidSortLevel;
import com.playverse.liquidsort.document.LiquidSortProgress;
import com.playverse.liquidsort.engine.LiquidSortEngine;
import com.playverse.liquidsort.repository.LiquidSortGameRepository;
import com.playverse.liquidsort.repository.LiquidSortLevelRepository;
import com.playverse.liquidsort.repository.LiquidSortProgressRepository;
import com.playverse.liquidsort.service.LiquidSortPuzzleGenerator;
import com.playverse.liquidsort.service.LiquidSortService;
import com.playverse.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LiquidSortServiceTest {

    @Mock private LiquidSortGameRepository gameRepo;
    @Mock private LiquidSortLevelRepository levelRepo;
    @Mock private LiquidSortProgressRepository progressRepo;
    @Mock private WalletService walletService;

    private LiquidSortEngine engine;
    private LiquidSortPuzzleGenerator generator;
    private LiquidSortService service;

    @BeforeEach
    void setUp() {
        engine = new LiquidSortEngine();
        generator = new LiquidSortPuzzleGenerator(engine);
        service = new LiquidSortService(gameRepo, levelRepo, progressRepo, engine, generator, walletService);
    }

    @Test
    void generatedLevel1IsSolvable() {
        LiquidSortLevel lvl1 = generator.generateLevel(1);
        assertThat(lvl1.getBottleCount()).isEqualTo(5);
        assertThat(engine.isSolvable(lvl1.getInitialConfiguration())).isTrue();
    }

    @Test
    void pouringLastMoveCompletesLevelAndCreditsDiamonds() {
        LiquidSortProgress progress = new LiquidSortProgress();
        progress.setUserId("u1");
        progress.setHighestUnlockedLevel(1);

        LiquidSortLevel level = new LiquidSortLevel();
        level.setLevelNumber(1);
        level.setDifficulty("Beginner");
        level.setColorCount(2);
        level.setRewardDiamonds(10L);

        LiquidSortGameState game = new LiquidSortGameState();
        game.setId("g1");
        game.setUserId("u1");
        game.setLevelNumber(1);
        game.setStatus("IN_PROGRESS");
        game.setCurrentBottleState(List.of(
            List.of("RED", "RED", "RED"),
            List.of("RED"),
            List.of("BLUE", "BLUE", "BLUE", "BLUE")
        ));

        Wallet wallet = new Wallet();
        wallet.setUserId("u1");
        wallet.setDiamondBalance(10L);

        when(gameRepo.findById("g1")).thenReturn(Optional.of(game));
        when(levelRepo.findByLevelNumber(1)).thenReturn(Optional.of(level));
        when(progressRepo.findByUserId("u1")).thenReturn(Optional.of(progress));
        when(gameRepo.save(any(LiquidSortGameState.class))).thenAnswer(inv -> inv.getArgument(0));
        when(walletService.getOrCreateWallet("u1")).thenReturn(wallet);

        Map<String, Object> res = service.pour("u1", "g1", 1, 0);

        assertThat(res.get("status")).isEqualTo("COMPLETED");
        assertThat(res.get("diamondsEarned")).isEqualTo(10L);
        assertThat(progress.getHighestUnlockedLevel()).isEqualTo(2);
        verify(walletService).creditDiamonds(eq("u1"), anyLong(), eq(TransactionType.GAME_REWARD), eq("g1"), any(), any());
    }
}
