package com.playverse.repository;
import com.playverse.document.DailyReward;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface DailyRewardRepository extends MongoRepository<DailyReward, String> {
    List<DailyReward> findAllByOrderByDayNumberAsc();
    Optional<DailyReward> findByDayNumber(int dayNumber);
}
