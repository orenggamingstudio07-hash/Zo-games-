package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.HashSet;
import java.util.Set;

@Document(collection = "playerProgress")
public class PlayerProgress {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private int currentWorld = 1;
    private int currentLevel = 1;
    private int highestUnlockedLevel = 1;
    private Set<Integer> completedLevels = new HashSet<>();
    private long totalScore = 0L;
    private int totalApples = 0;
    private long highestScore = 0L;
    private int totalGamesPlayed = 0;
    private int totalWins = 0;
    private int loginStreak = 0;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getCurrentWorld() { return currentWorld; }
    public void setCurrentWorld(int currentWorld) { this.currentWorld = currentWorld; }
    public int getCurrentLevel() { return currentLevel; }
    public void setCurrentLevel(int currentLevel) { this.currentLevel = currentLevel; }
    public int getHighestUnlockedLevel() { return highestUnlockedLevel; }
    public void setHighestUnlockedLevel(int highestUnlockedLevel) { this.highestUnlockedLevel = highestUnlockedLevel; }
    public Set<Integer> getCompletedLevels() { return completedLevels; }
    public void setCompletedLevels(Set<Integer> completedLevels) { this.completedLevels = completedLevels; }
    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }
    public int getTotalApples() { return totalApples; }
    public void setTotalApples(int totalApples) { this.totalApples = totalApples; }
    public long getHighestScore() { return highestScore; }
    public void setHighestScore(long highestScore) { this.highestScore = highestScore; }
    public int getTotalGamesPlayed() { return totalGamesPlayed; }
    public void setTotalGamesPlayed(int totalGamesPlayed) { this.totalGamesPlayed = totalGamesPlayed; }
    public int getTotalWins() { return totalWins; }
    public void setTotalWins(int totalWins) { this.totalWins = totalWins; }
    public int getLoginStreak() { return loginStreak; }
    public void setLoginStreak(int loginStreak) { this.loginStreak = loginStreak; }
}
