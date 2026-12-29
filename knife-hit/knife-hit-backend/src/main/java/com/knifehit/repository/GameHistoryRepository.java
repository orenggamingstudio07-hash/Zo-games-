package com.knifehit.repository;

import com.knifehit.entity.GameHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface GameHistoryRepository extends MongoRepository<GameHistory, String> {
    List<GameHistory> findByUserIdOrderByPlayedAtDesc(String userId);
}
