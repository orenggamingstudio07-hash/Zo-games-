package com.playverse.spiralbounce.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "spiral_bounce_sessions")
public class SpiralBounceSession {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String levelId;

    private int levelNumber;
    private String status = "IN_PROGRESS";
    private long currentScore = 0L;
    private int floorsCompleted = 0;
    private int highestCombo = 0;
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
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public long getCurrentScore() { return currentScore; }
    public void setCurrentScore(long currentScore) { this.currentScore = currentScore; }
    public int getFloorsCompleted() { return floorsCompleted; }
    public void setFloorsCompleted(int floorsCompleted) { this.floorsCompleted = floorsCompleted; }
    public int getHighestCombo() { return highestCombo; }
    public void setHighestCombo(int highestCombo) { this.highestCombo = highestCombo; }
    public long getDiamondsEarned() { return diamondsEarned; }
    public void setDiamondsEarned(long diamondsEarned) { this.diamondsEarned = diamondsEarned; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
