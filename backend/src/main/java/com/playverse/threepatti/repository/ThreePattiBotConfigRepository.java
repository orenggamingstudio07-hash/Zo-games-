package com.playverse.threepatti.repository;

import com.playverse.threepatti.document.ThreePattiBotConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ThreePattiBotConfigRepository extends MongoRepository<ThreePattiBotConfig, String> {
}
