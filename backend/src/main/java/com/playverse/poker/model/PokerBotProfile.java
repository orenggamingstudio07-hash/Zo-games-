package com.playverse.poker.model;

import java.util.List;

public class PokerBotProfile {

    public enum Difficulty {
        EASY, MEDIUM, HARD
    }

    public enum Personality {
        BALANCED, AGGRESSIVE, CONSERVATIVE, RISK_TAKER, BEGINNER
    }

    private final String botId;
    private final String displayName;
    private final String avatar;
    private final Difficulty difficulty;
    private final Personality personality;

    public PokerBotProfile(String botId, String displayName, String avatar, Difficulty difficulty, Personality personality) {
        this.botId = botId;
        this.displayName = displayName;
        this.avatar = avatar;
        this.difficulty = difficulty;
        this.personality = personality;
    }

    public String getBotId() { return botId; }
    public String getDisplayName() { return displayName; }
    public String getAvatar() { return avatar; }
    public Difficulty getDifficulty() { return difficulty; }
    public Personality getPersonality() { return personality; }

    public static List<PokerBotProfile> defaultRoster(Difficulty overrideDifficulty) {
        Difficulty d = overrideDifficulty != null ? overrideDifficulty : Difficulty.MEDIUM;
        return List.of(
            new PokerBotProfile("pbot-1", "Aarav", "A", d, Personality.BALANCED),
            new PokerBotProfile("pbot-2", "Priya", "P", d, Personality.AGGRESSIVE),
            new PokerBotProfile("pbot-3", "Rohan", "R", d, Personality.CONSERVATIVE),
            new PokerBotProfile("pbot-4", "Sneha", "S", d, Personality.RISK_TAKER),
            new PokerBotProfile("pbot-5", "Kabir", "K", d, Personality.BEGINNER),
            new PokerBotProfile("pbot-6", "Ananya", "A", d, Personality.BALANCED),
            new PokerBotProfile("pbot-7", "Vikram", "V", d, Personality.AGGRESSIVE),
            new PokerBotProfile("pbot-8", "Meera", "M", d, Personality.CONSERVATIVE)
        );
    }
}
