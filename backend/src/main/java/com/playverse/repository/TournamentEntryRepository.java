package com.playverse.repository;
import com.playverse.document.TournamentEntry;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface TournamentEntryRepository extends MongoRepository<TournamentEntry, String> {
    Optional<TournamentEntry> findByTournamentIdAndUserId(String tournamentId, String userId);
    List<TournamentEntry> findByTournamentIdOrderByScoreDescJoinedAtAsc(String tournamentId);
}
