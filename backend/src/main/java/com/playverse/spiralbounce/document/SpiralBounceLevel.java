package com.playverse.spiralbounce.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "spiral_bounce_levels")
public class SpiralBounceLevel {
    @Id
    private String id;

    @Indexed(unique = true)
    private int levelNumber;

    private String difficulty;
    private double towerHeight;
    private int platformCount;
    private List<PlatformConfig> platformConfigurations;
    private double ballSpeed;
    private double rotationSpeed;
    private long rewardDiamonds;
    private boolean active = true;

    public static class PlatformConfig {
        private int floorIndex;
        private double yPosition;
        private double gapStartAngle;
        private double gapAngleSize;
        private List<DangerSegment> dangerZones;
        private String colorPalette;

        public int getFloorIndex() { return floorIndex; }
        public void setFloorIndex(int floorIndex) { this.floorIndex = floorIndex; }
        public double getYPosition() { return yPosition; }
        public void setYPosition(double yPosition) { this.yPosition = yPosition; }
        public double getGapStartAngle() { return gapStartAngle; }
        public void setGapStartAngle(double gapStartAngle) { this.gapStartAngle = gapStartAngle; }
        public double getGapAngleSize() { return gapAngleSize; }
        public void setGapAngleSize(double gapAngleSize) { this.gapAngleSize = gapAngleSize; }
        public List<DangerSegment> getDangerZones() { return dangerZones; }
        public void setDangerZones(List<DangerSegment> dangerZones) { this.dangerZones = dangerZones; }
        public String getColorPalette() { return colorPalette; }
        public void setColorPalette(String colorPalette) { this.colorPalette = colorPalette; }
    }

    public static class DangerSegment {
        private double startAngle;
        private double angleSize;

        public DangerSegment() {}
        public DangerSegment(double startAngle, double angleSize) {
            this.startAngle = startAngle;
            this.angleSize = angleSize;
        }
        public double getStartAngle() { return startAngle; }
        public void setStartAngle(double startAngle) { this.startAngle = startAngle; }
        public double getAngleSize() { return angleSize; }
        public void setAngleSize(double angleSize) { this.angleSize = angleSize; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public double getTowerHeight() { return towerHeight; }
    public void setTowerHeight(double towerHeight) { this.towerHeight = towerHeight; }
    public int getPlatformCount() { return platformCount; }
    public void setPlatformCount(int platformCount) { this.platformCount = platformCount; }
    public List<PlatformConfig> getPlatformConfigurations() { return platformConfigurations; }
    public void setPlatformConfigurations(List<PlatformConfig> platformConfigurations) { this.platformConfigurations = platformConfigurations; }
    public double getBallSpeed() { return ballSpeed; }
    public void setBallSpeed(double ballSpeed) { this.ballSpeed = ballSpeed; }
    public double getRotationSpeed() { return rotationSpeed; }
    public void setRotationSpeed(double rotationSpeed) { this.rotationSpeed = rotationSpeed; }
    public long getRewardDiamonds() { return rewardDiamonds; }
    public void setRewardDiamonds(long rewardDiamonds) { this.rewardDiamonds = rewardDiamonds; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
