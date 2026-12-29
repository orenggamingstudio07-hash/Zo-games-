package com.playverse.spiralbounce.service;

import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.service.WalletService;
import com.playverse.spiralbounce.document.SpiralBounceLevel;
import com.playverse.spiralbounce.document.SpiralBounceProgress;
import com.playverse.spiralbounce.document.SpiralBounceSession;
import com.playverse.spiralbounce.repository.SpiralBounceLevelRepository;
import com.playverse.spiralbounce.repository.SpiralBounceProgressRepository;
import com.playverse.spiralbounce.repository.SpiralBounceSessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SpiralBounceService {

    private final SpiralBounceLevelRepository levelRepo;
    private final SpiralBounceSessionRepository sessionRepo;
    private final SpiralBounceProgressRepository progressRepo;
    private final SpiralBounceLevelGenerator levelGenerator;
    private final WalletService walletService;

    public SpiralBounceService(
        SpiralBounceLevelRepository levelRepo,
        SpiralBounceSessionRepository sessionRepo,
        SpiralBounceProgressRepository progressRepo,
        SpiralBounceLevelGenerator levelGenerator,
        WalletService walletService
    ) {
        this.levelRepo = levelRepo;
        this.sessionRepo = sessionRepo;
        this.progressRepo = progressRepo;
        this.levelGenerator = levelGenerator;
        this.walletService = walletService;
    }

    public SpiralBounceProgress getOrCreateProgress(String userId) {
        return progressRepo.findByUserId(userId).orElseGet(() -> {
            SpiralBounceProgress p = new SpiralBounceProgress();
            p.setUserId(userId);
            p.setHighestUnlockedLevel(1);
            p.setUpdatedAt(Instant.now());
            return progressRepo.save(p);
        });
    }

    public SpiralBounceLevel getOrCreateLevel(int levelNumber) {
        if (levelNumber < 1 || levelNumber > SpiralBounceLevelGenerator.TOTAL_LEVELS) {
            throw new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level #" + levelNumber + " does not exist.");
        }
        return levelRepo.findByLevelNumber(levelNumber)
            .orElseGet(() -> levelRepo.save(levelGenerator.generateLevel(levelNumber)));
    }

    public Map<String, Object> getLevelsOverview(String userId, int page, int size) {
        int safePage = Math.max(1, page);
        int safeSize = Math.max(1, Math.min(size, SpiralBounceLevelGenerator.TOTAL_LEVELS));
        SpiralBounceProgress progress = getOrCreateProgress(userId);

        int start = (safePage - 1) * safeSize + 1;
        int end = Math.min(SpiralBounceLevelGenerator.TOTAL_LEVELS, start + safeSize - 1);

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
        res.put("totalLevels", SpiralBounceLevelGenerator.TOTAL_LEVELS);
        res.put("page", safePage);
        res.put("size", safeSize);
        res.put("levels", levels);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> startGame(String userId, int levelNumber) {
        SpiralBounceProgress progress = getOrCreateProgress(userId);
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Level #" + levelNumber + " is locked.");
        }
        SpiralBounceLevel level = getOrCreateLevel(levelNumber);

        SpiralBounceSession session = new SpiralBounceSession();
        session.setUserId(userId);
        session.setLevelId(level.getId());
        session.setLevelNumber(levelNumber);
        session.setStatus("IN_PROGRESS");
        session.setStartedAt(Instant.now());
        session = sessionRepo.save(session);

        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("level", level);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    public Map<String, Object> completeLevel(String userId, String gameId, long score, int floorsCompleted, int highestCombo) {
        SpiralBounceSession session = loadOwned(userId, gameId);
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED", "Level already completed in this session.");
        }

        SpiralBounceLevel level = getOrCreateLevel(session.getLevelNumber());
        long validatedScore = sanitizeScore(score, Math.max(floorsCompleted, level.getPlatformCount()), level.getPlatformCount(), highestCombo);

        SpiralBounceProgress progress = getOrCreateProgress(userId);
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long rewardDiamonds = firstClear ? level.getRewardDiamonds() : Math.max(2L, level.getRewardDiamonds() / 3);

        session.setStatus("COMPLETED");
        session.setCurrentScore(validatedScore);
        session.setFloorsCompleted(level.getPlatformCount());
        session.setHighestCombo(Math.max(session.getHighestCombo(), highestCombo));
        session.setDiamondsEarned(rewardDiamonds);
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        progress.getCompletedLevels().add(level.getLevelNumber());
        progress.setTotalWins(progress.getTotalWins() + 1);
        progress.setTotalScore(progress.getTotalScore() + validatedScore);
        if (validatedScore > progress.getHighestScore()) {
            progress.setHighestScore(validatedScore);
        }
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel()
            && level.getLevelNumber() < SpiralBounceLevelGenerator.TOTAL_LEVELS) {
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
            "spiral_bounce_win_" + session.getId(),
            "Spiral Bounce Level #" + level.getLevelNumber() + " completed"
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("diamondsEarned", rewardDiamonds);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        res.put("nextLevel", progress.getCurrentLevel());
        return res;
    }

    public Map<String, Object> recordGameOver(String userId, String gameId, long score, int floorsCompleted, int highestCombo) {
        SpiralBounceSession session = loadOwned(userId, gameId);
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SESSION_CLOSED", "Session already ended.");
        }
        SpiralBounceLevel level = getOrCreateLevel(session.getLevelNumber());
        long validatedScore = sanitizeScore(score, floorsCompleted, level.getPlatformCount(), highestCombo);

        session.setStatus("GAME_OVER");
        session.setCurrentScore(validatedScore);
        session.setFloorsCompleted(Math.min(floorsCompleted, level.getPlatformCount()));
        session.setHighestCombo(Math.max(session.getHighestCombo(), highestCombo));
        session.setCompletedAt(Instant.now());
        session = sessionRepo.save(session);

        SpiralBounceProgress progress = getOrCreateProgress(userId);
        progress.setTotalScore(progress.getTotalScore() + validatedScore);
        if (validatedScore > progress.getHighestScore()) {
            progress.setHighestScore(validatedScore);
        }
        progress.setUpdatedAt(Instant.now());
        progressRepo.save(progress);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("session", session);
        res.put("diamonds", walletService.getOrCreateWallet(userId).getDiamondBalance());
        return res;
    }

    private long sanitizeScore(long submittedScore, int floorsCompleted, int maxFloors, int highestCombo) {
        int clampedFloors = Math.max(0, Math.min(floorsCompleted, maxFloors));
        int clampedCombo = Math.max(0, Math.min(highestCombo, maxFloors));
        long maxPossible = (long) clampedFloors * 100L * Math.max(1, clampedCombo + 1) + 500L;
        return Math.max(0L, Math.min(submittedScore, maxPossible));
    }

    private SpiralBounceSession loadOwned(String userId, String gameId) {
        return sessionRepo.findByIdAndUserId(gameId, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game session not found."));
    }
}
