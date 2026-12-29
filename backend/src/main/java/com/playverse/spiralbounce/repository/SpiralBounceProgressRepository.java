package com.playverse.spiralbounce.repository;

import com.playverse.spiralbounce.document.SpiralBounceProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SpiralBounceProgressRepository extends MongoRepository<SpiralBounceProgress, String> {
    Optional<SpiralBounceProgress> findByUserId(String userId);
}
