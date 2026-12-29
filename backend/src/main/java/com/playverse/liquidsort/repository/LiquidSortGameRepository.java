package com.playverse.liquidsort.repository;

import com.playverse.liquidsort.document.LiquidSortGameState;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface LiquidSortGameRepository extends MongoRepository<LiquidSortGameState, String> {
    Optional<LiquidSortGameState> findFirstByUserIdAndLevelNumberAndStatusInOrderByStartedAtDesc(
        String userId, int levelNumber, List<String> statuses
    );
}
