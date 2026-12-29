package com.playverse.blockblast;

import com.playverse.blockblast.document.BlockBlastLevel;
import com.playverse.blockblast.document.BlockBlastProgress;
import com.playverse.blockblast.document.BlockBlastSession;
import com.playverse.blockblast.engine.BlockBlastEngine;
import com.playverse.blockblast.repository.BlockBlastLevelRepository;
import com.playverse.blockblast.repository.BlockBlastProgressRepository;
import com.playverse.blockblast.repository.BlockBlastSessionRepository;
import com.playverse.blockblast.service.BlockBlastLevelGenerator;
import com.playverse.blockblast.service.BlockBlastService;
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

class BlockBlastServiceTest {

    private BlockBlastLevelRepository levelRepo;
    private BlockBlastSessionRepository sessionRepo;
    private BlockBlastProgressRepository progressRepo;
    private BlockBlastLevelGenerator generator;
    private BlockBlastEngine engine;
    private WalletService walletService;
    private BlockBlastService service;

    @BeforeEach
    void setUp() {
        levelRepo = Mockito.mock(BlockBlastLevelRepository.class);
        sessionRepo = Mockito.mock(BlockBlastSessionRepository.class);
        progressRepo = Mockito.mock(BlockBlastProgressRepository.class);
        engine = new BlockBlastEngine();
        generator = new BlockBlastLevelGenerator(engine);
        walletService = Mockito.mock(WalletService.class);
        service = new BlockBlastService(levelRepo, sessionRepo, progressRepo, generator, engine, walletService);

        Wallet wallet = new Wallet();
        wallet.setUserId("user-1");
        wallet.setDiamondBalance(15L);
        when(walletService.getOrCreateWallet("user-1")).thenReturn(wallet);
    }

    @Test
    void clearingFullRowCollectsDiamondsAndScores() {
        List<List<BlockBlastLevel.CellData>> board = engine.createEmptyBoard();
        for (int c = 0; c < 7; c++) {
            board.get(0).set(c, new BlockBlastLevel.CellData(true, "BLUE", c == 0));
        }

        BlockBlastSession.BlockPiece single = new BlockBlastSession.BlockPiece();
        single.setId("p1");
        single.setShapeName("SINGLE");
        single.setCells(List.of(new int[]{0, 0}));
        single.setColor("PURPLE");
        single.setDiamondIndices(List.of(0));

        BlockBlastEngine.PlaceResult res = engine.placePiece(board, single, 0, 7, 0);
        assertEquals(List.of(0), res.clearedRows());
        assertEquals(2, res.diamondsCollected());
        assertFalse(res.board().get(0).get(0).isOccupied());
    }

    @Test
    void startAndPlaceCompletesWhenTargetReached() {
        BlockBlastLevel lvl = generator.generateLevel(1);
        lvl.setId("lvl-1");
        lvl.setDiamondTarget(1);
        lvl.setInitialBoard(engine.createEmptyBoard());

        BlockBlastProgress progress = new BlockBlastProgress();
        progress.setUserId("user-1");
        progress.setHighestUnlockedLevel(1);

        when(levelRepo.findByLevelNumber(1)).thenReturn(Optional.of(lvl));
        when(progressRepo.findByUserId("user-1")).thenReturn(Optional.of(progress));
        when(progressRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(sessionRepo.save(any())).thenAnswer(inv -> {
            BlockBlastSession s = inv.getArgument(0);
            if (s.getId() == null) s.setId("bb-1");
            return s;
        });

        Map<String, Object> started = service.startGame("user-1", 1);
        assertEquals("IN_PROGRESS", started.get("status"));
        assertNotNull(started.get("gameId"));

        // Verify completion credits diamonds when target reached via bomb
        BlockBlastSession sess = new BlockBlastSession();
        sess.setId("bb-1");
        sess.setUserId("user-1");
        sess.setLevelNumber(1);
        sess.setDiamondTarget(1);
        List<List<BlockBlastLevel.CellData>> board = engine.createEmptyBoard();
        board.get(4).set(4, new BlockBlastLevel.CellData(true, "RED", true));
        sess.setBoardState(board);
        sess.setAvailablePieces(List.of());
        when(sessionRepo.findByIdAndUserId("bb-1", "user-1")).thenReturn(Optional.of(sess));

        Map<String, Object> bombed = service.bomb("user-1", "bb-1", 4, 4);
        assertEquals("COMPLETED", bombed.get("status"));
        assertEquals(2, progress.getHighestUnlockedLevel());
        verify(walletService).creditDiamonds(
            eq("user-1"),
            eq(5L),
            eq(TransactionType.GAME_REWARD),
            eq("bb-1"),
            eq("block_blast_win_bb-1"),
            anyString()
        );
    }
}
