package com.playverse.repository;
import com.playverse.document.RewardClaim;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface RewardClaimRepository extends MongoRepository<RewardClaim, String> {
    Optional<RewardClaim> findByUserIdAndRewardIdAndRewardPeriod(String userId, String rewardId, String rewardPeriod);
    List<RewardClaim> findByUserIdOrderByClaimedAtDesc(String userId);
}
