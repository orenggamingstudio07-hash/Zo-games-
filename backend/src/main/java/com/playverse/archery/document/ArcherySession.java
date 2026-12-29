package com.playverse.archery.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "archery_sessions")
public class ArcherySession {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String levelId;

    private int levelNumber;
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, FAILED
    private long score = 0L;
    private int arrowsTotal;
    private int arrowsUsed = 0;
    private int hits = 0;
    private int bullseyes = 0;
    private int stars = 0;
    private long coinsEarned = 0L;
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
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public int getArrowsTotal() { return arrowsTotal; }
    public void setArrowsTotal(int arrowsTotal) { this.arrowsTotal = arrowsTotal; }
    public int getArrowsUsed() { return arrowsUsed; }
    public void setArrowsUsed(int arrowsUsed) { this.arrowsUsed = arrowsUsed; }
    public int getHits() { return hits; }
    public void setHits(int hits) { this.hits = hits; }
    public int getBullseyes() { return bullseyes; }
    public void setBullseyes(int bullseyes) { this.bullseyes = bullseyes; }
    public int getStars() { return stars; }
    public void setStars(int stars) { this.stars = stars; }
    public long getCoinsEarned() { return coinsEarned; }
    public void setCoinsEarned(long coinsEarned) { this.coinsEarned = coinsEarned; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
