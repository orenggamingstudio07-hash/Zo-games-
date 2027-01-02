package com.playverse.threepatti.repository;

import com.playverse.threepatti.document.ThreePattiTable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ThreePattiTableRepository extends MongoRepository<ThreePattiTable, String> {
    Optional<ThreePattiTable> findByTableCode(String tableCode);
    List<ThreePattiTable> findByIsPrivateFalseOrderByCreatedAtDesc();
}
