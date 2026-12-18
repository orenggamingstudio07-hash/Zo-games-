package com.playverse.service;

import com.playverse.document.Game;
import com.playverse.document.GameSession;
import com.playverse.document.User;
import com.playverse.exception.ApiException;
import com.playverse.repository.GameRepository;
import com.playverse.repository.GameSessionRepository;
import com.playverse.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameSessionService {

    private static final long SESSION_TTL_SECONDS = 7200L; // 2 hours
    private static final long HEARTBEAT_TIMEOUT_SECONDS = 300L; // 5 minutes
    private static final int MAX_STARTS_PER_MINUTE = 10;

    private final GameSessionRepository sessionRepo;
    private final GameRepository gameRepo;
    private final UserRepository userRepo;
    private final UnityGameConfigService configService;
    private final GameValidationService validationService;
    private final GameResultService resultService;
    private final Map<String, Deque<Instant>> rateLimitBuckets = new ConcurrentHashMap<>();

    public GameSessionService(
        GameSessionRepository sessionRepo,
        GameRepository gameRepo,
        UserRepository userRepo,
        UnityGameConfigService configService,
        GameValidationService validationService,
        GameResultService resultService
    ) {
        this.sessionRepo = sessionRepo;
        this.gameRepo = gameRepo;
        this.userRepo = userRepo;
        this.configService = configService;
        this.validationService = validationService;
        this.resultService = resultService;
    }

    public GameSession startSession(String userId, String gameCode) {
        enforceRateLimit(userId);
        Game game = configService.requireAvailableGame(gameCode);

        // Close any stale disconnected sessions for this user
        Instant now = Instant.now();
        List<GameSession> stale = sessionRepo.findByStatusInAndLastHeartbeatAtBefore(
            List.of("CREATED", "LOADING", "PLAYING"),
            now.minusSeconds(HEARTBEAT_TIMEOUT_SECONDS)
        );
        for (GameSession s : stale) {
            if (userId.equals(s.getUserId())) {
                s.setStatus(now.isAfter(s.getExpiresAt()) ? "EXPIRED" : "ABANDONED");
                s.setEndedAt(now);
                s.setUpdatedAt(now);
                sessionRepo.save(s);
            }
        }

        GameSession session = new GameSession();
        session.setSessionId("PVS-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase());
        session.setUserId(userId);
        session.setGameCode(game.getGameCode());
        session.setGameVersion(game.getVersion() != null ? game.getVersion() : "1.0.0");
        session.setStartedAt(now);
        session.setLastHeartbeatAt(now);
        session.setExpiresAt(now.plusSeconds(SESSION_TTL_SECONDS));
        session.setStatus("CREATED");
        session.setValidationStatus("PENDING");
        session.setCreatedAt(now);
        session.setUpdatedAt(now);
        return sessionRepo.save(session);
    }

    public GameSession heartbeat(String userId, String sessionId, String clientStatus, Long score, Integer level) {
        GameSession session = sessionRepo.findBySessionId(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Game session not found."));
        validationService.verifyOwnershipAndActive(session, userId);

        Instant now = Instant.now();
        session.setLastHeartbeatAt(now);
        if ("LOADING".equalsIgnoreCase(clientStatus) || "PLAYING".equalsIgnoreCase(clientStatus)) {
            session.setStatus(clientStatus.toUpperCase());
        } else if ("CREATED".equals(session.getStatus())) {
            session.setStatus("PLAYING");
        }
        if (score != null && score >= 0) {
            session.setReportedScore(Math.max(session.getReportedScore(), score));
        }
        if (level != null && level > 0) {
            session.setLevel(Math.max(session.getLevel(), level));
        }
        session.setUpdatedAt(now);
        return sessionRepo.save(session);
    }

    public Map<String, Object> finishSession(
        String userId,
        String sessionId,
        long score,
        int level,
        long durationSeconds,
        String resultType,
        String idempotencyKey
    ) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<GameSession> existingByKey = sessionRepo.findByIdempotencyKey(idempotencyKey);
            if (existingByKey.isPresent()) {
                GameSession existing = existingByKey.get();
                if (!existing.getUserId().equals(userId)) {
                    throw new ApiException(HttpStatus.FORBIDDEN, "SESSION_FORBIDDEN", "Session ownership mismatch.");
                }
                Game g = gameRepo.findByGameCode(existing.getGameCode()).orElse(null);
                return resultService.buildResultPayload(existing, g, "Idempotent replay: already processed.");
            }
        }

        GameSession session = sessionRepo.findBySessionId(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Game session not found."));

        if (!session.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "SESSION_FORBIDDEN", "You do not own this game session.");
        }

        if ("COMPLETED".equals(session.getStatus()) || "FAILED".equals(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE_FINISH", "Game session has already been finished.");
        }

        validationService.verifyOwnershipAndActive(session, userId);
        Game game = gameRepo.findByGameCode(session.getGameCode())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game not found."));

        GameValidationService.ValidationOutcome outcome = validationService.validateResult(
            session, game, score, level, durationSeconds
        );
        return resultService.processFinish(session, game, outcome, score, level, resultType, idempotencyKey);
    }

    public GameSession exitSession(String userId, String sessionId, Long score, Integer level) {
        GameSession session = sessionRepo.findBySessionId(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Game session not found."));
        if (!session.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "SESSION_FORBIDDEN", "You do not own this game session.");
        }
        if ("COMPLETED".equals(session.getStatus()) || "FAILED".equals(session.getStatus())) {
            return session;
        }
        Instant now = Instant.now();
        session.setStatus("ABANDONED");
        session.setResult("EXITED");
        session.setEndedAt(now);
        if (session.getStartedAt() != null) {
            session.setDurationSeconds(Math.max(0L, Duration.between(session.getStartedAt(), now).getSeconds()));
        }
        if (score != null && score >= 0) session.setReportedScore(score);
        if (level != null && level > 0) session.setLevel(level);
        session.setUpdatedAt(now);
        return sessionRepo.save(session);
    }

    public List<GameSession> getHistory(String userId, String gameCode) {
        if (gameCode != null && !gameCode.isBlank()) {
            return sessionRepo.findTop50ByUserIdAndGameCodeOrderByCreatedAtDesc(userId, gameCode.toUpperCase());
        }
        return sessionRepo.findTop50ByUserIdOrderByCreatedAtDesc(userId);
    }

    public GameSession getSession(String userId, String sessionId) {
        GameSession session = sessionRepo.findBySessionId(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Game session not found."));
        if (!session.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "SESSION_FORBIDDEN", "You do not own this game session.");
        }
        return session;
    }

    public Map<String, Object> getGameLeaderboard(String gameCode) {
        String code = gameCode.toUpperCase();
        Game game = gameRepo.findByGameCode(code).orElse(null);
        List<GameSession> verified = sessionRepo
            .findTop20ByGameCodeAndStatusAndValidationStatusOrderByValidatedScoreDesc(code, "COMPLETED", "VERIFIED");

        List<Map<String, Object>> entries = new ArrayList<>();
        int rank = 1;
        Set<String> seenUsers = new HashSet<>();
        for (GameSession s : verified) {
            if (!seenUsers.add(s.getUserId())) continue;
            User u = userRepo.findById(s.getUserId()).orElse(null);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("rank", rank++);
            row.put("userId", s.getUserId());
            row.put("username", u != null ? u.getUsername() : "Player");
            row.put("displayName", u != null && u.getDisplayName() != null ? u.getDisplayName() : (u != null ? u.getUsername() : "Player"));
            row.put("score", s.getValidatedScore());
            row.put("level", s.getLevel());
            row.put("durationSeconds", s.getDurationSeconds());
            row.put("validationStatus", s.getValidationStatus());
            entries.add(row);
            if (entries.size() >= 10) break;
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("gameCode", code);
        resp.put("practiceModeOnly", game != null && game.isPracticeModeOnly());
        resp.put("entries", entries);
        return resp;
    }

    private void enforceRateLimit(String userId) {
        Instant cutoff = Instant.now().minusSeconds(60);
        Deque<Instant> bucket = rateLimitBuckets.computeIfAbsent(userId, k -> new ArrayDeque<>());
        synchronized (bucket) {
            while (!bucket.isEmpty() && bucket.peekFirst().isBefore(cutoff)) {
                bucket.pollFirst();
            }
            if (bucket.size() >= MAX_STARTS_PER_MINUTE) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", "Too many game sessions started. Please wait a moment.");
            }
            bucket.addLast(Instant.now());
        }
    }
}
