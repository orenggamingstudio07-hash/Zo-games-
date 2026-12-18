package com.playverse.repository;
import com.playverse.document.Tournament;
import com.playverse.enums.TournamentStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface TournamentRepository extends MongoRepository<Tournament, String> {
    List<Tournament> findByStatusInOrderByStartDateAsc(List<TournamentStatus> statuses);
}
