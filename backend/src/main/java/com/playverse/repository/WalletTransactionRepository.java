package com.playverse.repository;
import com.playverse.document.WalletTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface WalletTransactionRepository extends MongoRepository<WalletTransaction, String> {
    Page<WalletTransaction> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);
    Optional<WalletTransaction> findByIdempotencyKey(String idempotencyKey);
    Optional<WalletTransaction> findByTransactionId(String transactionId);
}
