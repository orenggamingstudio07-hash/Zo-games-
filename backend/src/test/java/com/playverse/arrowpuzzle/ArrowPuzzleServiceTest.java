package com.playverse.arrowpuzzle;

import com.playverse.arrowpuzzle.document.ArrowItem;
import com.playverse.arrowpuzzle.document.ArrowPuzzleGameState;
import com.playverse.arrowpuzzle.document.ArrowPuzzleLevel;
import com.playverse.arrowpuzzle.document.ArrowPuzzleProgress;
import com.playverse.arrowpuzzle.engine.ArrowPuzzleEngine;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleGameRepository;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleLevelRepository;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleProgressRepository;
import com.playverse.arrowpuzzle.service.ArrowPuzzleLevelGenerator;
import com.playverse.arrowpuzzle.service.ArrowPuzzleService;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ArrowPuzzleServiceTest {

    private ArrowPuzzleLevelRepository levelRepo;
    private ArrowPuzzleGameRepository gameRepo;
    private ArrowPuzzleProgressRepository progressRepo;
    private ArrowPuzzleLevelGenerator generator;
    private ArrowPuzzleEngine engine;
    private WalletService walletService;
    private ArrowPuzzleService service;

    @BeforeEach
    void setUp() {
        levelRepo = Mockito.mock(ArrowPuzzleLevelRepository.class);
        gameRepo = Mockito.mock(ArrowPuzzleGameRepository.class);
        progressRepo = Mockito.mock(ArrowPuzzleProgressRepository.class);
        engine = new ArrowPuzzleEngine();
        generator = new ArrowPuzzleLevelGenerator(engine);
        walletService = Mockito.mock(WalletService.class);
        service = new ArrowPuzzleService(levelRepo, gameRepo, progressRepo, generator, engine, walletService);

        Wallet wallet = new Wallet();
        wallet.setUserId("user-1");
        wallet.setDiamondBalance(100L);
        when(walletService.getOrCreateWallet("user-1")).thenReturn(wallet);
    }

    @Test
    void generatedLevelsAreSolvable() {
        for (int lvl = 1; lvl <= 10; lvl++) {
            ArrowPuzzleLevel level = generator.generateLevel(lvl);
            assertTrue(engine.isSolvable(level.getPuzzleConfiguration(), level.getGridWidth(), level.getGridHeight()),
                "Level " + lvl + " should be solvable");
        }
    }

    @Test
    void blockedMoveDecrementsLivesAndEscapedMoveCompletesGame() {
        ArrowPuzzleLevel lvl = new ArrowPuzzleLevel();
        lvl.setId("lvl-1");
        lvl.setLevelNumber(1);
        lvl.setGridWidth(5);
        lvl.setGridHeight(5);
        lvl.setInitialLives(3);
        lvl.setMaxMoves(10);
        // A1 points RIGHT into A2; A2 points DOWN into empty space
        lvl.setPuzzleConfiguration(List.of(
            new ArrowItem("A1", "RIGHT", List.of(new int[]{0, 1}, new int[]{1, 1})),
            new ArrowItem("A2", "DOWN", List.of(new int[]{3, 0}, new int[]{3, 1}))
        ));

        ArrowPuzzleProgress progress = new ArrowPuzzleProgress();
        progress.setUserId("user-1");
        progress.setHighestUnlockedLevel(1);

        when(levelRepo.findByLevelNumber(1)).thenReturn(Optional.of(lvl));
        when(progressRepo.findByUserId("user-1")).thenReturn(Optional.of(progress));
        when(progressRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(gameRepo.save(any())).thenAnswer(inv -> {
            ArrowPuzzleGameState g = inv.getArgument(0);
            if (g.getId() == null) g.setId("game-1");
            return g;
        });

        Map<String, Object> started = service.startGame("user-1", 1);
        String gameId = (String) started.get("id");
        assertEquals("IN_PROGRESS", started.get("status"));

        ArrowPuzzleGameState savedState = new ArrowPuzzleGameState();
        savedState.setId(gameId);
        savedState.setUserId("user-1");
        savedState.setLevelNumber(1);
        savedState.setGridWidth(5);
        savedState.setGridHeight(5);
        savedState.setRemainingLives(3);
        savedState.setRemainingArrows(2);
        savedState.setArrows(List.of(
            new ArrowItem("A1", "RIGHT", List.of(new int[]{0, 1}, new int[]{1, 1})),
            new ArrowItem("A2", "DOWN", List.of(new int[]{3, 0}, new int[]{3, 1}))
        ));
        when(gameRepo.findByIdAndUserId(gameId, "user-1")).thenReturn(Optional.of(savedState));

        // Moving A1 should be blocked by A2
        Map<String, Object> blockedRes = service.submitMove("user-1", gameId, "A1");
        assertEquals(false, blockedRes.get("escaped"));
        assertEquals("A2", blockedRes.get("collidedArrowId"));
        assertEquals(2, savedState.getRemainingLives());

        // Moving A2 should escape
        Map<String, Object> escape1 = service.submitMove("user-1", gameId, "A2");
        assertEquals(true, escape1.get("escaped"));
        assertEquals(1, savedState.getRemainingArrows());

        // Now A1 can escape and complete the level
        Map<String, Object> escape2 = service.submitMove("user-1", gameId, "A1");
        assertEquals(true, escape2.get("escaped"));
        assertEquals("COMPLETED", savedState.getStatus());
        assertEquals(2, progress.getHighestUnlockedLevel());
        verify(walletService).creditDiamonds(
            eq("user-1"),
            eq(10L), // 2 remaining lives * 5 diamonds
            eq(TransactionType.GAME_REWARD),
            eq(gameId),
            eq("arrow_puzzle_win_" + gameId),
            anyString()
        );
    }
}
