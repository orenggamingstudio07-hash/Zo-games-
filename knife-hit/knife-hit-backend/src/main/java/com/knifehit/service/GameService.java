package com.knifehit.service;

import com.knifehit.entity.*;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class GameService {

    private final GameSessionRepository sessionRepository;
    private final LevelRepository levelRepository;
    private final WorldRepository worldRepository;
    private final PlayerProgressRepository progressRepository;
    private final GameHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final LivesService livesService;
    private final RewardService rewardService;

    public GameService(
            GameSessionRepository sessionRepository,
            LevelRepository levelRepository,
            WorldRepository worldRepository,
            PlayerProgressRepository progressRepository,
            GameHistoryRepository historyRepository,
            UserRepository userRepository,
            LivesService livesService,
            RewardService rewardService
    ) {
        this.sessionRepository = sessionRepository;
        this.levelRepository = levelRepository;
        this.worldRepository = worldRepository;
        this.progressRepository = progressRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.livesService = livesService;
        this.rewardService = rewardService;
    }

    public Map<String, Object> startGame(String userId, int levelNumber) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        if (user.getLives() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OUT_OF_LIVES", "No lives remaining. Refill lives to continue.");
        }

        PlayerProgress progress = progressRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PROGRESS_NOT_FOUND", "Progress not found"));
        if (levelNumber > progress.getHighestUnlockedLevel()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "LEVEL_LOCKED", "Level " + levelNumber + " is locked");
        }

        Level level = levelRepository.findByLevelNumber(levelNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level not found"));
        World world = worldRepository.findByWorldNumber(level.getWorldNumber()).orElse(null);

        GameSession session = new GameSession();
        session.setUserId(userId);
        session.setLevelId(level.getId());
        session.setLevelNumber(levelNumber);
        session.setWorldNumber(level.getWorldNumber());
        session.setRemainingKnives(level.getTotalKnives());
        session.setLivesAtStart(user.getLives());
        session.setStatus("IN_PROGRESS");
        session = sessionRepository.save(session);

        progress.setTotalGamesPlayed(progress.getTotalGamesPlayed() + 1);
        progressRepository.save(progress);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("session", session);
        resp.put("level", level);
        resp.put("world", world);
        resp.put("lives", user.getLives());
        return resp;
    }

    public GameSession getSession(String userId, String gameId) {
        return loadOwned(userId, gameId);
    }

    public GameSession recordThrow(String userId, String gameId, boolean hitApple) {
        GameSession session = loadOwned(userId, gameId);
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SESSION_CLOSED", "Session already ended");
        }
        if (session.getRemainingKnives() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NO_KNIVES", "No knives remaining");
        }
        session.setSuccessfulThrows(session.getSuccessfulThrows() + 1);
        session.setRemainingKnives(session.getRemainingKnives() - 1);
        session.setScore(session.getScore() + 50L + (hitApple ? 100L : 0L));
        if (hitApple) {
            session.setCollectedApples(session.getCollectedApples() + 1);
        }
        return sessionRepository.save(session);
    }

    public Map<String, Object> completeLevel(String userId, String gameId, long submittedScore, int applesCollected) {
        GameSession session = loadOwned(userId, gameId);
        if ("COMPLETED".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_COMPLETED", "Level already completed");
        }
        Level level = levelRepository.findByLevelNumber(session.getLevelNumber()).orElseThrow();

        // Validate score server-side against max possible for level knives + apples
        int clampedApples = Math.max(0, Math.min(applesCollected, level.getApplePositions().size() + 1));
        long maxAllowedScore = (long) level.getTotalKnives() * 150L + clampedApples * 150L + 500L;
        long validatedScore = Math.max(0L, Math.min(submittedScore, maxAllowedScore));

        session.setStatus("COMPLETED");
        session.setScore(validatedScore);
        session.setCollectedApples(clampedApples);
        session.setRemainingKnives(0);
        session.setSuccessfulThrows(level.getTotalKnives());
        session.setCompletedAt(Instant.now());
        sessionRepository.save(session);

        PlayerProgress progress = progressRepository.findByUserId(userId).orElseThrow();
        boolean firstClear = !progress.getCompletedLevels().contains(level.getLevelNumber());
        long reward = firstClear ? level.getRewardCoins() : Math.max(10L, level.getRewardCoins() / 3);

        User user = rewardService.addCoins(userId, reward, "LEVEL_REWARD",
                "Cleared Level " + level.getLevelNumber(), "LVL:" + userId + ":" + session.getId());

        progress.getCompletedLevels().add(level.getLevelNumber());
        progress.setTotalWins(progress.getTotalWins() + 1);
        progress.setTotalScore(progress.getTotalScore() + validatedScore);
        progress.setTotalApples(progress.getTotalApples() + clampedApples);
        if (validatedScore > progress.getHighestScore()) {
            progress.setHighestScore(validatedScore);
        }
        if (level.getLevelNumber() >= progress.getHighestUnlockedLevel() && level.getLevelNumber() < 100) {
            progress.setHighestUnlockedLevel(level.getLevelNumber() + 1);
        }
        progress.setCurrentLevel(progress.getHighestUnlockedLevel());
        progress.setCurrentWorld(((progress.getCurrentLevel() - 1) / 20) + 1);
        progressRepository.save(progress);

        user.setApples(user.getApples() + clampedApples);
        user.setCurrentLevel(progress.getCurrentLevel());
        user.setCurrentWorld(progress.getCurrentWorld());
        if (validatedScore > user.getHighestScore()) {
            user.setHighestScore(validatedScore);
        }
        userRepository.save(user);

        saveHistory(userId, session);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("session", session);
        out.put("coinsEarned", reward);
        out.put("coins", user.getCoins());
        out.put("apples", user.getApples());
        out.put("lives", user.getLives());
        out.put("nextLevel", progress.getCurrentLevel());
        out.put("nextWorld", progress.getCurrentWorld());
        return out;
    }

    public Map<String, Object> failLevel(String userId, String gameId, long submittedScore, int applesCollected) {
        GameSession session = loadOwned(userId, gameId);
        if (!"IN_PROGRESS".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SESSION_CLOSED", "Session already ended");
        }
        Level level = levelRepository.findByLevelNumber(session.getLevelNumber()).orElseThrow();
        long maxAllowed = (long) level.getTotalKnives() * 150L + 300L;
        long validatedScore = Math.max(0L, Math.min(submittedScore, maxAllowed));

        session.setStatus("FAILED");
        session.setFailedThrows(session.getFailedThrows() + 1);
        session.setScore(validatedScore);
        session.setCollectedApples(Math.max(0, applesCollected));
        session.setCompletedAt(Instant.now());
        sessionRepository.save(session);

        int remainingLives = livesService.deductLife(userId);
        saveHistory(userId, session);

        return Map.of(
                "session", session,
                "lives", remainingLives,
                "maxLives", LivesService.MAX_LIVES
        );
    }

    public Map<String, Object> restartGame(String userId, String gameId) {
        GameSession old = loadOwned(userId, gameId);
        return startGame(userId, old.getLevelNumber());
    }

    private void saveHistory(String userId, GameSession session) {
        GameHistory h = new GameHistory();
        h.setUserId(userId);
        h.setWorldNumber(session.getWorldNumber());
        h.setLevelId(session.getLevelId());
        h.setLevelNumber(session.getLevelNumber());
        h.setStatus(session.getStatus());
        h.setScore(session.getScore());
        h.setSuccessfulThrows(session.getSuccessfulThrows());
        h.setCollectedApples(session.getCollectedApples());
        historyRepository.save(h);
    }

    private GameSession loadOwned(String userId, String gameId) {
        GameSession s = sessionRepository.findById(gameId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Session not found"));
        if (!s.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Not owner of this session");
        }
        return s;
    }
}
