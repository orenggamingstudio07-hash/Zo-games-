package com.playverse.knifehit.repository;

import com.playverse.knifehit.document.KnifeHitSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface KnifeHitSessionRepository extends MongoRepository<KnifeHitSession, String> {
    Optional<KnifeHitSession> findByIdAndUserId(String id, String userId);
}
