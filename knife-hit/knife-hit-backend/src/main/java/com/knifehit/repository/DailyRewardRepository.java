package com.knifehit.repository;

import com.knifehit.entity.DailyReward;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface DailyRewardRepository extends MongoRepository<DailyReward, String> {
    Optional<DailyReward> findByUserIdAndRewardDate(String userId, LocalDate rewardDate);
}
