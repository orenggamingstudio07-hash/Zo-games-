package com.playverse.blockblast.repository;

import com.playverse.blockblast.document.BlockBlastLevel;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface BlockBlastLevelRepository extends MongoRepository<BlockBlastLevel, String> {
    Optional<BlockBlastLevel> findByLevelNumber(int levelNumber);
}
