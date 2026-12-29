package com.knifehit.repository;

import com.knifehit.entity.PowerUps;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PowerUpsRepository extends MongoRepository<PowerUps, String> {
    Optional<PowerUps> findByUserId(String userId);
}
