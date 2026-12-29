package com.playverse.blockblast.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "block_blast_levels")
public class BlockBlastLevel {
    @Id
    private String id;

    @Indexed(unique = true)
    private int levelNumber;

    private String difficulty;
    private int boardSize = 8;
    private List<List<CellData>> initialBoard;
    private int diamondTarget;
    private List<String> availableShapes;
    private long rewardDiamonds;
    private boolean active = true;

    public static class CellData {
        private boolean occupied;
        private String color;
        private boolean diamond;

        public CellData() {}
        public CellData(boolean occupied, String color, boolean diamond) {
            this.occupied = occupied;
            this.color = color;
            this.diamond = diamond;
        }
        public boolean isOccupied() { return occupied; }
        public void setOccupied(boolean occupied) { this.occupied = occupied; }
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
        public boolean isDiamond() { return diamond; }
        public void setDiamond(boolean diamond) { this.diamond = diamond; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public int getBoardSize() { return boardSize; }
    public void setBoardSize(int boardSize) { this.boardSize = boardSize; }
    public List<List<CellData>> getInitialBoard() { return initialBoard; }
    public void setInitialBoard(List<List<CellData>> initialBoard) { this.initialBoard = initialBoard; }
    public int getDiamondTarget() { return diamondTarget; }
    public void setDiamondTarget(int diamondTarget) { this.diamondTarget = diamondTarget; }
    public List<String> getAvailableShapes() { return availableShapes; }
    public void setAvailableShapes(List<String> availableShapes) { this.availableShapes = availableShapes; }
    public long getRewardDiamonds() { return rewardDiamonds; }
    public void setRewardDiamonds(long rewardDiamonds) { this.rewardDiamonds = rewardDiamonds; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
