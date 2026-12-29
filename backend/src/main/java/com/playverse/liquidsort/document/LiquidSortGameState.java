package com.playverse.liquidsort.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "liquid_sort_games")
public class LiquidSortGameState {

    public record MoveRecord(int fromBottle, int toBottle, String color, int amount) {}

    @Id
    private String id;

    @Indexed
    private String userId;

    private int levelNumber;
    private String status = "IN_PROGRESS"; // IN_PROGRESS, PAUSED, COMPLETED, FAILED
    private List<List<String>> initialBottleState = new ArrayList<>();
    private List<List<String>> currentBottleState = new ArrayList<>();
    private List<List<List<String>>> undoHistory = new ArrayList<>();
    private List<MoveRecord> moves = new ArrayList<>();
    private int totalMoves = 0;
    private Integer moveLimit;
    private int extraBottlesAdded = 0;
    private int starsEarned = 0;
    private long diamondsEarned = 0;
    private Instant startedAt = Instant.now();
    private Instant completedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<List<String>> getInitialBottleState() { return initialBottleState; }
    public void setInitialBottleState(List<List<String>> initialBottleState) { this.initialBottleState = initialBottleState; }
    public List<List<String>> getCurrentBottleState() { return currentBottleState; }
    public void setCurrentBottleState(List<List<String>> currentBottleState) { this.currentBottleState = currentBottleState; }
    public List<List<List<String>>> getUndoHistory() { return undoHistory; }
    public void setUndoHistory(List<List<List<String>>> undoHistory) { this.undoHistory = undoHistory; }
    public List<MoveRecord> getMoves() { return moves; }
    public void setMoves(List<MoveRecord> moves) { this.moves = moves; }
    public int getTotalMoves() { return totalMoves; }
    public void setTotalMoves(int totalMoves) { this.totalMoves = totalMoves; }
    public Integer getMoveLimit() { return moveLimit; }
    public void setMoveLimit(Integer moveLimit) { this.moveLimit = moveLimit; }
    public int getExtraBottlesAdded() { return extraBottlesAdded; }
    public void setExtraBottlesAdded(int extraBottlesAdded) { this.extraBottlesAdded = extraBottlesAdded; }
    public int getStarsEarned() { return starsEarned; }
    public void setStarsEarned(int starsEarned) { this.starsEarned = starsEarned; }
    public long getDiamondsEarned() { return diamondsEarned; }
    public void setDiamondsEarned(long diamondsEarned) { this.diamondsEarned = diamondsEarned; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
