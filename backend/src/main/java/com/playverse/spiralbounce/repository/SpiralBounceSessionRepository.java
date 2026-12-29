package com.playverse.spiralbounce.repository;

import com.playverse.spiralbounce.document.SpiralBounceSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SpiralBounceSessionRepository extends MongoRepository<SpiralBounceSession, String> {
    Optional<SpiralBounceSession> findByIdAndUserId(String id, String userId);
}
