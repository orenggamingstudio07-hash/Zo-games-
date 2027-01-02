package com.playverse.threepatti.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "three_patti_history")
public class ThreePattiHistory {
    @Id
    private String id;

    @Indexed
    private String tableId;

    private String tableName;
    private int roundNumber;
    private long potTotal;
    private int playerCount;
    private List<ThreePattiTable.WinnerInfo> winners;
    private Instant endedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTableId() { return tableId; }
    public void setTableId(String tableId) { this.tableId = tableId; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public int getRoundNumber() { return roundNumber; }
    public void setRoundNumber(int roundNumber) { this.roundNumber = roundNumber; }
    public long getPotTotal() { return potTotal; }
    public void setPotTotal(long potTotal) { this.potTotal = potTotal; }
    public int getPlayerCount() { return playerCount; }
    public void setPlayerCount(int playerCount) { this.playerCount = playerCount; }
    public List<ThreePattiTable.WinnerInfo> getWinners() { return winners; }
    public void setWinners(List<ThreePattiTable.WinnerInfo> winners) { this.winners = winners; }
    public Instant getEndedAt() { return endedAt; }
    public void setEndedAt(Instant endedAt) { this.endedAt = endedAt; }
}
