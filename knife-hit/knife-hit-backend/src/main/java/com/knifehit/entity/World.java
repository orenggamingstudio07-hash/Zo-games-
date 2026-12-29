package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "worlds")
public class World {
    @Id
    private String id;

    @Indexed(unique = true)
    private int worldNumber;

    private String worldName;
    private String backgroundTheme;
    private String targetTheme;
    private int totalLevels = 20;
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getWorldNumber() { return worldNumber; }
    public void setWorldNumber(int worldNumber) { this.worldNumber = worldNumber; }
    public String getWorldName() { return worldName; }
    public void setWorldName(String worldName) { this.worldName = worldName; }
    public String getBackgroundTheme() { return backgroundTheme; }
    public void setBackgroundTheme(String backgroundTheme) { this.backgroundTheme = backgroundTheme; }
    public String getTargetTheme() { return targetTheme; }
    public void setTargetTheme(String targetTheme) { this.targetTheme = targetTheme; }
    public int getTotalLevels() { return totalLevels; }
    public void setTotalLevels(int totalLevels) { this.totalLevels = totalLevels; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
