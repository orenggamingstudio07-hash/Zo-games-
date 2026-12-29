package com.playverse.arrowpuzzle.repository;

import com.playverse.arrowpuzzle.document.ArrowPuzzleGameState;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArrowPuzzleGameRepository extends MongoRepository<ArrowPuzzleGameState, String> {
    Optional<ArrowPuzzleGameState> findByIdAndUserId(String id, String userId);
}
