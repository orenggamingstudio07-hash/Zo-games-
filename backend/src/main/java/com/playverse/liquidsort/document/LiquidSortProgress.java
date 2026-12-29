package com.playverse.liquidsort.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Document(collection = "liquid_sort_progress")
public class LiquidSortProgress {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private int highestUnlockedLevel = 1;
    private int currentLevel = 1;
    private Set<Integer> completedLevels = new HashSet<>();
    private Map<Integer, Integer> levelStars = new HashMap<>();
    private Map<Integer, Long> bestTimeSeconds = new HashMap<>();
    private int totalStars = 0;
    private int totalWins = 0;
    private int totalGamesPlayed = 0;
    private long totalDiamondsEarned = 0;
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getHighestUnlockedLevel() { return highestUnlockedLevel; }
    public void setHighestUnlockedLevel(int highestUnlockedLevel) { this.highestUnlockedLevel = highestUnlockedLevel; }
    public int getCurrentLevel() { return currentLevel; }
    public void setCurrentLevel(int currentLevel) { this.currentLevel = currentLevel; }
    public Set<Integer> getCompletedLevels() { return completedLevels; }
    public void setCompletedLevels(Set<Integer> completedLevels) { this.completedLevels = completedLevels; }
    public Map<Integer, Integer> getLevelStars() { return levelStars; }
    public void setLevelStars(Map<Integer, Integer> levelStars) { this.levelStars = levelStars; }
    public Map<Integer, Long> getBestTimeSeconds() { return bestTimeSeconds; }
    public void setBestTimeSeconds(Map<Integer, Long> bestTimeSeconds) { this.bestTimeSeconds = bestTimeSeconds; }
    public int getTotalStars() { return totalStars; }
    public void setTotalStars(int totalStars) { this.totalStars = totalStars; }
    public int getTotalWins() { return totalWins; }
    public void setTotalWins(int totalWins) { this.totalWins = totalWins; }
    public int getTotalGamesPlayed() { return totalGamesPlayed; }
    public void setTotalGamesPlayed(int totalGamesPlayed) { this.totalGamesPlayed = totalGamesPlayed; }
    public long getTotalDiamondsEarned() { return totalDiamondsEarned; }
    public void setTotalDiamondsEarned(long totalDiamondsEarned) { this.totalDiamondsEarned = totalDiamondsEarned; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
