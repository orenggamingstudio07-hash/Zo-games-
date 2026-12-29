package com.playverse.arrowpuzzle.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "arrow_puzzle_levels")
public class ArrowPuzzleLevel {
    @Id
    private String id;

    @Indexed(unique = true)
    private int levelNumber;

    private String difficulty; // EASY, MEDIUM, HARD, EXPERT, ADVANCED
    private int gridWidth;
    private int gridHeight;
    private int arrowCount;
    private List<ArrowItem> puzzleConfiguration;
    private int initialLives = 3;
    private int maxMoves;
    private boolean active = true;
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public int getGridWidth() { return gridWidth; }
    public void setGridWidth(int gridWidth) { this.gridWidth = gridWidth; }
    public int getGridHeight() { return gridHeight; }
    public void setGridHeight(int gridHeight) { this.gridHeight = gridHeight; }
    public int getArrowCount() { return arrowCount; }
    public void setArrowCount(int arrowCount) { this.arrowCount = arrowCount; }
    public List<ArrowItem> getPuzzleConfiguration() { return puzzleConfiguration; }
    public void setPuzzleConfiguration(List<ArrowItem> puzzleConfiguration) { this.puzzleConfiguration = puzzleConfiguration; }
    public int getInitialLives() { return initialLives; }
    public void setInitialLives(int initialLives) { this.initialLives = initialLives; }
    public int getMaxMoves() { return maxMoves; }
    public void setMaxMoves(int maxMoves) { this.maxMoves = maxMoves; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
