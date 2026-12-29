package com.playverse.knifehit.repository;

import com.playverse.knifehit.document.KnifeHitLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface KnifeHitLevelRepository extends MongoRepository<KnifeHitLevel, String> {
    Optional<KnifeHitLevel> findByLevelNumber(int levelNumber);
}
