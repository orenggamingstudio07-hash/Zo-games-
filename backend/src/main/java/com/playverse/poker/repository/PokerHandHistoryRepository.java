package com.playverse.poker.repository;

import com.playverse.poker.document.PokerHandHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PokerHandHistoryRepository extends MongoRepository<PokerHandHistory, String> {
    List<PokerHandHistory> findTop30ByOrderByCreatedAtDesc();
    List<PokerHandHistory> findTop30ByTableIdOrderByCreatedAtDesc(String tableId);
    List<PokerHandHistory> findTop50ByParticipantsUserIdOrderByCreatedAtDesc(String userId);
}
