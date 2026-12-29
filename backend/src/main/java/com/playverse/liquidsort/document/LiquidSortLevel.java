package com.playverse.liquidsort.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "liquid_sort_levels")
public class LiquidSortLevel {

    @Id
    private String id;

    @Indexed(unique = true)
    private int levelNumber;

    private String difficulty;
    private int bottleCount;
    private int emptyBottleCount;
    private int colorCount;
    private Integer moveLimit;
    private long rewardDiamonds;
    private List<List<String>> initialConfiguration;
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getLevelNumber() { return levelNumber; }
    public void setLevelNumber(int levelNumber) { this.levelNumber = levelNumber; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public int getBottleCount() { return bottleCount; }
    public void setBottleCount(int bottleCount) { this.bottleCount = bottleCount; }
    public int getEmptyBottleCount() { return emptyBottleCount; }
    public void setEmptyBottleCount(int emptyBottleCount) { this.emptyBottleCount = emptyBottleCount; }
    public int getColorCount() { return colorCount; }
    public void setColorCount(int colorCount) { this.colorCount = colorCount; }
    public Integer getMoveLimit() { return moveLimit; }
    public void setMoveLimit(Integer moveLimit) { this.moveLimit = moveLimit; }
    public long getRewardDiamonds() { return rewardDiamonds; }
    public void setRewardDiamonds(long rewardDiamonds) { this.rewardDiamonds = rewardDiamonds; }
    public List<List<String>> getInitialConfiguration() { return initialConfiguration; }
    public void setInitialConfiguration(List<List<String>> initialConfiguration) { this.initialConfiguration = initialConfiguration; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
