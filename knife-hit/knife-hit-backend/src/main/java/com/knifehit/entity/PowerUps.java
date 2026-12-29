package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "powerUps")
public class PowerUps {
    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private int slowMotionCount = 2;
    private int extraLifeCount = 1;
    private int doubleRewardCount = 1;
    private int shieldCount = 1;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public int getSlowMotionCount() { return slowMotionCount; }
    public void setSlowMotionCount(int slowMotionCount) { this.slowMotionCount = slowMotionCount; }
    public int getExtraLifeCount() { return extraLifeCount; }
    public void setExtraLifeCount(int extraLifeCount) { this.extraLifeCount = extraLifeCount; }
    public int getDoubleRewardCount() { return doubleRewardCount; }
    public void setDoubleRewardCount(int doubleRewardCount) { this.doubleRewardCount = doubleRewardCount; }
    public int getShieldCount() { return shieldCount; }
    public void setShieldCount(int shieldCount) { this.shieldCount = shieldCount; }
}
