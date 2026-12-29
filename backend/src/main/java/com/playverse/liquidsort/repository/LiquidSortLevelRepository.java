package com.playverse.liquidsort.repository;

import com.playverse.liquidsort.document.LiquidSortLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface LiquidSortLevelRepository extends MongoRepository<LiquidSortLevel, String> {
    Optional<LiquidSortLevel> findByLevelNumber(int levelNumber);
    List<LiquidSortLevel> findByLevelNumberBetweenOrderByLevelNumberAsc(int from, int to);
}
