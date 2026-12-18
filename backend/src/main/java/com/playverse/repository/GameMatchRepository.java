package com.playverse.repository;
import com.playverse.document.GameMatch;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface GameMatchRepository extends MongoRepository<GameMatch, String> {
    Optional<GameMatch> findByMatchId(String matchId);
    List<GameMatch> findTop20ByPlayerIdsContainingOrderByCompletedAtDesc(String userId);
}
