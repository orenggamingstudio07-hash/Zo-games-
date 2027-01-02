package com.playverse.threepatti.model;

import java.util.List;

public class ThreePattiBotProfile {

    public enum Difficulty {
        EASY, MEDIUM, HARD
    }

    public enum Personality {
        SMART, AGGRESSIVE, CONSERVATIVE, RISK_TAKER, BEGINNER
    }

    private final String botId;
    private final String displayName;
    private final String avatar;
    private final Difficulty difficulty;
    private final Personality personality;

    public ThreePattiBotProfile(String botId, String displayName, String avatar, Difficulty difficulty, Personality personality) {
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

    public static List<ThreePattiBotProfile> defaultRoster(Difficulty overrideDifficulty) {
        Difficulty d = overrideDifficulty != null ? overrideDifficulty : Difficulty.MEDIUM;
        return List.of(
            new ThreePattiBotProfile("bot-1", "Aarav", "A", d, Personality.SMART),
            new ThreePattiBotProfile("bot-2", "Priya", "P", d, Personality.AGGRESSIVE),
            new ThreePattiBotProfile("bot-3", "Rohan", "R", d, Personality.CONSERVATIVE),
            new ThreePattiBotProfile("bot-4", "Sneha", "S", d, Personality.RISK_TAKER),
            new ThreePattiBotProfile("bot-5", "Kabir", "K", d, Personality.BEGINNER),
            new ThreePattiBotProfile("bot-6", "Ananya", "A", d, Personality.SMART)
        );
    }
}
