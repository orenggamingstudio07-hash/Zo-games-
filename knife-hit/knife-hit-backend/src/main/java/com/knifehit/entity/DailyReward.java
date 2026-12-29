package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Document(collection = "dailyRewards")
@CompoundIndex(name = "kh_user_date_idx", def = "{'userId': 1, 'rewardDate': 1}", unique = true)
public class DailyReward {
    @Id
    private String id;
    private String userId;
    private LocalDate rewardDate;
    private long rewardAmount;
    private int streakDay;
    private boolean claimed;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public LocalDate getRewardDate() { return rewardDate; }
    public void setRewardDate(LocalDate rewardDate) { this.rewardDate = rewardDate; }
    public long getRewardAmount() { return rewardAmount; }
    public void setRewardAmount(long rewardAmount) { this.rewardAmount = rewardAmount; }
    public int getStreakDay() { return streakDay; }
    public void setStreakDay(int streakDay) { this.streakDay = streakDay; }
    public boolean isClaimed() { return claimed; }
    public void setClaimed(boolean claimed) { this.claimed = claimed; }
}
