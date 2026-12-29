package com.playverse.blockblast.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Document(collection = "block_blast_progress")
public class BlockBlastProgress {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private int currentLevel = 1;
    private int highestUnlockedLevel = 1;
    private Set<Integer> completedLevels = new HashSet<>();
    private long totalScore = 0L;
    private int totalDiamondsCollected = 0;
    private long highestScore = 0L;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getCurrentLevel() { return currentLevel; }
    public void setCurrentLevel(int currentLevel) { this.currentLevel = currentLevel; }
    public int getHighestUnlockedLevel() { return highestUnlockedLevel; }
    public void setHighestUnlockedLevel(int highestUnlockedLevel) { this.highestUnlockedLevel = highestUnlockedLevel; }
    public Set<Integer> getCompletedLevels() { return completedLevels; }
    public void setCompletedLevels(Set<Integer> completedLevels) { this.completedLevels = completedLevels; }
    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }
    public int getTotalDiamondsCollected() { return totalDiamondsCollected; }
    public void setTotalDiamondsCollected(int totalDiamondsCollected) { this.totalDiamondsCollected = totalDiamondsCollected; }
    public long getHighestScore() { return highestScore; }
    public void setHighestScore(long highestScore) { this.highestScore = highestScore; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
