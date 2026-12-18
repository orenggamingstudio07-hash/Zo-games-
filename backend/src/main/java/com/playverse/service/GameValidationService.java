package com.playverse.service;

import com.playverse.document.Game;
import com.playverse.document.GameSession;
import com.playverse.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Set;

@Service
public class GameValidationService {

    private static final Set<String> ACTIVE_STATUSES = Set.of("CREATED", "LOADING", "PLAYING");
    private static final long MAX_SCORE_PER_SECOND = 5000L;

    public record ValidationOutcome(
        boolean valid,
        String validationStatus,
        long validatedScore,
        long durationSeconds,
        String reason
    ) {}

    public void verifyOwnershipAndActive(GameSession session, String userId) {
        if (!session.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "SESSION_FORBIDDEN", "You do not own this game session.");
        }
        if (session.getExpiresAt() != null && Instant.now().isAfter(session.getExpiresAt())) {
            throw new ApiException(HttpStatus.GONE, "SESSION_EXPIRED", "Game session has expired.");
        }
        if (!ACTIVE_STATUSES.contains(session.getStatus())) {
            throw new ApiException(HttpStatus.CONFLICT, "SESSION_NOT_ACTIVE", "Game session is already " + session.getStatus() + ".");
        }
    }

    public ValidationOutcome validateResult(GameSession session, Game game, long reportedScore, int level, long clientDurationSeconds) {
        Instant now = Instant.now();
        long serverElapsed = session.getStartedAt() != null
            ? Math.max(1L, Duration.between(session.getStartedAt(), now).getSeconds())
            : Math.max(1L, clientDurationSeconds);
        long effectiveDuration = clientDurationSeconds > 0
            ? Math.min(clientDurationSeconds, serverElapsed + 15L)
            : serverElapsed;

        if (reportedScore < 0 || level < 0) {
            return new ValidationOutcome(false, "REJECTED", 0L, effectiveDuration, "Negative score or level is invalid.");
        }

        long maxPlausible = Math.max(10000L, effectiveDuration * MAX_SCORE_PER_SECOND);
        if (reportedScore > maxPlausible) {
            return new ValidationOutcome(false, "REJECTED", 0L, effectiveDuration, "Reported score exceeds plausible rate.");
        }

        if (game.isPracticeModeOnly()) {
            return new ValidationOutcome(true, "PRACTICE_UNVERIFIED", reportedScore, effectiveDuration,
                "Practice mode: unverified client score excluded from competitive rewards.");
        }

        return new ValidationOutcome(true, "VERIFIED", reportedScore, effectiveDuration, "Verified");
    }
}
