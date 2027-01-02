package com.playverse.threepatti.repository;

import com.playverse.threepatti.document.ThreePattiHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ThreePattiHistoryRepository extends MongoRepository<ThreePattiHistory, String> {
    List<ThreePattiHistory> findTop20ByOrderByEndedAtDesc();
    List<ThreePattiHistory> findTop20ByTableIdOrderByEndedAtDesc(String tableId);
}
