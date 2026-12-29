package com.knifehit.repository;

import com.knifehit.entity.Level;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface LevelRepository extends MongoRepository<Level, String> {
    Optional<Level> findByLevelNumber(int levelNumber);
    List<Level> findByWorldNumberAndActiveTrueOrderByLevelNumberAsc(int worldNumber);
    List<Level> findAllByOrderByLevelNumberAsc();
}
