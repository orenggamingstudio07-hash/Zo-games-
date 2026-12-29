package com.playverse.spiralbounce.repository;

import com.playverse.spiralbounce.document.SpiralBounceLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SpiralBounceLevelRepository extends MongoRepository<SpiralBounceLevel, String> {
    Optional<SpiralBounceLevel> findByLevelNumber(int levelNumber);
}
