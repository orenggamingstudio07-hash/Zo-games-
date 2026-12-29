package com.playverse.archery.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Document(collection = "archery_progress")
public class ArcheryProgress {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String currentWorldId = "WORLD_1";
    private int highestUnlockedLevel = 1;
    private Set<Integer> completedLevels = new HashSet<>();
    private Map<Integer, LevelStat> levelStats = new HashMap<>();
    private long totalScore = 0L;
    private long totalCoinsEarned = 0L;
    private Instant updatedAt;

    public static class LevelStat {
        private long bestScore;
        private int stars;
        private int attempts;

        public long getBestScore() { return bestScore; }
        public void setBestScore(long bestScore) { this.bestScore = bestScore; }
        public int getStars() { return stars; }
        public void setStars(int stars) { this.stars = stars; }
        public int getAttempts() { return attempts; }
        public void setAttempts(int attempts) { this.attempts = attempts; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getCurrentWorldId() { return currentWorldId; }
    public void setCurrentWorldId(String currentWorldId) { this.currentWorldId = currentWorldId; }
    public int getHighestUnlockedLevel() { return highestUnlockedLevel; }
    public void setHighestUnlockedLevel(int highestUnlockedLevel) { this.highestUnlockedLevel = highestUnlockedLevel; }
    public Set<Integer> getCompletedLevels() { return completedLevels; }
    public void setCompletedLevels(Set<Integer> completedLevels) { this.completedLevels = completedLevels; }
    public Map<Integer, LevelStat> getLevelStats() { return levelStats; }
    public void setLevelStats(Map<Integer, LevelStat> levelStats) { this.levelStats = levelStats; }
    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }
    public long getTotalCoinsEarned() { return totalCoinsEarned; }
    public void setTotalCoinsEarned(long totalCoinsEarned) { this.totalCoinsEarned = totalCoinsEarned; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
