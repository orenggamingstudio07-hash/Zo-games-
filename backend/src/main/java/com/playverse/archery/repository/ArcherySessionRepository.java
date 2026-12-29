package com.playverse.archery.repository;

import com.playverse.archery.document.ArcherySession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArcherySessionRepository extends MongoRepository<ArcherySession, String> {
    Optional<ArcherySession> findByIdAndUserId(String id, String userId);
}
