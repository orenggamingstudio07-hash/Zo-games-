package com.playverse.knifehit.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "knife_hit_sessions")
public class KnifeHitSession {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String levelId;

    private int levelNumber;
    private int worldNumber;
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, FAILED
    private int remainingKnives;
    private int successfulThrows = 0;
    private int failedThrows = 0;
    private long score = 0L;
    private int collectedApples = 0;
    private long diamondsEarned = 0L;
    private Instant startedAt = Instant.now();
    private Instant completedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getLevelId() { return levelId; }
    public void setLevelId(String levelId) { this.levelId = levelId; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public int getWorldNumber() { return worldNumber; }
    public void setWorldNumber(int worldNumber) { this.worldNumber = worldNumber; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getRemainingKnives() { return remainingKnives; }
    public void setRemainingKnives(int remainingKnives) { this.remainingKnives = remainingKnives; }
    public int getSuccessfulThrows() { return successfulThrows; }
    public void setSuccessfulThrows(int successfulThrows) { this.successfulThrows = successfulThrows; }
    public int getFailedThrows() { return failedThrows; }
    public void setFailedThrows(int failedThrows) { this.failedThrows = failedThrows; }
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public int getCollectedApples() { return collectedApples; }
    public void setCollectedApples(int collectedApples) { this.collectedApples = collectedApples; }
    public long getDiamondsEarned() { return diamondsEarned; }
    public void setDiamondsEarned(long diamondsEarned) { this.diamondsEarned = diamondsEarned; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
