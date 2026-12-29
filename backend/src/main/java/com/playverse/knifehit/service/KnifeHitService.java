package com.playverse.knifehit.service;

import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.knifehit.document.KnifeHitLevel;
import com.playverse.knifehit.document.KnifeHitProgress;
import com.playverse.knifehit.document.KnifeHitSession;
import com.playverse.knifehit.repository.KnifeHitLevelRepository;
import com.playverse.knifehit.repository.KnifeHitProgressRepository;
import com.playverse.knifehit.repository.KnifeHitSessionRepository;
import com.playverse.service.WalletService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class KnifeHitService {

    public static final int MAX_LIVES = 3;

    private final KnifeHitLevelRepository levelRepo;
    private final KnifeHitSessionRepository sessionRepo;
    private final KnifeHitProgressRepository progressRepo;
    private final KnifeHitLevelGenerator levelGenerator;
    private final WalletService walletService;

    public KnifeHitService(
        KnifeHitLevelRepository levelRepo,
        KnifeHitSessionRepository sessionRepo,
        KnifeHitProgressRepository progressRepo,
        KnifeHitLevelGenerator levelGenerator,
        WalletService walletService
    ) {
        this.levelRepo = levelRepo;
        this.sessionRepo = sessionRepo;
        this.progressRepo = progressRepo;
        this.levelGenerator = levelGenerator;
        this.walletService = walletService;
    }

    public KnifeHitProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            KnifeHitProgress p = new KnifeHitProgress();
            p.setUserId(userId);
            p.setHighestUnlockedLevel(1);
            p.setLives(MAX_LIVES);
            p.setUpdatedAt(Instant.now());
            return progressRepo.save(p);
        });
    }

    public KnifeHitLevel getOrCreateLevel(int levelNumber) {
        if (levelNumber < 1 || levelNumber > KnifeHitLevelGenerator.TOTAL_LEVELS) {
            throw new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level #" + levelNumber + " does not exist.");
        }
        return levelRepo.findByLevelNumber(levelNumber)
            .orElseGet(() -> levelRepo.save(levelGenerator.generateLevel(levelNumber)));
    }

    public Map<String, Object> getLevelsOverview(String userId, int page, int size) {
        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, Math.min(size, KnifeHitLevelGenerator.TOTAL_LEVELS));
        KnifeHitProgress progress = getOrCreateProgress(userId);

        int start = (safePage - 1) * safeSize + 1;
        int end = Math.min(KnifeHitLevelGenerator.TOTAL_LEVELS, start + safeSize - 1);

        List<Map<String, Object>> levels = new ArrayList<>();
        for (int n = start; n <= end; n++) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("levelNumber", n);
            item.put("worldNumber", ((n - 1) / 20) + 1);
            item.put("boss", n % 10 == 0);
            item.put("difficulty", n % 10 == 0 ? "Boss" : levelGenerator.resolveDifficulty(n));
            item.put("unlocked", n <= progress.getHighestUnlockedLevel());
            item.put("completed", progress.getCompletedLevels().contains(n));
            levels.add(item);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("completedLevels", progress.getCompletedLevels());
        res.put("lives", progress.getLives());
        res.put("maxLives", MAX_LIVES);
        res.put("totalLevels", KnifeHitLevelGenerator.TOTAL_LEVELS);
        res.put("page", safePage);
        res.put("size", safeSize);
        res.put("levels", levels);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> startGame(String userId, int levelNumber) {
        KnifeHitProgress progress = getOrCreateProgress(userId);
        if (progress.getLives() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OUT_OF_LIVES", "No lives remaining. Refill lives to continue.");
        }
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Level #" + levelNumber + " is locked.");
        }

        KnifeHitLevel level = getOrCreateLevel(levelNumber);

        KnifeHitSession session = new KnifeHitSession();
        session.setUserId(userId);
        session.setLevelId(level.getId());
        session.setLevelNumber(levelNumber);
        session.setWorldNumber(level.getWorldNumber());
        session.setRemainingKnives(level.getTotalKnives());
        session.setStatus("IN_PROGRESS");
        session.setStartedAt(Instant.now());
        session = sessionRepo.save(session);

        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("level", level);
        res.put("lives", progress.getLives());
        res.put("maxLives", MAX_LIVES);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> completeLevel(String userId, String gameId, long submittedScore, int applesCollected) {
        KnifeHitSession session = getOwnedSession(userId, gameId);
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED", "Level already completed.");
        }

        KnifeHitLevel level = getOrCreateLevel(session.getLevelNumber());
        int clampedApples = Math.max(0, Math.min(applesCollected, level.getApplePositions().size() + 1));
        long maxAllowedScore = (long) level.getTotalKnives() * 150L + clampedApples * 150L + 500L;
        long validatedScore = Math.max(0L, Math.min(submittedScore, maxAllowedScore));

        KnifeHitProgress progress = getOrCreateProgress(userId);
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long rewardDiamonds = firstClear ? level.getRewardDiamonds() : Math.max(2L, level.getRewardDiamonds() / 3);

        session.setStatus("COMPLETED");
        session.setScore(validatedScore);
        session.setCollectedApples(clampedApples);
        session.setRemainingKnives(0);
        session.setSuccessfulThrows(level.getTotalKnives());
        session.setDiamondsEarned(rewardDiamonds);
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        progress.getCompletedLevels().add(level.getLevelNumber());
        progress.setTotalWins(progress.getTotalWins() + 1);
        progress.setTotalScore(progress.getTotalScore() + validatedScore);
        progress.setTotalApples(progress.getTotalApples() + clampedApples);
        if (validatedScore > progress.getHighestScore()) {
            progress.setHighestScore(validatedScore);
        }
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel()
            && level.getLevelNumber() < KnifeHitLevelGenerator.TOTAL_LEVELS) {
            progress.setHighestUnlockedLevel(level.getLevelNumber() + 1);
        }
        progress.setCurrentLevel(progress.getHighestUnlockedLevel());
        progress.setCurrentWorld(((progress.getCurrentLevel() - 1) / 20) + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        walletService.creditDiamonds(
            userId,
            rewardDiamonds,
            TransactionType.GAME_REWARD,
            session.getId(),
            "knife_hit_win_" + session.getId(),
            "Knife Hit Level #" + level.getLevelNumber() + " completed"
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("diamondsEarned", rewardDiamonds);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        res.put("lives", progress.getLives());
        res.put("maxLives", MAX_LIVES);
        res.put("nextLevel", progress.getCurrentLevel());
        return res;
    }

    public Map<String, Object> failLevel(String userId, String gameId, long submittedScore, int applesCollected) {
        KnifeHitSession session = getOwnedSession(userId, gameId);
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SESSION_CLOSED", "Session already ended.");
        }

        KnifeHitLevel level = getOrCreateLevel(session.getLevelNumber());
        long maxAllowed = (long) level.getTotalKnives() * 150L + 300L;
        long validatedScore = Math.max(0L, Math.min(submittedScore, maxAllowed));

        session.setStatus("FAILED");
        session.setFailedThrows(session.getFailedThrows() + 1);
        session.setScore(validatedScore);
        session.setCollectedApples(Math.max(0, applesCollected));
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        KnifeHitProgress progress = getOrCreateProgress(userId);
        progress.setLives(Math.max(0, progress.getLives() - 1));
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("lives", progress.getLives());
        res.put("maxLives", MAX_LIVES);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> restartGame(String userId, String gameId) {
        KnifeHitSession old = getOwnedSession(userId, gameId);
        return startGame(userId, old.getLevelNumber());
    }

    public Map<String, Object> refillLives(String userId) {
        KnifeHitProgress progress = getOrCreateProgress(userId);
        progress.setLives(MAX_LIVES);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("lives", progress.getLives());
        res.put("maxLives", MAX_LIVES);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    private KnifeHitSession getOwnedSession(String userId, String gameId) {
        return sessionRepo.findByIdAndUserId(gameId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Session not found."));
    }
}
