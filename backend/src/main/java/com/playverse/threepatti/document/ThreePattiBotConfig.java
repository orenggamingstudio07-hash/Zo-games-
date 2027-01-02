package com.playverse.threepatti.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "three_patti_bot_config")
public class ThreePattiBotConfig {
    @Id
    private String id = "DEFAULT";

    private boolean botsEnabled = true;
    private String defaultDifficulty = "MEDIUM"; // EASY, MEDIUM, HARD
    private int allowedBotCount = 5;
    private String defaultMatchmakingMode = "HUMAN_PLUS_BOTS"; // HUMAN_ONLY, HUMAN_PLUS_BOTS, PRACTICE
    private int minHumanPlayers = 1;
    private int minDelayMs = 1200;
    private int maxDelayMs = 3500;
    private long botStartingBalance = 2000L;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public boolean isBotsEnabled() { return botsEnabled; }
    public void setBotsEnabled(boolean botsEnabled) { this.botsEnabled = botsEnabled; }
    public String getDefaultDifficulty() { return defaultDifficulty; }
    public void setDefaultDifficulty(String defaultDifficulty) { this.defaultDifficulty = defaultDifficulty; }
    public int getAllowedBotCount() { return allowedBotCount; }
    public void setAllowedBotCount(int allowedBotCount) { this.allowedBotCount = allowedBotCount; }
    public String getDefaultMatchmakingMode() { return defaultMatchmakingMode; }
    public void setDefaultMatchmakingMode(String defaultMatchmakingMode) { this.defaultMatchmakingMode = defaultMatchmakingMode; }
    public int getMinHumanPlayers() { return minHumanPlayers; }
    public void setMinHumanPlayers(int minHumanPlayers) { this.minHumanPlayers = minHumanPlayers; }
    public int getMinDelayMs() { return minDelayMs; }
    public void setMinDelayMs(int minDelayMs) { this.minDelayMs = minDelayMs; }
    public int getMaxDelayMs() { return maxDelayMs; }
    public void setMaxDelayMs(int maxDelayMs) { this.maxDelayMs = maxDelayMs; }
    public long getBotStartingBalance() { return botStartingBalance; }
    public void setBotStartingBalance(long botStartingBalance) { this.botStartingBalance = botStartingBalance; }
}
