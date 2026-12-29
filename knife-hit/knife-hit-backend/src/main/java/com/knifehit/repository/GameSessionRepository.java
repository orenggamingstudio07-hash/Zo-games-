package com.knifehit.repository;

import com.knifehit.entity.GameSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface GameSessionRepository extends MongoRepository<GameSession, String> {
    List<GameSession> findByUserIdOrderByStartedAtDesc(String userId);
}
