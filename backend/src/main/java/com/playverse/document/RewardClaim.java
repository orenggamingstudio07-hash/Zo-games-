package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "reward_claims")
@CompoundIndex(name = "uk_user_reward_period", def = "{'userId': 1, 'rewardId': 1, 'rewardPeriod': 1}", unique = true)
public class RewardClaim {
    @Id
    private String id;
    private String userId;
    private String rewardId;
    private String rewardPeriod; // e.g. 2026-12-14 or DAY-1
    private long diamondsAwarded;
    private Instant claimedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getRewardId() { return rewardId; }
    public void setRewardId(String rewardId) { this.rewardId = rewardId; }
    public String getRewardPeriod() { return rewardPeriod; }
    public void setRewardPeriod(String rewardPeriod) { this.rewardPeriod = rewardPeriod; }
    public long getDiamondsAwarded() { return diamondsAwarded; }
    public void setDiamondsAwarded(long diamondsAwarded) { this.diamondsAwarded = diamondsAwarded; }
    public Instant getClaimedAt() { return claimedAt; }
    public void setClaimedAt(Instant claimedAt) { this.claimedAt = claimedAt; }
}
