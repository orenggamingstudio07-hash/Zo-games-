package com.playverse.repository;
import com.playverse.document.Game;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface GameRepository extends MongoRepository<Game, String> {
    Optional<Game> findByGameCode(String gameCode);
    Optional<Game> findBySlug(String slug);
    List<Game> findByEnabledTrueOrderByDisplayOrderAsc();
    List<Game> findByCategoryIgnoreCaseAndEnabledTrueOrderByDisplayOrderAsc(String category);
    List<Game> findByTrendingTrueAndEnabledTrueOrderByPlayCountDesc();
    List<Game> findByNameContainingIgnoreCaseAndEnabledTrue(String q);
}
