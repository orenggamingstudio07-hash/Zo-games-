package com.playverse.threepatti.document;

import com.playverse.threepatti.model.Card;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "three_patti_tables")
public class ThreePattiTable {
    @Id
    private String id;

    @Indexed(unique = true)
    private String tableCode;

    private String name;
    private boolean isPrivate;
    private String ownerUserId;
    private int minPlayers = 2;
    private int maxPlayers = 6;
    private long bootAmount = 10L;
    private long minBalance = 50L;
    private long bettingLimit = 500L;
    private String matchmakingMode = "HUMAN_PLUS_BOTS"; // HUMAN_ONLY, HUMAN_PLUS_BOTS, PRACTICE
    private boolean botsEnabled = true;
    private int targetBotCount = 0;
    private String botDifficulty = "MEDIUM";
    private String status = "WAITING"; // WAITING, PLAYING, ROUND_OVER
    private List<Seat> seats = new ArrayList<>();
    private int dealerIndex = 0;
    private int currentTurnIndex = 0;
    private long currentStake = 10L;
    private long pot = 0L;
    private List<PotSlice> pots = new ArrayList<>();
    private List<Card> deck = new ArrayList<>();
    private SideShowRequest pendingSideShow;
    private int roundNumber = 0;
    private int settledRoundNumber = 0;
    private List<WinnerInfo> lastWinners = new ArrayList<>();
    private Instant turnDeadline;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public static class Seat {
        private int seatIndex;
        private String userId;
        private String username;
        private String avatar;
        private String playerType = "HUMAN"; // HUMAN, BOT
        private String botDifficulty;
        private String botPersonality;
        private String botStatusMessage = "";
        private long balance;
        private List<Card> cards = new ArrayList<>();
        private boolean seen = false;
        private boolean packed = false;
        private boolean allIn = false;
        private boolean connected = true;
        private long totalBetInRound = 0L;
        private String lastAction = "";

        public int getSeatIndex() { return seatIndex; }
        public void setSeatIndex(int seatIndex) { this.seatIndex = seatIndex; }
        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public String getPlayerType() { return playerType; }
        public void setPlayerType(String playerType) { this.playerType = playerType; }
        public String getBotDifficulty() { return botDifficulty; }
        public void setBotDifficulty(String botDifficulty) { this.botDifficulty = botDifficulty; }
        public String getBotPersonality() { return botPersonality; }
        public void setBotPersonality(String botPersonality) { this.botPersonality = botPersonality; }
        public String getBotStatusMessage() { return botStatusMessage; }
        public void setBotStatusMessage(String botStatusMessage) { this.botStatusMessage = botStatusMessage; }
        public long getBalance() { return balance; }
        public void setBalance(long balance) { this.balance = balance; }
        public List<Card> getCards() { return cards; }
        public void setCards(List<Card> cards) { this.cards = cards; }
        public boolean isSeen() { return seen; }
        public void setSeen(boolean seen) { this.seen = seen; }
        public boolean isPacked() { return packed; }
        public void setPacked(boolean packed) { this.packed = packed; }
        public boolean isAllIn() { return allIn; }
        public void setAllIn(boolean allIn) { this.allIn = allIn; }
        public boolean isConnected() { return connected; }
        public void setConnected(boolean connected) { this.connected = connected; }
        public long getTotalBetInRound() { return totalBetInRound; }
        public void setTotalBetInRound(long totalBetInRound) { this.totalBetInRound = totalBetInRound; }
        public String getLastAction() { return lastAction; }
        public void setLastAction(String lastAction) { this.lastAction = lastAction; }
    }

    public static class PotSlice {
        private long amount;
        private List<String> eligibleUserIds = new ArrayList<>();

        public PotSlice() {}
        public PotSlice(long amount, List<String> eligibleUserIds) {
            this.amount = amount;
            this.eligibleUserIds = eligibleUserIds;
        }
        public long getAmount() { return amount; }
        public void setAmount(long amount) { this.amount = amount; }
        public List<String> getEligibleUserIds() { return eligibleUserIds; }
        public void setEligibleUserIds(List<String> eligibleUserIds) { this.eligibleUserIds = eligibleUserIds; }
    }

    public static class SideShowRequest {
        private String fromUserId;
        private String toUserId;
        private String fromUsername;
        private String toUsername;
        private String status = "PENDING";

        public String getFromUserId() { return fromUserId; }
        public void setFromUserId(String fromUserId) { this.fromUserId = fromUserId; }
        public String getToUserId() { return toUserId; }
        public void setToUserId(String toUserId) { this.toUserId = toUserId; }
        public String getFromUsername() { return fromUsername; }
        public void setFromUsername(String fromUsername) { this.fromUsername = fromUsername; }
        public String getToUsername() { return toUsername; }
        public void setToUsername(String toUsername) { this.toUsername = toUsername; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class WinnerInfo {
        private String userId;
        private String username;
        private long amountWon;
        private String handLabel;
        private List<Card> cards = new ArrayList<>();

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public long getAmountWon() { return amountWon; }
        public void setAmountWon(long amountWon) { this.amountWon = amountWon; }
        public String getHandLabel() { return handLabel; }
        public void setHandLabel(String handLabel) { this.handLabel = handLabel; }
        public List<Card> getCards() { return cards; }
        public void setCards(List<Card> cards) { this.cards = cards; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTableCode() { return tableCode; }
    public void setTableCode(String tableCode) { this.tableCode = tableCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isPrivate() { return isPrivate; }
    public void setPrivate(boolean isPrivate) { this.isPrivate = isPrivate; }
    public String getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(String ownerUserId) { this.ownerUserId = ownerUserId; }
    public int getMinPlayers() { return minPlayers; }
    public void setMinPlayers(int minPlayers) { this.minPlayers = minPlayers; }
    public int getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(int maxPlayers) { this.maxPlayers = maxPlayers; }
    public long getBootAmount() { return bootAmount; }
    public void setBootAmount(long bootAmount) { this.bootAmount = bootAmount; }
    public long getMinBalance() { return minBalance; }
    public void setMinBalance(long minBalance) { this.minBalance = minBalance; }
    public long getBettingLimit() { return bettingLimit; }
    public void setBettingLimit(long bettingLimit) { this.bettingLimit = bettingLimit; }
    public String getMatchmakingMode() { return matchmakingMode; }
    public void setMatchmakingMode(String matchmakingMode) { this.matchmakingMode = matchmakingMode; }
    public boolean isBotsEnabled() { return botsEnabled; }
    public void setBotsEnabled(boolean botsEnabled) { this.botsEnabled = botsEnabled; }
    public int getTargetBotCount() { return targetBotCount; }
    public void setTargetBotCount(int targetBotCount) { this.targetBotCount = targetBotCount; }
    public String getBotDifficulty() { return botDifficulty; }
    public void setBotDifficulty(String botDifficulty) { this.botDifficulty = botDifficulty; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<Seat> getSeats() { return seats; }
    public void setSeats(List<Seat> seats) { this.seats = seats; }
    public int getDealerIndex() { return dealerIndex; }
    public void setDealerIndex(int dealerIndex) { this.dealerIndex = dealerIndex; }
    public int getCurrentTurnIndex() { return currentTurnIndex; }
    public void setCurrentTurnIndex(int currentTurnIndex) { this.currentTurnIndex = currentTurnIndex; }
    public long getCurrentStake() { return currentStake; }
    public void setCurrentStake(long currentStake) { this.currentStake = currentStake; }
    public long getPot() { return pot; }
    public void setPot(long pot) { this.pot = pot; }
    public List<PotSlice> getPots() { return pots; }
    public void setPots(List<PotSlice> pots) { this.pots = pots; }
    public List<Card> getDeck() { return deck; }
    public void setDeck(List<Card> deck) { this.deck = deck; }
    public SideShowRequest getPendingSideShow() { return pendingSideShow; }
    public void setPendingSideShow(SideShowRequest pendingSideShow) { this.pendingSideShow = pendingSideShow; }
    public int getRoundNumber() { return roundNumber; }
    public void setRoundNumber(int roundNumber) { this.roundNumber = roundNumber; }
    public int getSettledRoundNumber() { return settledRoundNumber; }
    public void setSettledRoundNumber(int settledRoundNumber) { this.settledRoundNumber = settledRoundNumber; }
    public List<WinnerInfo> getLastWinners() { return lastWinners; }
    public void setLastWinners(List<WinnerInfo> lastWinners) { this.lastWinners = lastWinners; }
    public Instant getTurnDeadline() { return turnDeadline; }
    public void setTurnDeadline(Instant turnDeadline) { this.turnDeadline = turnDeadline; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
