package com.playverse.liquidsort.repository;

import com.playverse.liquidsort.document.LiquidSortProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface LiquidSortProgressRepository extends MongoRepository<LiquidSortProgress, String> {
    Optional<LiquidSortProgress> findByUserId(String userId);
}
