package com.playverse.blockblast.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "block_blast_sessions")
public class BlockBlastSession {
    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed
    private String levelId;

    private int levelNumber;
    private List<List<BlockBlastLevel.CellData>> boardState;
    private List<BlockPiece> availablePieces;
    private long score = 0L;
    private int diamondsCollected = 0;
    private int diamondTarget = 6;
    private int movesUsed = 0;
    private int clearedRows = 0;
    private int clearedColumns = 0;
    private int comboCount = 0;
    private int totalBlocksPlaced = 0;
    private long diamondsEarned = 0L;
    private String status = "IN_PROGRESS"; // IN_PROGRESS, COMPLETED, GAME_OVER
    private List<UndoSnapshot> undoHistory = new ArrayList<>();
    private Instant startedAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public static class BlockPiece {
        private String id;
        private String shapeName;
        private List<int[]> cells;
        private String color;
        private List<Integer> diamondIndices;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getShapeName() { return shapeName; }
        public void setShapeName(String shapeName) { this.shapeName = shapeName; }
        public List<int[]> getCells() { return cells; }
        public void setCells(List<int[]> cells) { this.cells = cells; }
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
        public List<Integer> getDiamondIndices() { return diamondIndices; }
        public void setDiamondIndices(List<Integer> diamondIndices) { this.diamondIndices = diamondIndices; }
    }

    public static class UndoSnapshot {
        private List<List<BlockBlastLevel.CellData>> boardState;
        private List<BlockPiece> availablePieces;
        private long score;
        private int diamondsCollected;
        private int clearedRows;
        private int clearedColumns;
        private int comboCount;

        public List<List<BlockBlastLevel.CellData>> getBoardState() { return boardState; }
        public void setBoardState(List<List<BlockBlastLevel.CellData>> boardState) { this.boardState = boardState; }
        public List<BlockPiece> getAvailablePieces() { return availablePieces; }
        public void setAvailablePieces(List<BlockPiece> availablePieces) { this.availablePieces = availablePieces; }
        public long getScore() { return score; }
        public void setScore(long score) { this.score = score; }
        public int getDiamondsCollected() { return diamondsCollected; }
        public void setDiamondsCollected(int diamondsCollected) { this.diamondsCollected = diamondsCollected; }
        public int getClearedRows() { return clearedRows; }
        public void setClearedRows(int clearedRows) { this.clearedRows = clearedRows; }
        public int getClearedColumns() { return clearedColumns; }
        public void setClearedColumns(int clearedColumns) { this.clearedColumns = clearedColumns; }
        public int getComboCount() { return comboCount; }
        public void setComboCount(int comboCount) { this.comboCount = comboCount; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getLevelId() { return levelId; }
    public void setLevelId(String levelId) { this.levelId = levelId; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public List<List<BlockBlastLevel.CellData>> getBoardState() { return boardState; }
    public void setBoardState(List<List<BlockBlastLevel.CellData>> boardState) { this.boardState = boardState; }
    public List<BlockPiece> getAvailablePieces() { return availablePieces; }
    public void setAvailablePieces(List<BlockPiece> availablePieces) { this.availablePieces = availablePieces; }
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public int getDiamondsCollected() { return diamondsCollected; }
    public void setDiamondsCollected(int diamondsCollected) { this.diamondsCollected = diamondsCollected; }
    public int getDiamondTarget() { return diamondTarget; }
    public void setDiamondTarget(int diamondTarget) { this.diamondTarget = diamondTarget; }
    public int getMovesUsed() { return movesUsed; }
    public void setMovesUsed(int movesUsed) { this.movesUsed = movesUsed; }
    public int getClearedRows() { return clearedRows; }
    public void setClearedRows(int clearedRows) { this.clearedRows = clearedRows; }
    public int getClearedColumns() { return clearedColumns; }
    public void setClearedColumns(int clearedColumns) { this.clearedColumns = clearedColumns; }
    public int getComboCount() { return comboCount; }
    public void setComboCount(int comboCount) { this.comboCount = comboCount; }
    public int getTotalBlocksPlaced() { return totalBlocksPlaced; }
    public void setTotalBlocksPlaced(int totalBlocksPlaced) { this.totalBlocksPlaced = totalBlocksPlaced; }
    public long getDiamondsEarned() { return diamondsEarned; }
    public void setDiamondsEarned(long diamondsEarned) { this.diamondsEarned = diamondsEarned; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<UndoSnapshot> getUndoHistory() { return undoHistory; }
    public void setUndoHistory(List<UndoSnapshot> undoHistory) { this.undoHistory = undoHistory; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
