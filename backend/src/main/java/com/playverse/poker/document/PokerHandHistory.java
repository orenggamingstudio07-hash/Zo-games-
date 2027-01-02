package com.playverse.poker.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "poker_hand_history")
public class PokerHandHistory {

    @Id
    private String id;
    private String tableId;
    private String tableName;
    private int handNumber;
    private long potTotal;
    private List<String> communityCards = new ArrayList<>();
    private List<PokerTable.WinnerInfo> winners = new ArrayList<>();
    private List<Participant> participants = new ArrayList<>();
    private Instant createdAt = Instant.now();

    public static class Participant {
        private String userId;
        private String username;
        private String playerType = "HUMAN";
        private long contributed;
        private long won;
        private boolean folded;

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPlayerType() { return playerType; }
        public void setPlayerType(String playerType) { this.playerType = playerType; }
        public long getContributed() { return contributed; }
        public void setContributed(long contributed) { this.contributed = contributed; }
        public long getWon() { return won; }
        public void setWon(long won) { this.won = won; }
        public boolean isFolded() { return folded; }
        public void setFolded(boolean folded) { this.folded = folded; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTableId() { return tableId; }
    public void setTableId(String tableId) { this.tableId = tableId; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public int getHandNumber() { return handNumber; }
    public void setHandNumber(int handNumber) { this.handNumber = handNumber; }
    public long getPotTotal() { return potTotal; }
    public void setPotTotal(long potTotal) { this.potTotal = potTotal; }
    public List<String> getCommunityCards() { return communityCards; }
    public void setCommunityCards(List<String> communityCards) { this.communityCards = communityCards; }
    public List<PokerTable.WinnerInfo> getWinners() { return winners; }
    public void setWinners(List<PokerTable.WinnerInfo> winners) { this.winners = winners; }
    public List<Participant> getParticipants() { return participants; }
    public void setParticipants(List<Participant> participants) { this.participants = participants; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
