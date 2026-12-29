package com.playverse.arrowpuzzle.repository;

import com.playverse.arrowpuzzle.document.ArrowPuzzleProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArrowPuzzleProgressRepository extends MongoRepository<ArrowPuzzleProgress, String> {
    Optional<ArrowPuzzleProgress> findByUserId(String userId);
}
