package com.knifehit.repository;

import com.knifehit.entity.CoinTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CoinTransactionRepository extends MongoRepository<CoinTransaction, String> {
    List<CoinTransaction> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<CoinTransaction> findByReferenceKey(String referenceKey);
}
