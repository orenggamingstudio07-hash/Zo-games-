package com.playverse.arrowpuzzle.repository;

import com.playverse.arrowpuzzle.document.ArrowPuzzleLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArrowPuzzleLevelRepository extends MongoRepository<ArrowPuzzleLevel, String> {
    Optional<ArrowPuzzleLevel> findByLevelNumber(int levelNumber);
}
