package com.playverse.archery.service;

import com.playverse.archery.document.ArcheryLevel;
import com.playverse.archery.document.ArcheryProgress;
import com.playverse.archery.document.ArcherySession;
import com.playverse.archery.repository.ArcheryLevelRepository;
import com.playverse.archery.repository.ArcheryProgressRepository;
import com.playverse.archery.repository.ArcherySessionRepository;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.service.WalletService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class ArcheryService {

    private final ArcheryLevelRepository levelRepo;
    private final ArcherySessionRepository sessionRepo;
    private final ArcheryProgressRepository progressRepo;
    private final ArcheryLevelConfigService configService;
    private final WalletService walletService;

    public ArcheryService(
        ArcheryLevelRepository levelRepo,
        ArcherySessionRepository sessionRepo,
        ArcheryProgressRepository progressRepo,
        ArcheryLevelConfigService configService,
        WalletService walletService
    ) {
        this.levelRepo = levelRepo;
        this.sessionRepo = sessionRepo;
        this.progressRepo = progressRepo;
        this.configService = configService;
        this.walletService = walletService;
    }

    public List<ArcheryLevel> ensureWorld1Levels() {
        List<ArcheryLevel> result = new ArrayList<>();
        for (int n = 1; n <= ArcheryLevelConfigService.TOTAL_WORLD1_LEVELS; n++) {
            final int lvlNum = n;
            ArcheryLevel lvl = levelRepo.findByLevelNumber(lvlNum)
                .orElseGet(() -> levelRepo.save(configService.buildLevel(lvlNum)));
            result.add(lvl);
        }
        return result;
    }

    public ArcheryProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            ArcheryProgress p = new ArcheryProgress();
            p.setUserId(userId);
            p.setCurrentWorldId("WORLD_1");
            p.setHighestUnlockedLevel(1);
            p.setUpdatedAt(Instant.now());
            return progressRepo.save(p);
        });
    }

    public Map<String, Object> getOverview(String userId) {
        List<ArcheryLevel> allLevels = ensureWorld1Levels();
        ArcheryProgress progress = getOrCreateProgress(userId);

        List<Map<String, Object>> levels = new ArrayList<>();
        for (ArcheryLevel lvl : allLevels) {
            if (!lvl.isActive()) continue;
            ArcheryProgress.LevelStat stat = progress.getLevelStats().get(lvl.getLevelNumber());
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("levelNumber", lvl.getLevelNumber());
            item.put("name", lvl.getName());
            item.put("difficulty", lvl.getDifficulty());
            item.put("arrowCount", lvl.getArrowCount());
            item.put("objectiveText", lvl.getObjectiveText());
            item.put("rewardCoins", lvl.getRewardCoins());
            item.put("boss", lvl.isBoss());
            item.put("unlocked", lvl.getLevelNumber() <= progress.getHighestUnlockedLevel());
            item.put("completed", progress.getCompletedLevels().contains(lvl.getLevelNumber()));
            item.put("bestScore", stat != null ? stat.getBestScore() : 0L);
            item.put("stars", stat != null ? stat.getStars() : 0);
            levels.add(item);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("worldId", "WORLD_1");
        res.put("worldName", "Green Forest");
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("completedLevels", progress.getCompletedLevels());
        res.put("totalScore", progress.getTotalScore());
        res.put("levels", levels);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> startLevel(String userId, int levelNumber) {
        ensureWorld1Levels();
        ArcheryLevel level = levelRepo.findByLevelNumber(levelNumber)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level #" + levelNumber + " not found."));
        if (!level.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "LEVEL_DISABLED", "Level #" + levelNumber + " is disabled.");
        }
        ArcheryProgress progress = getOrCreateProgress(userId);
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Complete previous levels to unlock Level #" + levelNumber);
        }

        ArcherySession session = new ArcherySession();
        session.setUserId(userId);
        session.setLevelId(level.getId());
        session.setLevelNumber(levelNumber);
        session.setArrowsTotal(level.getArrowCount());
        session.setStatus("IN_PROGRESS");
        session.setStartedAt(Instant.now());
        session = sessionRepo.save(session);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("level", level);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> completeLevel(String userId, String sessionId, long submittedScore, int arrowsUsed, int hits, int bullseyes) {
        ArcherySession session = loadOwned(userId, sessionId);
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED", "Session already completed.");
        }

        ArcheryLevel level = levelRepo.findByLevelNumber(session.getLevelNumber())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level not found."));

        int clampedArrows = Math.max(1, Math.min(arrowsUsed, level.getArrowCount()));
        int clampedHits = Math.max(0, Math.min(hits, clampedArrows));
        int clampedBullseyes = Math.max(0, Math.min(bullseyes, clampedHits));

        // Validate mission objective server-side
        validateObjective(level, submittedScore, clampedHits, clampedBullseyes);

        long maxAllowedScore = (long) clampedHits * 150L + (long) (level.getArrowCount() - clampedArrows) * 25L + 300L;
        long validatedScore = Math.max(0L, Math.min(submittedScore, maxAllowedScore));
        int stars = computeStars(clampedArrows, level.getArrowCount(), clampedHits, clampedBullseyes);

        ArcheryProgress progress = getOrCreateProgress(userId);
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long reward = firstClear ? level.getRewardCoins() : 0L;

        session.setStatus("COMPLETED");
        session.setScore(validatedScore);
        session.setArrowsUsed(clampedArrows);
        session.setHits(clampedHits);
        session.setBullseyes(clampedBullseyes);
        session.setStars(stars);
        session.setCoinsEarned(reward);
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        progress.getCompletedLevels().add(level.getLevelNumber());
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel()) {
            progress.setHighestUnlockedLevel(level.getLevelNumber() + 1); // Unlocks Level 11 after Boss
        }
        ArcheryProgress.LevelStat stat = progress.getLevelStats().getOrDefault(level.getLevelNumber(), new ArcheryProgress.LevelStat());
        stat.setBestScore(Math.max(stat.getBestScore(), validatedScore));
        stat.setStars(Math.max(stat.getStars(), stars));
        stat.setAttempts(stat.getAttempts() + 1);
        progress.getLevelStats().put(level.getLevelNumber(), stat);
        progress.setTotalScore(progress.getTotalScore() + validatedScore);
        progress.setTotalCoinsEarned(progress.getTotalCoinsEarned() + reward);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        if (reward > 0) {
            walletService.creditDiamonds(
                userId,
                reward,
                TransactionType.GAME_REWARD,
                session.getId(),
                "archery_win_" + level.getLevelNumber() + "_" + userId,
                "Archery Master Level #" + level.getLevelNumber() + " completed"
            );
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("stars", stars);
        res.put("coinsEarned", reward);
        res.put("firstClear", firstClear);
        res.put("highestUnlockedLevel", progress.getHighestUnlockedLevel());
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> failLevel(String userId, String sessionId, long submittedScore, int arrowsUsed, int hits, int bullseyes) {
        ArcherySession session = loadOwned(userId, sessionId);
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SESSION_CLOSED", "Session already ended.");
        }
        session.setStatus("FAILED");
        session.setScore(Math.max(0L, submittedScore));
        session.setArrowsUsed(Math.max(0, arrowsUsed));
        session.setHits(Math.max(0, hits));
        session.setBullseyes(Math.max(0, bullseyes));
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        ArcheryProgress progress = getOrCreateProgress(userId);
        ArcheryProgress.LevelStat stat = progress.getLevelStats().getOrDefault(session.getLevelNumber(), new ArcheryProgress.LevelStat());
        stat.setAttempts(stat.getAttempts() + 1);
        progress.getLevelStats().put(session.getLevelNumber(), stat);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    // Admin methods
    public List<ArcheryLevel> adminGetLevels() {
        return ensureWorld1Levels();
    }

    public ArcheryLevel adminUpdateLevel(int levelNumber, Integer arrowCount, Long rewardCoins, Double windMin, Double windMax, Boolean active) {
        ensureWorld1Levels();
        ArcheryLevel lvl = levelRepo.findByLevelNumber(levelNumber)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level not found."));
        if (arrowCount != null && arrowCount >= 1) lvl.setArrowCount(arrowCount);
        if (rewardCoins != null && rewardCoins >= 0) lvl.setRewardCoins(rewardCoins);
        if (windMin != null) lvl.setWindMin(windMin);
        if (windMax != null) lvl.setWindMax(windMax);
        if (active != null) lvl.setActive(active);
        return levelRepo.save(lvl);
    }

    public Map<String, Object> adminStats() {
        List<ArcheryProgress> all = progressRepo.findAll();
        long totalPlayers = all.size();
        long totalCompletions = all.stream().mapToLong(p -> p.getCompletedLevels().size()).sum();
        long totalRewards = all.stream().mapToLong(ArcheryProgress::getTotalCoinsEarned).sum();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("totalPlayers", totalPlayers);
        res.put("totalLevelCompletions", totalCompletions);
        res.put("totalRewardsDistributed", totalRewards);
        return res;
    }

    private void validateObjective(ArcheryLevel level, long score, int hits, int bullseyes) {
        switch (level.getObjectiveType()) {
            case "SCORE_TARGET" -> {
                if (score < level.getObjectiveValue()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "OBJECTIVE_NOT_MET", "Score target not reached.");
                }
            }
            case "BULLSEYE_HITS" -> {
                if (bullseyes < level.getObjectiveValue()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "OBJECTIVE_NOT_MET", "Bullseye hits target not reached.");
                }
            }
            default -> {
                if (hits < level.getObjectiveValue()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "OBJECTIVE_NOT_MET", "Hit objective not reached.");
                }
            }
        }
    }

    private int computeStars(int arrowsUsed, int arrowsTotal, int hits, int bullseyes) {
        double accuracy = arrowsUsed > 0 ? (double) hits / arrowsUsed : 0.0;
        if (accuracy >= 0.85 || bullseyes >= 2 || (arrowsTotal - arrowsUsed) >= 2) return 3;
        if (accuracy >= 0.55 || bullseyes >= 1) return 2;
        return 1;
    }

    private ArcherySession loadOwned(String userId, String sessionId) {
        return sessionRepo.findByIdAndUserId(sessionId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Archery session not found."));
    }
}
