package com.playverse.poker.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "poker_tables")
public class PokerTable {

    @Id
    private String id;

    @Indexed(unique = true)
    private String tableCode;

    private String name;
    private boolean isPrivate;
    private String ownerUserId;
    private long smallBlind = 10L;
    private long bigBlind = 20L;
    private long minBuyIn = 200L;
    private long maxBuyIn = 2000L;
    private int maxPlayers = 9;
    private int minPlayers = 2;
    private int turnTimerSeconds = 30;
    private String matchmakingMode = "HUMAN_PLUS_BOTS"; // HUMAN_ONLY, HUMAN_PLUS_BOTS, PRACTICE
    private boolean botsEnabled = true;
    private int targetBotCount = 0;
    private String botDifficulty = "MEDIUM";
    private String status = "WAITING"; // WAITING, PLAYING, ROUND_OVER
    private String street = "PRE_FLOP"; // PRE_FLOP, FLOP, TURN, RIVER, SHOWDOWN
    private int handNumber = 0;
    private int dealerIndex = 0;
    private int smallBlindIndex = 0;
    private int bigBlindIndex = 1;
    private int currentTurnIndex = 0;
    private long currentBet = 0L;
    private long lastFullRaise = 20L;
    private long minRaise = 20L;
    private long pot = 0L;
    private List<PotSlice> pots = new ArrayList<>();
    private List<String> communityCards = new ArrayList<>();
    private List<String> deck = new ArrayList<>();
    private List<Seat> seats = new ArrayList<>();
    private List<String> actionLog = new ArrayList<>();
    private List<WinnerInfo> lastWinners = new ArrayList<>();
    private Instant turnDeadline;
    private int settledHandNumber = 0;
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
        private String statusMessage;
        private long stack;
        private long streetBet;
        private long totalContribution;
        private boolean folded;
        private boolean allIn;
        private boolean sittingOut;
        private boolean actedThisStreet;
        private boolean connected = true;
        private String lastAction;
        private List<String> holeCards = new ArrayList<>();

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
        public String getStatusMessage() { return statusMessage; }
        public void setStatusMessage(String statusMessage) { this.statusMessage = statusMessage; }
        public long getStack() { return stack; }
        public void setStack(long stack) { this.stack = stack; }
        public long getStreetBet() { return streetBet; }
        public void setStreetBet(long streetBet) { this.streetBet = streetBet; }
        public long getTotalContribution() { return totalContribution; }
        public void setTotalContribution(long totalContribution) { this.totalContribution = totalContribution; }
        public boolean isFolded() { return folded; }
        public void setFolded(boolean folded) { this.folded = folded; }
        public boolean isAllIn() { return allIn; }
        public void setAllIn(boolean allIn) { this.allIn = allIn; }
        public boolean isSittingOut() { return sittingOut; }
        public void setSittingOut(boolean sittingOut) { this.sittingOut = sittingOut; }
        public boolean isActedThisStreet() { return actedThisStreet; }
        public void setActedThisStreet(boolean actedThisStreet) { this.actedThisStreet = actedThisStreet; }
        public boolean isConnected() { return connected; }
        public void setConnected(boolean connected) { this.connected = connected; }
        public String getLastAction() { return lastAction; }
        public void setLastAction(String lastAction) { this.lastAction = lastAction; }
        public List<String> getHoleCards() { return holeCards; }
        public void setHoleCards(List<String> holeCards) { this.holeCards = holeCards; }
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

    public static class WinnerInfo {
        private String userId;
        private String username;
        private long amountWon;
        private String handLabel;
        private List<String> bestFiveCards = new ArrayList<>();
        private List<String> holeCards = new ArrayList<>();

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public long getAmountWon() { return amountWon; }
        public void setAmountWon(long amountWon) { this.amountWon = amountWon; }
        public String getHandLabel() { return handLabel; }
        public void setHandLabel(String handLabel) { this.handLabel = handLabel; }
        public List<String> getBestFiveCards() { return bestFiveCards; }
        public void setBestFiveCards(List<String> bestFiveCards) { this.bestFiveCards = bestFiveCards; }
        public List<String> getHoleCards() { return holeCards; }
        public void setHoleCards(List<String> holeCards) { this.holeCards = holeCards; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTableCode() { return tableCode; }
    public void setTableCode(String tableCode) { this.tableCode = tableCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isPrivate() { return isPrivate; }
    public void setPrivate(boolean aPrivate) { isPrivate = aPrivate; }
    public String getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(String ownerUserId) { this.ownerUserId = ownerUserId; }
    public long getSmallBlind() { return smallBlind; }
    public void setSmallBlind(long smallBlind) { this.smallBlind = smallBlind; }
    public long getBigBlind() { return bigBlind; }
    public void setBigBlind(long bigBlind) { this.bigBlind = bigBlind; }
    public long getMinBuyIn() { return minBuyIn; }
    public void setMinBuyIn(long minBuyIn) { this.minBuyIn = minBuyIn; }
    public long getMaxBuyIn() { return maxBuyIn; }
    public void setMaxBuyIn(long maxBuyIn) { this.maxBuyIn = maxBuyIn; }
    public int getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(int maxPlayers) { this.maxPlayers = maxPlayers; }
    public int getMinPlayers() { return minPlayers; }
    public void setMinPlayers(int minPlayers) { this.minPlayers = minPlayers; }
    public int getTurnTimerSeconds() { return turnTimerSeconds; }
    public void setTurnTimerSeconds(int turnTimerSeconds) { this.turnTimerSeconds = turnTimerSeconds; }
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
    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }
    public int getHandNumber() { return handNumber; }
    public void setHandNumber(int handNumber) { this.handNumber = handNumber; }
    public int getDealerIndex() { return dealerIndex; }
    public void setDealerIndex(int dealerIndex) { this.dealerIndex = dealerIndex; }
    public int getSmallBlindIndex() { return smallBlindIndex; }
    public void setSmallBlindIndex(int smallBlindIndex) { this.smallBlindIndex = smallBlindIndex; }
    public int getBigBlindIndex() { return bigBlindIndex; }
    public void setBigBlindIndex(int bigBlindIndex) { this.bigBlindIndex = bigBlindIndex; }
    public int getCurrentTurnIndex() { return currentTurnIndex; }
    public void setCurrentTurnIndex(int currentTurnIndex) { this.currentTurnIndex = currentTurnIndex; }
    public long getCurrentBet() { return currentBet; }
    public void setCurrentBet(long currentBet) { this.currentBet = currentBet; }
    public long getLastFullRaise() { return lastFullRaise; }
    public void setLastFullRaise(long lastFullRaise) { this.lastFullRaise = lastFullRaise; }
    public long getMinRaise() { return minRaise; }
    public void setMinRaise(long minRaise) { this.minRaise = minRaise; }
    public long getPot() { return pot; }
    public void setPot(long pot) { this.pot = pot; }
    public List<PotSlice> getPots() { return pots; }
    public void setPots(List<PotSlice> pots) { this.pots = pots; }
    public List<String> getCommunityCards() { return communityCards; }
    public void setCommunityCards(List<String> communityCards) { this.communityCards = communityCards; }
    public List<String> getDeck() { return deck; }
    public void setDeck(List<String> deck) { this.deck = deck; }
    public List<Seat> getSeats() { return seats; }
    public void setSeats(List<Seat> seats) { this.seats = seats; }
    public List<String> getActionLog() { return actionLog; }
    public void setActionLog(List<String> actionLog) { this.actionLog = actionLog; }
    public List<WinnerInfo> getLastWinners() { return lastWinners; }
    public void setLastWinners(List<WinnerInfo> lastWinners) { this.lastWinners = lastWinners; }
    public Instant getTurnDeadline() { return turnDeadline; }
    public void setTurnDeadline(Instant turnDeadline) { this.turnDeadline = turnDeadline; }
    public int getSettledHandNumber() { return settledHandNumber; }
    public void setSettledHandNumber(int settledHandNumber) { this.settledHandNumber = settledHandNumber; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
