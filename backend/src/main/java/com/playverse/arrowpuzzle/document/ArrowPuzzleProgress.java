package com.playverse.arrowpuzzle.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Document(collection = "arrow_puzzle_progress")
public class ArrowPuzzleProgress {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private int highestUnlockedLevel = 1;
    private Set<Integer> completedLevelNumbers = new HashSet<>();
    private long totalScore = 0;
    private long totalGamesPlayed = 0;
    private Instant updatedAt;

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getHighestUnlockedLevel() { return highestUnlockedLevel; }
    public void setHighestUnlockedLevel(int highestUnlockedLevel) { this.highestUnlockedLevel = highestUnlockedLevel; }
    public Set<Integer> getCompletedLevelNumbers() { return completedLevelNumbers; }
    public void setCompletedLevelNumbers(Set<Integer> completedLevelNumbers) { this.completedLevelNumbers = completedLevelNumbers; }
    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }
    public long getTotalGamesPlayed() { return totalGamesPlayed; }
    public void setTotalGamesPlayed(long totalGamesPlayed) { this.totalGamesPlayed = totalGamesPlayed; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
