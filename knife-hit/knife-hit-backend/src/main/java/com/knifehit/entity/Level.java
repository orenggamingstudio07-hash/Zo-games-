package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "levels")
public class Level {
    @Id
    private String id;

    private String worldId;
    private int worldNumber;

    @Indexed(unique = true)
    private int levelNumber;

    private int totalKnives;
    private double rotationSpeed;
    private String rotationDirection; // CLOCKWISE, ANTICLOCKWISE, ALTERNATING
    private List<Double> initialKnives; // pre-attached knife angles (radians)
    private List<Double> obstacles;     // spike/danger angles (radians)
    private List<Double> applePositions;// apple angles (radians)
    private double targetSize;          // radius in px (base ~95)
    private String difficulty;          // Easy, Medium, Hard, Expert, Boss
    private boolean boss;
    private long rewardCoins;
    private boolean active = true;
    private String rotationPattern = "STEADY"; // STEADY, PULSE, STOP_AND_GO, ALTERNATING, WHIP_REVERSE, CHAOS
    private String challengeNote;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getWorldId() { return worldId; }
    public void setWorldId(String worldId) { this.worldId = worldId; }
    public int getWorldNumber() { return worldNumber; }
    public void setWorldNumber(int worldNumber) { this.worldNumber = worldNumber; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public int getTotalKnives() { return totalKnives; }
    public void setTotalKnives(int totalKnives) { this.totalKnives = totalKnives; }
    public double getRotationSpeed() { return rotationSpeed; }
    public void setRotationSpeed(double rotationSpeed) { this.rotationSpeed = rotationSpeed; }
    public String getRotationDirection() { return rotationDirection; }
    public void setRotationDirection(String rotationDirection) { this.rotationDirection = rotationDirection; }
    public List<Double> getInitialKnives() { return initialKnives; }
    public void setInitialKnives(List<Double> initialKnives) { this.initialKnives = initialKnives; }
    public List<Double> getObstacles() { return obstacles; }
    public void setObstacles(List<Double> obstacles) { this.obstacles = obstacles; }
    public List<Double> getApplePositions() { return applePositions; }
    public void setApplePositions(List<Double> applePositions) { this.applePositions = applePositions; }
    public double getTargetSize() { return targetSize; }
    public void setTargetSize(double targetSize) { this.targetSize = targetSize; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public boolean isBoss() { return boss; }
    public void setBoss(boolean boss) { this.boss = boss; }
    public long getRewardCoins() { return rewardCoins; }
    public void setRewardCoins(long rewardCoins) { this.rewardCoins = rewardCoins; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getRotationPattern() { return rotationPattern; }
    public void setRotationPattern(String rotationPattern) { this.rotationPattern = rotationPattern; }
    public String getChallengeNote() { return challengeNote; }
    public void setChallengeNote(String challengeNote) { this.challengeNote = challengeNote; }
}
