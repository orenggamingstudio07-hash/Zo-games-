package com.playverse.blockblast.repository;

import com.playverse.blockblast.document.BlockBlastSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface BlockBlastSessionRepository extends MongoRepository<BlockBlastSession, String> {
    Optional<BlockBlastSession> findByIdAndUserId(String id, String userId);
}
