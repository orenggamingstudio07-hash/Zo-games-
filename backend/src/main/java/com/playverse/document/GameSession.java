package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "game_sessions")
@CompoundIndexes({
    @CompoundIndex(name = "idx_session_user_game", def = "{'userId': 1, 'gameCode': 1, 'createdAt': -1}"),
    @CompoundIndex(name = "idx_session_game_leaderboard", def = "{'gameCode': 1, 'validationStatus': 1, 'validatedScore': -1}")
})
public class GameSession {
    @Id
    private String id;

    @Indexed(unique = true)
    private String sessionId;

    @Indexed
    private String userId;

    @Indexed
    private String gameCode;

    private String gameVersion;
    private Instant startedAt;
    private Instant endedAt;
    private Instant lastHeartbeatAt;

    @Indexed
    private Instant expiresAt;

    private long durationSeconds;
    private long reportedScore;
    private long validatedScore;
    private int level;
    private String result; // WIN | LOSS | COMPLETED | EXITED
    private String validationStatus = "PENDING"; // PENDING | VERIFIED | PRACTICE_UNVERIFIED | REJECTED
    private String status = "CREATED"; // CREATED | LOADING | PLAYING | COMPLETED | ABANDONED | EXPIRED | FAILED
    private long rewardedDiamonds;

    @Indexed(unique = true, sparse = true)
    private String idempotencyKey;

    private Instant createdAt;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getGameCode() { return gameCode; }
    public void setGameCode(String gameCode) { this.gameCode = gameCode; }
    public String getGameVersion() { return gameVersion; }
    public void setGameVersion(String gameVersion) { this.gameVersion = gameVersion; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
    public Instant getLastHeartbeatAt() { return lastHeartbeatAt; }
    public void setLastHeartbeatAt(Instant lastHeartbeatAt) { this.lastHeartbeatAt = lastHeartbeatAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public long getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(long durationSeconds) { this.durationSeconds = durationSeconds; }
    public long getReportedScore() { return reportedScore; }
    public void setReportedScore(long reportedScore) { this.reportedScore = reportedScore; }
    public long getValidatedScore() { return validatedScore; }
    public void setValidatedScore(long validatedScore) { this.validatedScore = validatedScore; }
    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }
    public String getResult() { return result; }
    public void setResult(String result) { this.result = result; }
    public String getValidationStatus() { return validationStatus; }
    public void setValidationStatus(String validationStatus) { this.validationStatus = validationStatus; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public long getRewardedDiamonds() { return rewardedDiamonds; }
    public void setRewardedDiamonds(long rewardedDiamonds) { this.rewardedDiamonds = rewardedDiamonds; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
