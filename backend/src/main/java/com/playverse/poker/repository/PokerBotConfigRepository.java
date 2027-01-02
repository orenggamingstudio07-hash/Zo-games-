package com.playverse.poker.repository;

import com.playverse.poker.document.PokerBotConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PokerBotConfigRepository extends MongoRepository<PokerBotConfig, String> {
}
