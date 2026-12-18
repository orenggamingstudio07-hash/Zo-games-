package com.playverse.service;

import com.playverse.document.Game;
import com.playverse.document.GameMatch;
import com.playverse.document.GameSession;
import com.playverse.document.User;
import com.playverse.enums.TransactionType;
import com.playverse.repository.GameMatchRepository;
import com.playverse.repository.GameRepository;
import com.playverse.repository.GameSessionRepository;
import com.playverse.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class GameResultService {

    private final GameSessionRepository sessionRepo;
    private final GameMatchRepository matchRepo;
    private final GameRepository gameRepo;
    private final UserRepository userRepo;
    private final WalletService walletService;

    public GameResultService(
        GameSessionRepository sessionRepo,
        GameMatchRepository matchRepo,
        GameRepository gameRepo,
        UserRepository userRepo,
        WalletService walletService
    ) {
        this.sessionRepo = sessionRepo;
        this.matchRepo = matchRepo;
        this.gameRepo = gameRepo;
        this.userRepo = userRepo;
        this.walletService = walletService;
    }

    @Transactional
    public Map<String, Object> processFinish(
        GameSession session,
        Game game,
        GameValidationService.ValidationOutcome outcome,
        long reportedScore,
        int level,
        String resultType,
        String idempotencyKey
    ) {
        Instant now = Instant.now();
        String normalizedResult = (resultType == null || resultType.isBlank()) ? "COMPLETED" : resultType.toUpperCase();
        boolean won = "WIN".equals(normalizedResult) || "GAME_COMPLETED".equals(normalizedResult);

        session.setEndedAt(now);
        session.setLastHeartbeatAt(now);
        session.setDurationSeconds(outcome.durationSeconds());
        session.setReportedScore(reportedScore);
        session.setValidatedScore(outcome.validatedScore());
        session.setLevel(Math.max(1, level));
        session.setResult(normalizedResult);
        session.setValidationStatus(outcome.validationStatus());
        session.setStatus(outcome.valid() ? "COMPLETED" : "FAILED");
        session.setIdempotencyKey(idempotencyKey);
        session.setUpdatedAt(now);

        long rewardDiamonds = 0L;
        if (outcome.valid() && "VERIFIED".equals(outcome.validationStatus())) {
            rewardDiamonds = won ? 20L : 5L;
            String key = idempotencyKey != null && !idempotencyKey.isBlank()
                ? idempotencyKey
                : "SESS-" + session.getSessionId();
            walletService.creditDiamonds(
                session.getUserId(),
                rewardDiamonds,
                TransactionType.GAME_REWARD,
                session.getSessionId(),
                key,
                (won ? "Win" : "Completion") + " reward for " + game.getGameCode()
            );

            User user = userRepo.findById(session.getUserId()).orElse(null);
            if (user != null) {
                user.setTotalGames(user.getTotalGames() + 1);
                if (won) user.setTotalWins(user.getTotalWins() + 1);
                user.setXp(user.getXp() + (won ? 50L : 15L));
                user.setLevel((int) (1 + (user.getXp() / 250)));
                userRepo.save(user);
            }
        }
        session.setRewardedDiamonds(rewardDiamonds);
        sessionRepo.save(session);

        GameMatch match = new GameMatch();
        match.setMatchId("MATCH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        match.setGameCode(game.getGameCode());
        match.setPlayerIds(List.of(session.getUserId()));
        match.setWinnerIds(won ? List.of(session.getUserId()) : List.of());
        match.setScores(Map.of(session.getUserId(), outcome.validatedScore()));
        match.setStatus(session.getStatus());
        match.setStartedAt(session.getStartedAt());
        match.setCompletedAt(now);
        match.setDurationSeconds(outcome.durationSeconds());
        matchRepo.save(match);

        game.setPlayCount(game.getPlayCount() + 1);
        gameRepo.save(game);

        return buildResultPayload(session, game, outcome.reason());
    }

    public Map<String, Object> buildResultPayload(GameSession session, Game game, String note) {
        User user = userRepo.findById(session.getUserId()).orElse(null);
        List<GameSession> userSessions = sessionRepo.findTop50ByUserIdAndGameCodeOrderByCreatedAtDesc(
            session.getUserId(), session.getGameCode()
        );
        long personalBest = userSessions.stream()
            .filter(s -> "COMPLETED".equals(s.getStatus()))
            .mapToLong(GameSession::getValidatedScore)
            .max()
            .orElse(session.getValidatedScore());

        List<GameSession> verifiedBoard = sessionRepo
            .findTop20ByGameCodeAndStatusAndValidationStatusOrderByValidatedScoreDesc(
                session.getGameCode(), "COMPLETED", "VERIFIED"
            );
        Integer leaderboardRank = null;
        if ("VERIFIED".equals(session.getValidationStatus())) {
            for (int i = 0; i < verifiedBoard.size(); i++) {
                if (verifiedBoard.get(i).getUserId().equals(session.getUserId())) {
                    leaderboardRank = i + 1;
                    break;
                }
            }
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sessionId", session.getSessionId());
        payload.put("gameCode", session.getGameCode());
        payload.put("gameName", game != null ? game.getName() : session.getGameCode());
        payload.put("playerName", user != null ? (user.getDisplayName() != null ? user.getDisplayName() : user.getUsername()) : "Player");
        payload.put("score", session.getValidatedScore());
        payload.put("reportedScore", session.getReportedScore());
        payload.put("level", session.getLevel());
        payload.put("durationSeconds", session.getDurationSeconds());
        payload.put("result", session.getResult());
        payload.put("status", session.getStatus());
        payload.put("validationStatus", session.getValidationStatus());
        payload.put("practiceMode", "PRACTICE_UNVERIFIED".equals(session.getValidationStatus()));
        payload.put("personalBest", personalBest);
        payload.put("leaderboardPosition", leaderboardRank);
        payload.put("rewardedDiamonds", session.getRewardedDiamonds());
        payload.put("note", note);
        return payload;
    }
}
