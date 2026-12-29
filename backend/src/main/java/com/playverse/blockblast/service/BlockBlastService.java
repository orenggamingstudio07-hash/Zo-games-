package com.playverse.blockblast.service;

import com.playverse.blockblast.document.BlockBlastLevel;
import com.playverse.blockblast.document.BlockBlastProgress;
import com.playverse.blockblast.document.BlockBlastSession;
import com.playverse.blockblast.engine.BlockBlastEngine;
import com.playverse.blockblast.repository.BlockBlastLevelRepository;
import com.playverse.blockblast.repository.BlockBlastProgressRepository;
import com.playverse.blockblast.repository.BlockBlastSessionRepository;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.service.WalletService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class BlockBlastService {

    private final BlockBlastLevelRepository levelRepo;
    private final BlockBlastSessionRepository sessionRepo;
    private final BlockBlastProgressRepository progressRepo;
    private final BlockBlastLevelGenerator levelGenerator;
    private final BlockBlastEngine engine;
    private final WalletService walletService;

    public BlockBlastService(
        BlockBlastLevelRepository levelRepo,
        BlockBlastSessionRepository sessionRepo,
        BlockBlastProgressRepository progressRepo,
        BlockBlastLevelGenerator levelGenerator,
        BlockBlastEngine engine,
        WalletService walletService
    ) {
        this.levelRepo = levelRepo;
        this.sessionRepo = sessionRepo;
        this.progressRepo = progressRepo;
        this.levelGenerator = levelGenerator;
        this.engine = engine;
        this.walletService = walletService;
    }

    public BlockBlastProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            BlockBlastProgress p = new BlockBlastProgress();
            p.setUserId(userId);
            p.setHighestUnlockedLevel(1);
            p.setUpdatedAt(Instant.now());
            return progressRepo.save(p);
        });
    }

    public BlockBlastLevel getOrCreateLevel(int levelNumber) {
        if (levelNumber < 1 || levelNumber > BlockBlastLevelGenerator.TOTAL_LEVELS) {
            throw new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level #" + levelNumber + " does not exist.");
        }
        return levelRepo.findByLevelNumber(levelNumber)
            .orElseGet(() -> levelRepo.save(levelGenerator.generateLevel(levelNumber)));
    }

    public Map<String, Object> getLevelsOverview(String userId, int page, int size) {
        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, Math.min(size, 60));
        BlockBlastProgress progress = getOrCreateProgress(userId);
        int start = (safePage - 1) * safeSize + 1;
        int end = Math.min(BlockBlastLevelGenerator.TOTAL_LEVELS, start + safeSize - 1);

        List<Map<String, Object>> levels = new ArrayList<>();
        for (int n = start; n <= end; n++) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("levelNumber", n);
            item.put("difficulty", levelGenerator.resolveDifficulty(n));
            item.put("unlocked", n <= progress.getHighestUnlockedLevel());
            item.put("completed", progress.getCompletedLevels().contains(n));
            levels.add(item);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("completedLevels", progress.getCompletedLevels());
        res.put("totalLevels", BlockBlastLevelGenerator.TOTAL_LEVELS);
        res.put("page", safePage);
        res.put("size", safeSize);
        res.put("levels", levels);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> startGame(String userId, int levelNumber) {
        BlockBlastProgress progress = getOrCreateProgress(userId);
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Level #" + levelNumber + " is locked.");
        }
        BlockBlastLevel level = getOrCreateLevel(levelNumber);
        List<List<BlockBlastLevel.CellData>> board = engine.deepCopyBoard(level.getInitialBoard());
        List<BlockBlastSession.BlockPiece> pieces = engine.generateThreePieces(level.getAvailableShapes(), new Random(), true, board);

        BlockBlastSession session = new BlockBlastSession();
        session.setUserId(userId);
        session.setLevelId(level.getId());
        session.setLevelNumber(levelNumber);
        session.setBoardState(board);
        session.setAvailablePieces(pieces);
        session.setDiamondTarget(level.getDiamondTarget());
        session.setStatus("IN_PROGRESS");
        session.setStartedAt(Instant.now());
        session.setUpdatedAt(Instant.now());
        session = sessionRepo.save(session);

        return buildResponse(session, userId, null, List.of(), List.of());
    }

    public Map<String, Object> getGame(String userId, String gameId) {
        BlockBlastSession session = loadOwned(userId, gameId);
        return buildResponse(session, userId, null, List.of(), List.of());
    }

    public Map<String, Object> placeBlock(String userId, String gameId, String pieceId, int row, int col) {
        BlockBlastSession session = loadOwned(userId, gameId);
        ensureActive(session);

        BlockBlastSession.BlockPiece target = session.getAvailablePieces().stream()
            .filter(p -> p.getId().equals(pieceId))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "PIECE_NOT_FOUND", "Piece not available."));

        saveUndoSnapshot(session);

        BlockBlastEngine.PlaceResult result = engine.placePiece(session.getBoardState(), target, row, col, session.getComboCount());
        session.setBoardState(result.board());
        session.setScore(session.getScore() + result.scoreDelta());
        session.setDiamondsCollected(session.getDiamondsCollected() + result.diamondsCollected());
        session.setMovesUsed(session.getMovesUsed() + 1);
        session.setTotalBlocksPlaced(session.getTotalBlocksPlaced() + target.getCells().size());
        session.setClearedRows(session.getClearedRows() + result.clearedRows().size());
        session.setClearedColumns(session.getClearedColumns() + result.clearedCols().size());
        session.setComboCount(result.clearedRows().isEmpty() && result.clearedCols().isEmpty() ? 0 : session.getComboCount() + 1);
        session.setUpdatedAt(Instant.now());

        List<BlockBlastSession.BlockPiece> remaining = new ArrayList<>(session.getAvailablePieces());
        remaining.removeIf(p -> p.getId().equals(pieceId));
        if (remaining.isEmpty()) {
            BlockBlastLevel level = getOrCreateLevel(session.getLevelNumber());
            remaining = engine.generateThreePieces(level.getAvailableShapes(), new Random(), true, session.getBoardState());
        }
        session.setAvailablePieces(remaining);

        Long diamondsEarned = null;
        if (session.getDiamondsCollected() >= session.getDiamondTarget()) {
            diamondsEarned = finalizeCompletion(userId, session);
        } else if (!engine.hasAnyValidMove(session.getBoardState(), remaining)) {
            finalizeGameOver(userId, session);
        }

        session = sessionRepo.save(session);
        return buildResponse(session, userId, diamondsEarned, result.clearedRows(), result.clearedCols());
    }

    public Map<String, Object> undo(String userId, String gameId) {
        BlockBlastSession session = loadOwned(userId, gameId);
        ensureActive(session);
        if (session.getUndoHistory().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NOTHING_TO_UNDO", "No moves to undo.");
        }
        BlockBlastSession.UndoSnapshot snap = session.getUndoHistory().remove(session.getUndoHistory().size() - 1);
        session.setBoardState(snap.getBoardState());
        session.setAvailablePieces(snap.getAvailablePieces());
        session.setScore(snap.getScore());
        session.setDiamondsCollected(snap.getDiamondsCollected());
        session.setClearedRows(snap.getClearedRows());
        session.setClearedColumns(snap.getClearedColumns());
        session.setComboCount(snap.getComboCount());
        session.setUpdatedAt(Instant.now());
        session = sessionRepo.save(session);
        return buildResponse(session, userId, null, List.of(), List.of());
    }

    public Map<String, Object> shuffle(String userId, String gameId) {
        BlockBlastSession session = loadOwned(userId, gameId);
        ensureActive(session);
        BlockBlastLevel level = getOrCreateLevel(session.getLevelNumber());
        session.setAvailablePieces(engine.generateThreePieces(level.getAvailableShapes(), new Random(), true, session.getBoardState()));
        session.setUpdatedAt(Instant.now());
        session = sessionRepo.save(session);
        return buildResponse(session, userId, null, List.of(), List.of());
    }

    public Map<String, Object> hammer(String userId, String gameId, int row, int col) {
        BlockBlastSession session = loadOwned(userId, gameId);
        ensureActive(session);
        saveUndoSnapshot(session);
        session.setBoardState(engine.applyHammer(session.getBoardState(), row, col));
        session.setUpdatedAt(Instant.now());
        session = sessionRepo.save(session);
        return buildResponse(session, userId, null, List.of(), List.of());
    }

    public Map<String, Object> bomb(String userId, String gameId, int row, int col) {
        BlockBlastSession session = loadOwned(userId, gameId);
        ensureActive(session);
        saveUndoSnapshot(session);
        BlockBlastEngine.PlaceResult res = engine.applyBomb(session.getBoardState(), row, col);
        session.setBoardState(res.board());
        session.setScore(session.getScore() + res.scoreDelta());
        session.setDiamondsCollected(session.getDiamondsCollected() + res.diamondsCollected());
        session.setUpdatedAt(Instant.now());

        Long diamondsEarned = null;
        if (session.getDiamondsCollected() >= session.getDiamondTarget()) {
            diamondsEarned = finalizeCompletion(userId, session);
        }
        session = sessionRepo.save(session);
        return buildResponse(session, userId, diamondsEarned, List.of(), List.of());
    }

    public Map<String, Object> restart(String userId, String gameId) {
        BlockBlastSession old = loadOwned(userId, gameId);
        return startGame(userId, old.getLevelNumber());
    }

    private long finalizeCompletion(String userId, BlockBlastSession session) {
        session.setStatus("COMPLETED");
        BlockBlastLevel level = getOrCreateLevel(session.getLevelNumber());
        BlockBlastProgress progress = getOrCreateProgress(userId);
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long rewardDiamonds = firstClear ? level.getRewardDiamonds() : Math.max(2L, level.getRewardDiamonds() / 3);
        session.setDiamondsEarned(rewardDiamonds);

        progress.getCompletedLevels().add(level.getLevelNumber());
        progress.setTotalScore(progress.getTotalScore() + session.getScore());
        progress.setTotalDiamondsCollected(progress.getTotalDiamondsCollected() + session.getDiamondsCollected());
        if (session.getScore() > progress.getHighestScore()) {
            progress.setHighestScore(session.getScore());
        }
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel()
            && level.getLevelNumber() < BlockBlastLevelGenerator.TOTAL_LEVELS) {
            progress.setHighestUnlockedLevel(level.getLevelNumber() + 1);
        }
        progress.setCurrentLevel(progress.getHighestUnlockedLevel());
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        walletService.creditDiamonds(
            userId,
            rewardDiamonds,
            TransactionType.GAME_REWARD,
            session.getId(),
            "block_blast_win_" + session.getId(),
            "Block Blast Level #" + level.getLevelNumber() + " completed"
        );
        return rewardDiamonds;
    }

    private void finalizeGameOver(String userId, BlockBlastSession session) {
        session.setStatus("GAME_OVER");
        BlockBlastProgress progress = getOrCreateProgress(userId);
        progress.setTotalScore(progress.getTotalScore() + session.getScore());
        progress.setTotalDiamondsCollected(progress.getTotalDiamondsCollected() + session.getDiamondsCollected());
        if (session.getScore() > progress.getHighestScore()) {
            progress.setHighestScore(session.getScore());
        }
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);
    }

    private void saveUndoSnapshot(BlockBlastSession session) {
        BlockBlastSession.UndoSnapshot snap = new BlockBlastSession.UndoSnapshot();
        snap.setBoardState(engine.deepCopyBoard(session.getBoardState()));
        snap.setAvailablePieces(new ArrayList<>(session.getAvailablePieces()));
        snap.setScore(session.getScore());
        snap.setDiamondsCollected(session.getDiamondsCollected());
        snap.setClearedRows(session.getClearedRows());
        snap.setClearedColumns(session.getClearedColumns());
        snap.setComboCount(session.getComboCount());
        session.getUndoHistory().add(snap);
        if (session.getUndoHistory().size() > 15) {
            session.getUndoHistory().remove(0);
        }
    }

    private BlockBlastSession loadOwned(String userId, String gameId) {
        return sessionRepo.findByIdAndUserId(gameId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game session not found."));
    }

    private void ensureActive(BlockBlastSession session) {
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GAME_NOT_ACTIVE", "Game is already " + session.getStatus());
        }
    }

    private Map<String, Object> buildResponse(
        BlockBlastSession session,
        String userId,
        Long diamondsEarned,
        List<Integer> clearedRows,
        List<Integer> clearedCols
    ) {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("gameId", session.getId());
        res.put("levelNumber", session.getLevelNumber());
        res.put("boardState", session.getBoardState());
        res.put("availablePieces", session.getAvailablePieces());
        res.put("score", session.getScore());
        res.put("diamondsCollected", session.getDiamondsCollected());
        res.put("diamondTarget", session.getDiamondTarget());
        res.put("movesUsed", session.getMovesUsed());
        res.put("comboCount", session.getComboCount());
        res.put("status", session.getStatus());
        res.put("canUndo", !session.getUndoHistory().isEmpty());
        res.put("clearedRows", clearedRows);
        res.put("clearedCols", clearedCols);
        if (diamondsEarned != null) {
            res.put("diamondsEarned", diamondsEarned);
        }
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }
}
