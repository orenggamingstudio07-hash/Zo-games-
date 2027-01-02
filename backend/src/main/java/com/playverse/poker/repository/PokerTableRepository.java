package com.playverse.poker.repository;

import com.playverse.poker.document.PokerTable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PokerTableRepository extends MongoRepository<PokerTable, String> {
    Optional<PokerTable> findByTableCode(String tableCode);
    List<PokerTable> findByIsPrivateFalseOrderByCreatedAtDesc();
}
