package com.playverse.repository;

import com.playverse.document.GameSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface GameSessionRepository extends MongoRepository<GameSession, String> {
    Optional<GameSession> findBySessionId(String sessionId);
    Optional<GameSession> findByIdempotencyKey(String idempotencyKey);
    List<GameSession> findTop50ByUserIdOrderByCreatedAtDesc(String userId);
    List<GameSession> findTop50ByUserIdAndGameCodeOrderByCreatedAtDesc(String userId, String gameCode);
    List<GameSession> findTop20ByGameCodeAndStatusAndValidationStatusOrderByValidatedScoreDesc(
        String gameCode, String status, String validationStatus
    );
    List<GameSession> findByStatusInAndLastHeartbeatAtBefore(List<String> statuses, Instant cutoff);
}
