package com.knifehit.repository;

import com.knifehit.entity.World;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface WorldRepository extends MongoRepository<World, String> {
    Optional<World> findByWorldNumber(int worldNumber);
    List<World> findByActiveTrueOrderByWorldNumberAsc();
}
