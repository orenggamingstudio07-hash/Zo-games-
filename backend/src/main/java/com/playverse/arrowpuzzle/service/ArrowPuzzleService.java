package com.playverse.arrowpuzzle.service;

import com.playverse.arrowpuzzle.document.ArrowItem;
import com.playverse.arrowpuzzle.document.ArrowPuzzleGameState;
import com.playverse.arrowpuzzle.document.ArrowPuzzleLevel;
import com.playverse.arrowpuzzle.document.ArrowPuzzleProgress;
import com.playverse.arrowpuzzle.engine.ArrowPuzzleEngine;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleGameRepository;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleLevelRepository;
import com.playverse.arrowpuzzle.repository.ArrowPuzzleProgressRepository;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.service.WalletService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ArrowPuzzleService {

    private final ArrowPuzzleLevelRepository levelRepo;
    private final ArrowPuzzleGameRepository gameRepo;
    private final ArrowPuzzleProgressRepository progressRepo;
    private final ArrowPuzzleLevelGenerator levelGenerator;
    private final ArrowPuzzleEngine engine;
    private final WalletService walletService;

    public ArrowPuzzleService(
        ArrowPuzzleLevelRepository levelRepo,
        ArrowPuzzleGameRepository gameRepo,
        ArrowPuzzleProgressRepository progressRepo,
        ArrowPuzzleLevelGenerator levelGenerator,
        ArrowPuzzleEngine engine,
        WalletService walletService
    ) {
        this.levelRepo = levelRepo;
        this.gameRepo = gameRepo;
        this.progressRepo = progressRepo;
        this.levelGenerator = levelGenerator;
        this.engine = engine;
        this.walletService = walletService;
    }

    public ArrowPuzzleProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            ArrowPuzzleProgress p = new ArrowPuzzleProgress();
            p.setUserId(userId);
            p.setHighestUnlockedLevel(1);
            p.setUpdatedAt(Instant.now());
            return progressRepo.save(p);
        });
    }

    public ArrowPuzzleLevel getOrCreateLevel(int levelNumber) {
        if (levelNumber < 1 || levelNumber > ArrowPuzzleLevelGenerator.TOTAL_LEVELS) {
            throw new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level #" + levelNumber + " does not exist.");
        }
        return levelRepo.findByLevelNumber(levelNumber)
            .orElseGet(() -> levelRepo.save(levelGenerator.generateLevel(levelNumber)));
    }

    public Map<String, Object> getLevelsOverview(String userId, int page, int size) {
        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, Math.min(size, ArrowPuzzleLevelGenerator.TOTAL_LEVELS));
        ArrowPuzzleProgress progress = getOrCreateProgress(userId);
        int start = (safePage - 1) * safeSize + 1;
        int end = Math.min(ArrowPuzzleLevelGenerator.TOTAL_LEVELS, start + safeSize - 1);

        List<Map<String, Object>> levels = new ArrayList<>();
        for (int n = start; n <= end; n++) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("levelNumber", n);
            item.put("difficulty", levelGenerator.difficultyForLevel(n));
            item.put("unlocked", n <= progress.getHighestUnlockedLevel());
            item.put("completed", progress.getCompletedLevelNumbers().contains(n));
            levels.add(item);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("completedLevelNumbers", progress.getCompletedLevelNumbers());
        res.put("totalLevels", ArrowPuzzleLevelGenerator.TOTAL_LEVELS);
        res.put("page", safePage);
        res.put("size", safeSize);
        res.put("levels", levels);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> startGame(String userId, int levelNumber) {
        ArrowPuzzleLevel level = getOrCreateLevel(levelNumber);
        ArrowPuzzleProgress progress = getOrCreateProgress(userId);
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Complete previous levels to unlock Level #" + levelNumber);
        }

        List<ArrowItem> copy = new ArrayList<>();
        for (ArrowItem a : level.getPuzzleConfiguration()) {
            copy.add(new ArrowItem(a.getId(), a.getDirection(), a.getPath()));
        }

        ArrowPuzzleGameState g = new ArrowPuzzleGameState();
        g.setUserId(userId);
        g.setLevelId(level.getId());
        g.setLevelNumber(level.getLevelNumber());
        g.setGridWidth(level.getGridWidth());
        g.setGridHeight(level.getGridHeight());
        g.setArrows(copy);
        g.setStatus("IN_PROGRESS");
        g.setRemainingLives(level.getInitialLives());
        g.setRemainingArrows(copy.size());
        g.setMovesUsed(0);
        g.setMaxMoves(level.getMaxMoves());
        g.setStartedAt(Instant.now());
        g = gameRepo.save(g);

        return toGameResponse(g, userId);
    }

    public Map<String, Object> getGame(String userId, String gameId) {
        ArrowPuzzleGameState g = getOwnedGame(userId, gameId);
        return toGameResponse(g, userId);
    }

    public Map<String, Object> submitMove(String userId, String gameId, String arrowId) {
        ArrowPuzzleGameState game = getOwnedGame(userId, gameId);
        if (!"IN_PROGRESS".equals(game.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GAME_NOT_ACTIVE", "Game is " + game.getStatus());
        }

        ArrowItem target = game.getArrows().stream()
            .filter(a -> a.getId().equals(arrowId))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ARROW_NOT_FOUND", "Arrow not found."));

        if (!"ACTIVE".equals(target.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ARROW_ALREADY_REMOVED", "Arrow was already removed.");
        }

        var eval = engine.evaluateMove(target, game.getArrows(), game.getGridWidth(), game.getGridHeight());
        game.setMovesUsed(game.getMovesUsed() + 1);

        if (eval.escaped()) {
            target.setStatus("REMOVED");
            game.setRemainingArrows((int) game.getArrows().stream().filter(a -> "ACTIVE".equals(a.getStatus())).count());
            if (game.getRemainingArrows() == 0) {
                completeGame(game, userId);
            }
        } else {
            game.setRemainingLives(Math.max(0, game.getRemainingLives() - 1));
            if (game.getRemainingLives() <= 0) {
                game.setStatus("FAILED");
                game.setCompletedAt(Instant.now());
                incrementGamesPlayed(userId);
            }
        }

        game = gameRepo.save(game);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("escaped", eval.escaped());
        res.put("collidedArrowId", eval.collidedArrowId());
        res.put("collisionCell", eval.collisionCell());
        res.put("game", toGameMap(game));
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> restartGame(String userId, String gameId) {
        ArrowPuzzleGameState old = getOwnedGame(userId, gameId);
        return startGame(userId, old.getLevelNumber());
    }

    public Map<String, Object> pauseGame(String userId, String gameId) {
        ArrowPuzzleGameState g = getOwnedGame(userId, gameId);
        if ("IN_PROGRESS".equals(g.getStatus())) {
            g.setStatus("PAUSED");
            g = gameRepo.save(g);
        }
        return toGameResponse(g, userId);
    }

    public Map<String, Object> resumeGame(String userId, String gameId) {
        ArrowPuzzleGameState g = getOwnedGame(userId, gameId);
        if ("PAUSED".equals(g.getStatus())) {
            g.setStatus("IN_PROGRESS");
            g = gameRepo.save(g);
        }
        return toGameResponse(g, userId);
    }

    public Map<String, Object> hint(String userId, String gameId) {
        ArrowPuzzleGameState g = getOwnedGame(userId, gameId);
        if (!"IN_PROGRESS".equals(g.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GAME_NOT_ACTIVE", "Game is " + g.getStatus());
        }
        String hintArrowId = engine.findHintArrowId(g.getArrows(), g.getGridWidth(), g.getGridHeight())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "NO_HINT_AVAILABLE", "No solvable arrow found."));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("hintArrowId", hintArrowId);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    private ArrowPuzzleGameState getOwnedGame(String userId, String gameId) {
        return gameRepo.findByIdAndUserId(gameId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game not found."));
    }

    private void completeGame(ArrowPuzzleGameState game, String userId) {
        game.setStatus("COMPLETED");
        game.setCompletedAt(Instant.now());
        int stars = Math.max(1, game.getRemainingLives());
        long score = 100L * game.getLevelNumber() + (long) game.getRemainingLives() * 50L;
        long rewardDiamonds = 5L * stars;
        game.setStars(stars);
        game.setScore(score);
        game.setDiamondsEarned(rewardDiamonds);

        ArrowPuzzleProgress progress = getOrCreateProgress(userId);
        progress.getCompletedLevelNumbers().add(game.getLevelNumber());
        if (game.getLevelNumber() >= progress.getHighestUnlockedLevel()) {
            progress.setHighestUnlockedLevel(Math.min(ArrowPuzzleLevelGenerator.TOTAL_LEVELS, game.getLevelNumber() + 1));
        }
        progress.setTotalScore(progress.getTotalScore() + score);
        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        walletService.creditDiamonds(
            userId,
            rewardDiamonds,
            TransactionType.GAME_REWARD,
            game.getId(),
            "arrow_puzzle_win_" + game.getId(),
            "Arrow Puzzle Level #" + game.getLevelNumber() + " completed"
        );
    }

    private void incrementGamesPlayed(String userId) {
        ArrowPuzzleProgress progress = getOrCreateProgress(userId);
        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);
    }

    private Map<String, Object> toGameResponse(ArrowPuzzleGameState g, String userId) {
        Map<String, Object> res = toGameMap(g);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    private Map<String, Object> toGameMap(ArrowPuzzleGameState g) {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", g.getId());
        res.put("levelNumber", g.getLevelNumber());
        res.put("gridWidth", g.getGridWidth());
        res.put("gridHeight", g.getGridHeight());
        res.put("arrows", g.getArrows());
        res.put("status", g.getStatus());
        res.put("remainingLives", g.getRemainingLives());
        res.put("remainingArrows", g.getRemainingArrows());
        res.put("movesUsed", g.getMovesUsed());
        res.put("maxMoves", g.getMaxMoves());
        res.put("score", g.getScore());
        res.put("stars", g.getStars());
        res.put("diamondsEarned", g.getDiamondsEarned());
        return res;
    }
}
