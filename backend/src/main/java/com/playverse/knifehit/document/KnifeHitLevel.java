package com.playverse.knifehit.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "knife_hit_levels")
public class KnifeHitLevel {
    @Id
    private String id;

    private int worldNumber;

    @Indexed(unique = true)
    private int levelNumber;

    private int totalKnives;
    private double rotationSpeed;
    private String rotationDirection;
    private List<Double> initialKnives;
    private List<Double> obstacles;
    private List<Double> applePositions;
    private double targetSize;
    private String difficulty;
    private boolean boss;
    private long rewardDiamonds;
    private boolean active = true;
    private String rotationPattern = "STEADY";
    private String challengeNote;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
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
    public long getRewardDiamonds() { return rewardDiamonds; }
    public void setRewardDiamonds(long rewardDiamonds) { this.rewardDiamonds = rewardDiamonds; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getRotationPattern() { return rotationPattern; }
    public void setRotationPattern(String rotationPattern) { this.rotationPattern = rotationPattern; }
    public String getChallengeNote() { return challengeNote; }
    public void setChallengeNote(String challengeNote) { this.challengeNote = challengeNote; }
}
