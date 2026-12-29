package com.playverse.archery.repository;

import com.playverse.archery.document.ArcheryProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArcheryProgressRepository extends MongoRepository<ArcheryProgress, String> {
    Optional<ArcheryProgress> findByUserId(String userId);
}
