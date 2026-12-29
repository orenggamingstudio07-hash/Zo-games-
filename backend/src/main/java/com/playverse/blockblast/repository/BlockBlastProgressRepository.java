package com.playverse.blockblast.repository;

import com.playverse.blockblast.document.BlockBlastProgress;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface BlockBlastProgressRepository extends MongoRepository<BlockBlastProgress, String> {
    Optional<BlockBlastProgress> findByUserId(String userId);
}
