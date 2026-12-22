package com.playverse.service;

import com.playverse.document.Wallet;
import com.playverse.document.WalletTransaction;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.WalletRepository;
import com.playverse.repository.WalletTransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WalletServiceTest {

    @Mock private WalletRepository walletRepo;
    @Mock private WalletTransactionRepository txRepo;

    private WalletService walletService;
    private Wallet wallet;

    @BeforeEach
    void setUp() {
        walletService = new WalletService(walletRepo, txRepo, null);
        wallet = new Wallet();
        wallet.setId("w1");
        wallet.setUserId("u1");
        wallet.setDiamondBalance(100L);
        wallet.setTotalEarned(100L);
        wallet.setTotalSpent(0L);
    }

    @Test
    void creditDiamondsUpdatesBalanceAndRecordsTransaction() {
        when(txRepo.findByIdempotencyKey("k1")).thenReturn(Optional.empty());
        when(walletRepo.findByUserId("u1")).thenReturn(Optional.of(wallet));
        when(walletRepo.save(any(Wallet.class))).thenAnswer(inv -> inv.getArgument(0));

        Wallet updated = walletService.creditDiamonds("u1", 50L, TransactionType.GAME_REWARD, "m1", "k1", "Win");
        assertThat(updated.getDiamondBalance()).isEqualTo(150L);
        assertThat(updated.getTotalEarned()).isEqualTo(150L);
        verify(txRepo, times(1)).save(any(WalletTransaction.class));
    }

    @Test
    void duplicateIdempotencyKeySkipsSecondCredit() {
        when(txRepo.findByIdempotencyKey("dup")).thenReturn(Optional.of(new WalletTransaction()));
        when(walletRepo.findByUserId("u1")).thenReturn(Optional.of(wallet));

        Wallet res = walletService.creditDiamonds("u1", 50L, TransactionType.DAILY_REWARD, "d1", "dup", "Daily");
        assertThat(res.getDiamondBalance()).isEqualTo(100L);
        verify(walletRepo, never()).save(any());
    }

    @Test
    void debitPreventsNegativeBalance() {
        when(txRepo.findByIdempotencyKey("k2")).thenReturn(Optional.empty());
        when(walletRepo.findByUserId("u1")).thenReturn(Optional.of(wallet));

        assertThatThrownBy(() -> walletService.debitDiamonds("u1", 200L, TransactionType.COSMETIC_PURCHASE, "c1", "k2", "Frame"))
            .isInstanceOf(ApiException.class)
            .hasMessageContaining("Insufficient");
    }

    @Test
    void newWalletStartsWithZeroDiamonds() {
        when(walletRepo.findByUserId("new-user")).thenReturn(Optional.empty());
        when(walletRepo.save(any(Wallet.class))).thenAnswer(inv -> inv.getArgument(0));

        Wallet created = walletService.getOrCreateWallet("new-user");
        assertThat(created.getDiamondBalance()).isZero();
        assertThat(created.getTotalEarned()).isZero();
    }
}
