package com.playverse.archery.repository;

import com.playverse.archery.document.ArcheryLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ArcheryLevelRepository extends MongoRepository<ArcheryLevel, String> {
    Optional<ArcheryLevel> findByLevelNumber(int levelNumber);
    List<ArcheryLevel> findAllByOrderByLevelNumberAsc();
}
