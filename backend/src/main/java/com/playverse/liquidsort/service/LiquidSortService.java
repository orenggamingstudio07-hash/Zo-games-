package com.playverse.liquidsort.service;

import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.liquidsort.document.LiquidSortGameState;
import com.playverse.liquidsort.document.LiquidSortLevel;
import com.playverse.liquidsort.document.LiquidSortProgress;
import com.playverse.liquidsort.engine.LiquidSortEngine;
import com.playverse.liquidsort.repository.LiquidSortGameRepository;
import com.playverse.liquidsort.repository.LiquidSortLevelRepository;
import com.playverse.liquidsort.repository.LiquidSortProgressRepository;
import com.playverse.service.WalletService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
public class LiquidSortService {

    public static final int MAX_LEVEL = 300;

    private final LiquidSortGameRepository gameRepo;
    private final LiquidSortLevelRepository levelRepo;
    private final LiquidSortProgressRepository progressRepo;
    private final LiquidSortEngine engine;
    private final LiquidSortPuzzleGenerator puzzleGenerator;
    private final WalletService walletService;

    @Value("${app.liquidsort.undo-cost:0}")
    private long undoCost;

    @Value("${app.liquidsort.hint-cost:0}")
    private long hintCost;

    @Value("${app.liquidsort.add-bottle-cost:0}")
    private long addBottleCost;

    @Value("${app.liquidsort.shuffle-cost:0}")
    private long shuffleCost;

    public LiquidSortService(
        LiquidSortGameRepository gameRepo,
        LiquidSortLevelRepository levelRepo,
        LiquidSortProgressRepository progressRepo,
        LiquidSortEngine engine,
        LiquidSortPuzzleGenerator puzzleGenerator,
        WalletService walletService
    ) {
        this.gameRepo = gameRepo;
        this.levelRepo = levelRepo;
        this.progressRepo = progressRepo;
        this.engine = engine;
        this.puzzleGenerator = puzzleGenerator;
        this.walletService = walletService;
    }

    public LiquidSortProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            LiquidSortProgress p = new LiquidSortProgress();
            p.setUserId(userId);
            p.setHighestUnlockedLevel(1);
            p.setCurrentLevel(1);
            return progressRepo.save(p);
        });
    }

    public LiquidSortLevel getOrCreateLevel(int levelNumber) {
        if (levelNumber < 1 || levelNumber > MAX_LEVEL) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_LEVEL", "Level must be between 1 and " + MAX_LEVEL);
        }
        return levelRepo.findByLevelNumber(levelNumber).orElseGet(() ->
            levelRepo.save(puzzleGenerator.generateLevel(levelNumber))
        );
    }

    public Map<String, Object> getLevelsOverview(String userId, int page, int size) {
        LiquidSortProgress progress = getOrCreateProgress(userId);
        int safePage = Math.max(1, page);
        int safeSize = Math.min(60, Math.max(10, size));
        int from = (safePage - 1) * safeSize + 1;
        int to = Math.min(MAX_LEVEL, from + safeSize - 1);

        List<Map<String, Object>> levels = new ArrayList<>();
        if (from <= MAX_LEVEL) {
            for (int lvl = from; lvl <= to; lvl++) {
                String diff = puzzleGenerator.resolveDifficulty(lvl);
                int colors = puzzleGenerator.resolveColorCount(lvl);
                boolean unlocked = lvl <= progress.getHighestUnlockedLevel();
                boolean completed = progress.getCompletedLevels().contains(lvl);
                int stars = progress.getLevelStars().getOrDefault(lvl, 0);
                levels.add(Map.of(
                    "levelNumber", lvl,
                    "difficulty", diff,
                    "colorCount", colors,
                    "unlocked", unlocked,
                    "completed", completed,
                    "stars", stars
                ));
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("currentLevel", progress.getCurrentLevel());
        res.put("totalStars", progress.getTotalStars());
        res.put("totalWins", progress.getTotalWins());
        res.put("maxLevel", MAX_LEVEL);
        res.put("levels", levels);
        return res;
    }

    public Map<String, Object> startOrResumeGame(String userId, int levelNumber) {
        LiquidSortProgress progress = getOrCreateProgress(userId);
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Level " + levelNumber + " is locked.");
        }

        LiquidSortLevel level = getOrCreateLevel(levelNumber);
        Optional<LiquidSortGameState> existing = gameRepo.findFirstByUserIdAndLevelNumberAndStatusInOrderByStartedAtDesc(
            userId, levelNumber, List.of("IN_PROGRESS", "PAUSED")
        );

        if (existing.isPresent()) {
            LiquidSortGameState g = existing.get();
            if ("PAUSED".equals(g.getStatus())) {
                g.setStatus("IN_PROGRESS");
                g = gameRepo.save(g);
            }
            long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
            return buildGameResponse(g, level, diamonds);
        }

        LiquidSortGameState game = new LiquidSortGameState();
        game.setUserId(userId);
        game.setLevelNumber(levelNumber);
        game.setStatus("IN_PROGRESS");
        game.setInitialBottleState(engine.deepCopy(level.getInitialConfiguration()));
        game.setCurrentBottleState(engine.deepCopy(level.getInitialConfiguration()));
        game.setMoveLimit(level.getMoveLimit());
        game = gameRepo.save(game);

        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> getGame(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> pour(String userId, String gameId, int fromBottle, int toBottle) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        ensurePlayable(game);

        List<List<String>> prevState = engine.deepCopy(game.getCurrentBottleState());
        LiquidSortEngine.PourResult result = engine.pour(prevState, fromBottle, toBottle);

        game.getUndoHistory().add(prevState);
        game.setCurrentBottleState(result.newState());
        game.setTotalMoves(game.getTotalMoves() + 1);
        game.getMoves().add(new LiquidSortGameState.MoveRecord(fromBottle, toBottle, result.color(), result.amountTransferred()));

        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        if (result.solved()) {
            completeGameInternal(userId, game, level);
        } else if (game.getMoveLimit() != null && game.getTotalMoves() >= game.getMoveLimit()) {
            game.setStatus("FAILED");
            game.setCompletedAt(Instant.now());
        }

        game = gameRepo.save(game);
        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        Map<String, Object> resp = new LinkedHashMap<>(buildGameResponse(game, level, diamonds));
        resp.put("transferredColor", result.color());
        resp.put("transferredAmount", result.amountTransferred());
        return resp;
    }

    public Map<String, Object> undo(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        ensurePlayable(game);
        if (game.getUndoHistory().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NOTHING_TO_UNDO", "No moves to undo.");
        }

        long diamonds = deductIfConfigured(userId, undoCost, "LS-UNDO-" + UUID.randomUUID(), "Liquid Sort Undo Level " + game.getLevelNumber());
        List<List<String>> previous = game.getUndoHistory().remove(game.getUndoHistory().size() - 1);
        game.setCurrentBottleState(previous);
        game = gameRepo.save(game);

        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> restart(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        game.setCurrentBottleState(engine.deepCopy(game.getInitialBottleState()));
        game.getUndoHistory().clear();
        game.getMoves().clear();
        game.setTotalMoves(0);
        game.setExtraBottlesAdded(0);
        game.setStatus("IN_PROGRESS");
        game.setStartedAt(Instant.now());
        game.setCompletedAt(null);
        game = gameRepo.save(game);

        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> hint(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        ensurePlayable(game);

        LiquidSortEngine.HintMove hint = engine.findHint(game.getCurrentBottleState());
        if (hint == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NO_HINT_AVAILABLE", "No valid moves available — try Undo, +Bottle, or Restart.");
        }

        long diamonds = deductIfConfigured(userId, hintCost, "LS-HINT-" + UUID.randomUUID(), "Liquid Sort Hint Level " + game.getLevelNumber());
        return Map.of(
            "fromBottle", hint.fromBottle(),
            "toBottle", hint.toBottle(),
            "color", hint.color(),
            "diamonds", diamonds
        );
    }

    public Map<String, Object> addBottle(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        ensurePlayable(game);
        if (game.getExtraBottlesAdded() >= 2) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MAX_EXTRA_BOTTLES", "Maximum extra bottles reached for this level.");
        }

        long diamonds = deductIfConfigured(userId, addBottleCost, "LS-BOTTLE-" + UUID.randomUUID(), "Liquid Sort Extra Bottle Level " + game.getLevelNumber());
        game.getUndoHistory().add(engine.deepCopy(game.getCurrentBottleState()));
        game.getCurrentBottleState().add(new ArrayList<>());
        game.setExtraBottlesAdded(game.getExtraBottlesAdded() + 1);
        game = gameRepo.save(game);

        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> shuffle(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        ensurePlayable(game);

        long diamonds = deductIfConfigured(userId, shuffleCost, "LS-SHUF-" + UUID.randomUUID(), "Liquid Sort Shuffle Level " + game.getLevelNumber());
        List<List<String>> shuffled = engine.shuffleRemaining(game.getCurrentBottleState(), new Random());
        game.getUndoHistory().add(engine.deepCopy(game.getCurrentBottleState()));
        game.setCurrentBottleState(shuffled);
        game = gameRepo.save(game);

        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> pause(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        if ("IN_PROGRESS".equals(game.getStatus())) {
            game.setStatus("PAUSED");
            game = gameRepo.save(game);
        }
        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        return buildGameResponse(game, level, diamonds);
    }

    public Map<String, Object> resume(String userId, String gameId) {
        LiquidSortGameState game = loadOwnedGame(userId, gameId);
        if ("PAUSED".equals(game.getStatus())) {
            game.setStatus("IN_PROGRESS");
            game = gameRepo.save(game);
        }
        LiquidSortLevel level = getOrCreateLevel(game.getLevelNumber());
        long diamonds = walletService.getOrCreateWallet(userId).getDiamondBalance();
        return buildGameResponse(game, level, diamonds);
    }

    private void completeGameInternal(String userId, LiquidSortGameState game, LiquidSortLevel level) {
        game.setStatus("COMPLETED");
        game.setCompletedAt(Instant.now());

        int stars = computeStars(game.getTotalMoves(), level.getColorCount());
        game.setStarsEarned(stars);

        LiquidSortProgress progress = getOrCreateProgress(userId);
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long reward = firstClear ? level.getRewardDiamonds() : 5L;
        game.setDiamondsEarned(reward);

        String idemKey = "LS-WIN-" + userId + "-" + game.getId();
        walletService.creditDiamonds(
            userId,
            reward,
            TransactionType.GAME_REWARD,
            game.getId(),
            idemKey,
            "Liquid Sort Level " + level.getLevelNumber() + " completed"
        );

        progress.getCompletedLevels().add(level.getLevelNumber());
        int prevStars = progress.getLevelStars().getOrDefault(level.getLevelNumber(), 0);
        if (stars > prevStars) {
            progress.getLevelStars().put(level.getLevelNumber(), stars);
        }
        progress.setTotalStars(progress.getLevelStars().values().stream().mapToInt(Integer::intValue).sum());

        long elapsedSec = Math.max(1L, Duration.between(game.getStartedAt(), game.getCompletedAt()).getSeconds());
        Long prevBest = progress.getBestTimeSeconds().get(level.getLevelNumber());
        if (prevBest == null || elapsedSec < prevBest) {
            progress.getBestTimeSeconds().put(level.getLevelNumber(), elapsedSec);
        }

        progress.setTotalWins(progress.getTotalWins() + 1);
        progress.setTotalDiamondsEarned(progress.getTotalDiamondsEarned() + reward);
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel() && level.getLevelNumber() < MAX_LEVEL) {
            progress.setHighestUnlockedLevel(level.getLevelNumber() + 1);
        }
        progress.setCurrentLevel(progress.getHighestUnlockedLevel());
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);
    }

    private long deductIfConfigured(String userId, long cost, String idemKey, String description) {
        if (cost <= 0) {
            return walletService.getOrCreateWallet(userId).getDiamondBalance();
        }
        Wallet w = walletService.debitDiamonds(userId, cost, TransactionType.GAME_REWARD, "LIQUID_SORT", idemKey, description);
        return w.getDiamondBalance();
    }

    private int computeStars(int moves, int colorCount) {
        int par = colorCount * 4;
        if (moves <= par + 2) return 3;
        if (moves <= par + 8) return 2;
        return 1;
    }

    private LiquidSortGameState loadOwnedGame(String userId, String gameId) {
        LiquidSortGameState game = gameRepo.findById(gameId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Liquid Sort game session not found."));
        if (!game.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "You do not own this game session.");
        }
        return game;
    }

    private void ensurePlayable(LiquidSortGameState game) {
        if (!"IN_PROGRESS".equals(game.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GAME_NOT_ACTIVE", "Game is currently " + game.getStatus());
        }
    }

    private Map<String, Object> buildGameResponse(LiquidSortGameState game, LiquidSortLevel level, long diamonds) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("gameId", game.getId());
        map.put("levelNumber", game.getLevelNumber());
        map.put("difficulty", level.getDifficulty());
        map.put("status", game.getStatus());
        map.put("bottles", game.getCurrentBottleState());
        map.put("totalMoves", game.getTotalMoves());
        map.put("moveLimit", game.getMoveLimit());
        map.put("canUndo", !game.getUndoHistory().isEmpty());
        map.put("extraBottlesAdded", game.getExtraBottlesAdded());
        map.put("starsEarned", game.getStarsEarned());
        map.put("diamondsEarned", game.getDiamondsEarned());
        map.put("diamonds", diamonds);
        map.put("costs", Map.of(
            "undo", undoCost,
            "hint", hintCost,
            "addBottle", addBottleCost,
            "shuffle", shuffleCost
        ));
        map.put("startedAt", game.getStartedAt());
        map.put("completedAt", game.getCompletedAt());
        return map;
    }
}
