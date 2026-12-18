package com.playverse.service;

import com.playverse.document.Wallet;
import com.playverse.document.WalletTransaction;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.WalletRepository;
import com.playverse.repository.WalletTransactionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class WalletService {

    private final WalletRepository walletRepo;
    private final WalletTransactionRepository txRepo;
    private final SimpMessagingTemplate messagingTemplate;

    public WalletService(
        WalletRepository walletRepo,
        WalletTransactionRepository txRepo,
        SimpMessagingTemplate messagingTemplate
    ) {
        this.walletRepo = walletRepo;
        this.txRepo = txRepo;
        this.messagingTemplate = messagingTemplate;
    }

    public Wallet getOrCreateWallet(String userId) {
        return walletRepo.findByUserId(userId).orElseGet(() -> {
            Wallet w = new Wallet();
            w.setUserId(userId);
            w.setDiamondBalance(100L);
            w.setTotalEarned(100L);
            w.setTotalSpent(0L);
            w.setCreatedAt(Instant.now());
            w.setUpdatedAt(Instant.now());
            return walletRepo.save(w);
        });
    }

    @Transactional
    public Wallet creditDiamonds(
        String userId,
        long amount,
        TransactionType type,
        String referenceId,
        String idempotencyKey,
        String description
    ) {
        if (amount <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", "Credit amount must be positive.");
        }
        Optional<WalletTransaction> existing = txRepo.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            return getOrCreateWallet(userId);
        }

        Wallet wallet = getOrCreateWallet(userId);
        long before = wallet.getDiamondBalance();
        long after = Math.addExact(before, amount);
        wallet.setDiamondBalance(after);
        wallet.setTotalEarned(Math.addExact(wallet.getTotalEarned(), amount));
        wallet.setUpdatedAt(Instant.now());
        wallet = walletRepo.save(wallet);

        WalletTransaction tx = new WalletTransaction();
        tx.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tx.setUserId(userId);
        tx.setTransactionType(type);
        tx.setAmount(amount);
        tx.setBalanceBefore(before);
        tx.setBalanceAfter(after);
        tx.setReferenceId(referenceId);
        tx.setIdempotencyKey(idempotencyKey);
        tx.setStatus("COMPLETED");
        tx.setDescription(description);
        tx.setCreatedAt(Instant.now());
        txRepo.save(tx);

        if (messagingTemplate != null) {
            messagingTemplate.convertAndSendToUser(userId, "/queue/wallet", wallet);
        }
        return wallet;
    }

    @Transactional
    public Wallet debitDiamonds(
        String userId,
        long amount,
        TransactionType type,
        String referenceId,
        String idempotencyKey,
        String description
    ) {
        if (amount <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", "Debit amount must be positive.");
        }
        Optional<WalletTransaction> existing = txRepo.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) {
            return getOrCreateWallet(userId);
        }

        Wallet wallet = getOrCreateWallet(userId);
        if (wallet.getDiamondBalance() < amount) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_DIAMONDS", "Insufficient diamond balance.");
        }

        long before = wallet.getDiamondBalance();
        long after = before - amount;
        wallet.setDiamondBalance(after);
        wallet.setTotalSpent(Math.addExact(wallet.getTotalSpent(), amount));
        wallet.setUpdatedAt(Instant.now());
        wallet = walletRepo.save(wallet);

        WalletTransaction tx = new WalletTransaction();
        tx.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        tx.setUserId(userId);
        tx.setTransactionType(type);
        tx.setAmount(amount);
        tx.setBalanceBefore(before);
        tx.setBalanceAfter(after);
        tx.setReferenceId(referenceId);
        tx.setIdempotencyKey(idempotencyKey);
        tx.setStatus("COMPLETED");
        tx.setDescription(description);
        tx.setCreatedAt(Instant.now());
        txRepo.save(tx);

        if (messagingTemplate != null) {
            messagingTemplate.convertAndSendToUser(userId, "/queue/wallet", wallet);
        }
        return wallet;
    }

    public Page<WalletTransaction> getTransactions(String userId, int page, int size) {
        return txRepo.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100)));
    }
}
