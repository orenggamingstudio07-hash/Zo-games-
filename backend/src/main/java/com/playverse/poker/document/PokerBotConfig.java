package com.playverse.poker.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "poker_bot_config")
public class PokerBotConfig {

    @Id
    private String id = "default";

    private boolean pokerEnabled = true;
    private boolean botsEnabled = true;
    private String defaultDifficulty = "MEDIUM";
    private long defaultSmallBlind = 10L;
    private long defaultBigBlind = 20L;
    private long defaultMinBuyIn = 200L;
    private long defaultMaxBuyIn = 2000L;
    private int defaultMaxPlayers = 9;
    private int turnTimerSeconds = 30;
    private int minDelayMs = 1200;
    private int maxDelayMs = 3500;
    private long botStartingStack = 2000L;
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public boolean isPokerEnabled() { return pokerEnabled; }
    public void setPokerEnabled(boolean pokerEnabled) { this.pokerEnabled = pokerEnabled; }
    public boolean isBotsEnabled() { return botsEnabled; }
    public void setBotsEnabled(boolean botsEnabled) { this.botsEnabled = botsEnabled; }
    public String getDefaultDifficulty() { return defaultDifficulty; }
    public void setDefaultDifficulty(String defaultDifficulty) { this.defaultDifficulty = defaultDifficulty; }
    public long getDefaultSmallBlind() { return defaultSmallBlind; }
    public void setDefaultSmallBlind(long defaultSmallBlind) { this.defaultSmallBlind = defaultSmallBlind; }
    public long getDefaultBigBlind() { return defaultBigBlind; }
    public void setDefaultBigBlind(long defaultBigBlind) { this.defaultBigBlind = defaultBigBlind; }
    public long getDefaultMinBuyIn() { return defaultMinBuyIn; }
    public void setDefaultMinBuyIn(long defaultMinBuyIn) { this.defaultMinBuyIn = defaultMinBuyIn; }
    public long getDefaultMaxBuyIn() { return defaultMaxBuyIn; }
    public void setDefaultMaxBuyIn(long defaultMaxBuyIn) { this.defaultMaxBuyIn = defaultMaxBuyIn; }
    public int getDefaultMaxPlayers() { return defaultMaxPlayers; }
    public void setDefaultMaxPlayers(int defaultMaxPlayers) { this.defaultMaxPlayers = defaultMaxPlayers; }
    public int getTurnTimerSeconds() { return turnTimerSeconds; }
    public void setTurnTimerSeconds(int turnTimerSeconds) { this.turnTimerSeconds = turnTimerSeconds; }
    public int getMinDelayMs() { return minDelayMs; }
    public void setMinDelayMs(int minDelayMs) { this.minDelayMs = minDelayMs; }
    public int getMaxDelayMs() { return maxDelayMs; }
    public void setMaxDelayMs(int maxDelayMs) { this.maxDelayMs = maxDelayMs; }
    public long getBotStartingStack() { return botStartingStack; }
    public void setBotStartingStack(long botStartingStack) { this.botStartingStack = botStartingStack; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
