package com.playverse.arrowpuzzle.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "arrow_puzzle_games")
public class ArrowPuzzleGameState {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String levelId;

    private int levelNumber;
    private int gridWidth;
    private int gridHeight;
    private List<ArrowItem> arrows;
    private String status = "IN_PROGRESS"; // IN_PROGRESS, PAUSED, COMPLETED, FAILED
    private int remainingLives = 3;
    private int remainingArrows;
    private int movesUsed = 0;
    private int maxMoves;
    private long score = 0;
    private int stars = 0;
    private long diamondsEarned = 0;
    private Instant startedAt;
    private Instant completedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getLevelId() { return levelId; }
    public void setLevelId(String levelId) { this.levelId = levelId; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public int getGridWidth() { return gridWidth; }
    public void setGridWidth(int gridWidth) { this.gridWidth = gridWidth; }
    public int getGridHeight() { return gridHeight; }
    public void setGridHeight(int gridHeight) { this.gridHeight = gridHeight; }
    public List<ArrowItem> getArrows() { return arrows; }
    public void setArrows(List<ArrowItem> arrows) { this.arrows = arrows; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getRemainingLives() { return remainingLives; }
    public void setRemainingLives(int remainingLives) { this.remainingLives = remainingLives; }
    public int getRemainingArrows() { return remainingArrows; }
    public void setRemainingArrows(int remainingArrows) { this.remainingArrows = remainingArrows; }
    public int getMovesUsed() { return movesUsed; }
    public void setMovesUsed(int movesUsed) { this.movesUsed = movesUsed; }
    public int getMaxMoves() { return maxMoves; }
    public void setMaxMoves(int maxMoves) { this.maxMoves = maxMoves; }
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public int getStars() { return stars; }
    public void setStars(int stars) { this.stars = stars; }
    public long getDiamondsEarned() { return diamondsEarned; }
    public void setDiamondsEarned(long diamondsEarned) { this.diamondsEarned = diamondsEarned; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
