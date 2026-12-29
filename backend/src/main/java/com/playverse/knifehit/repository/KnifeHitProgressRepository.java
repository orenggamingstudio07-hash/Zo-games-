package com.playverse.knifehit.repository;

import com.playverse.knifehit.document.KnifeHitProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface KnifeHitProgressRepository extends MongoRepository<KnifeHitProgress, String> {
    Optional<KnifeHitProgress> findByUserId(String userId);
}
