package com.playverse.archery.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "archery_levels")
public class ArcheryLevel {
    @Id
    private String id;

    private String worldId = "WORLD_1";
    private String worldName = "Green Forest";

    @Indexed(unique = true)
    private int levelNumber;

    private String name;
    private String difficulty;
    private int arrowCount;
    private String objectiveType;
    private int objectiveValue;
    private String objectiveText;
    private double windMin;
    private double windMax;
    private boolean windDynamic;
    private long rewardCoins;
    private boolean boss;
    private boolean active = true;
    private List<TargetConfig> targets = new ArrayList<>();
    private List<BossPhaseConfig> bossPhases = new ArrayList<>();

    public static class TargetConfig {
        private String id;
        private double x; // normalized 0..1 of arena width
        private double y; // normalized 0..1 of arena height
        private double radius; // px in 960x540 logical space
        private String type; // STATIONARY, MOVING, BREAKABLE
        private String moveAxis = "NONE"; // NONE, X, Y
        private double moveRange;
        private double moveSpeed;
        private int hp = 1;

        public TargetConfig() {}

        public TargetConfig(String id, double x, double y, double radius, String type, String moveAxis, double moveRange, double moveSpeed, int hp) {
            this.id = id;
            this.x = x;
            this.y = y;
            this.radius = radius;
            this.type = type;
            this.moveAxis = moveAxis;
            this.moveRange = moveRange;
            this.moveSpeed = moveSpeed;
            this.hp = hp;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public double getX() { return x; }
        public void setX(double x) { this.x = x; }
        public double getY() { return y; }
        public void setY(double y) { this.y = y; }
        public double getRadius() { return radius; }
        public void setRadius(double radius) { this.radius = radius; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getMoveAxis() { return moveAxis; }
        public void setMoveAxis(String moveAxis) { this.moveAxis = moveAxis; }
        public double getMoveRange() { return moveRange; }
        public void setMoveRange(double moveRange) { this.moveRange = moveRange; }
        public double getMoveSpeed() { return moveSpeed; }
        public void setMoveSpeed(double moveSpeed) { this.moveSpeed = moveSpeed; }
        public int getHp() { return hp; }
        public void setHp(int hp) { this.hp = hp; }
    }

    public static class BossPhaseConfig {
        private int phase;
        private int requiredHits;
        private double radius;
        private double moveSpeed;
        private double windStrength;
        private boolean windPeriodic;

        public BossPhaseConfig() {}

        public BossPhaseConfig(int phase, int requiredHits, double radius, double moveSpeed, double windStrength, boolean windPeriodic) {
            this.phase = phase;
            this.requiredHits = requiredHits;
            this.radius = radius;
            this.moveSpeed = moveSpeed;
            this.windStrength = windStrength;
            this.windPeriodic = windPeriodic;
        }

        public int getPhase() { return phase; }
        public void setPhase(int phase) { this.phase = phase; }
        public int getRequiredHits() { return requiredHits; }
        public void setRequiredHits(int requiredHits) { this.requiredHits = requiredHits; }
        public double getRadius() { return radius; }
        public void setRadius(double radius) { this.radius = radius; }
        public double getMoveSpeed() { return moveSpeed; }
        public void setMoveSpeed(double moveSpeed) { this.moveSpeed = moveSpeed; }
        public double getWindStrength() { return windStrength; }
        public void setWindStrength(double windStrength) { this.windStrength = windStrength; }
        public boolean isWindPeriodic() { return windPeriodic; }
        public void setWindPeriodic(boolean windPeriodic) { this.windPeriodic = windPeriodic; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getWorldId() { return worldId; }
    public void setWorldId(String worldId) { this.worldId = worldId; }
    public String getWorldName() { return worldName; }
    public void setWorldName(String worldName) { this.worldName = worldName; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public int getArrowCount() { return arrowCount; }
    public void setArrowCount(int arrowCount) { this.arrowCount = arrowCount; }
    public String getObjectiveType() { return objectiveType; }
    public void setObjectiveType(String objectiveType) { this.objectiveType = objectiveType; }
    public int getObjectiveValue() { return objectiveValue; }
    public void setObjectiveValue(int objectiveValue) { this.objectiveValue = objectiveValue; }
    public String getObjectiveText() { return objectiveText; }
    public void setObjectiveText(String objectiveText) { this.objectiveText = objectiveText; }
    public double getWindMin() { return windMin; }
    public void setWindMin(double windMin) { this.windMin = windMin; }
    public double getWindMax() { return windMax; }
    public void setWindMax(double windMax) { this.windMax = windMax; }
    public boolean isWindDynamic() { return windDynamic; }
    public void setWindDynamic(boolean windDynamic) { this.windDynamic = windDynamic; }
    public long getRewardCoins() { return rewardCoins; }
    public void setRewardCoins(long rewardCoins) { this.rewardCoins = rewardCoins; }
    public boolean isBoss() { return boss; }
    public void setBoss(boolean boss) { this.boss = boss; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<TargetConfig> getTargets() { return targets; }
    public void setTargets(List<TargetConfig> targets) { this.targets = targets; }
    public List<BossPhaseConfig> getBossPhases() { return bossPhases; }
    public void setBossPhases(List<BossPhaseConfig> bossPhases) { this.bossPhases = bossPhases; }
}
