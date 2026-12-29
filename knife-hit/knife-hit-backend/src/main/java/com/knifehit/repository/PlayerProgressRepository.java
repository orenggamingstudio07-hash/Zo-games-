package com.knifehit.repository;

import com.knifehit.entity.PlayerProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PlayerProgressRepository extends MongoRepository<PlayerProgress, String> {
    Optional<PlayerProgress> findByUserId(String userId);
}
