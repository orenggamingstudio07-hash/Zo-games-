package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "gameHistory")
public class GameHistory {
    @Id
    private String id;

    @Indexed
    private String userId;

    private int worldNumber;
    private String levelId;
    private int levelNumber;
    private String status;
    private long score;
    private int successfulThrows;
    private int collectedApples;
    private Instant playedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getWorldNumber() { return worldNumber; }
    public void setWorldNumber(int worldNumber) { this.worldNumber = worldNumber; }
    public String getLevelId() { return levelId; }
    public void setLevelId(String levelId) { this.levelId = levelId; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public int getSuccessfulThrows() { return successfulThrows; }
    public void setSuccessfulThrows(int successfulThrows) { this.successfulThrows = successfulThrows; }
    public int getCollectedApples() { return collectedApples; }
    public void setCollectedApples(int collectedApples) { this.collectedApples = collectedApples; }
    public Instant getPlayedAt() { return playedAt; }
    public void setPlayedAt(Instant playedAt) { this.playedAt = playedAt; }
}
