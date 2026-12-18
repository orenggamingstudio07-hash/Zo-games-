package com.playverse.service;

import com.playverse.document.DailyReward;
import com.playverse.document.RewardClaim;
import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.exception.ApiException;
import com.playverse.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RewardAndRoomServiceTest {

    @Mock private DailyRewardRepository dailyRewardRepo;
    @Mock private RewardClaimRepository claimRepo;
    @Mock private WalletRepository walletRepo;
    @Mock private WalletTransactionRepository txRepo;
    @Mock private GameRoomRepository roomRepo;
    @Mock private GameMatchRepository matchRepo;
    @Mock private UserRepository userRepo;

    private RewardService rewardService;
    private RoomAndMatchService roomService;

    @BeforeEach
    void setUp() {
        WalletService walletService = new WalletService(walletRepo, txRepo, null);
        rewardService = new RewardService(dailyRewardRepo, claimRepo, walletService);
        roomService = new RoomAndMatchService(roomRepo, matchRepo, userRepo, walletService, null);
    }

    @Test
    void preventsDuplicateDailyRewardClaim() {
        DailyReward dr = new DailyReward();
        dr.setDayNumber(1);
        dr.setDiamonds(10);
        when(dailyRewardRepo.findByDayNumber(1)).thenReturn(Optional.of(dr));
        when(claimRepo.findByUserIdAndRewardIdAndRewardPeriod(any(), any(), any())).thenReturn(Optional.of(new RewardClaim()));

        assertThatThrownBy(() -> rewardService.claimDailyReward("u1", 1))
            .isInstanceOf(ApiException.class)
            .hasMessageContaining("already claimed");
    }

    @Test
    void createsRoomAndRecordsMatchCompletion() {
        when(roomRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        var room = roomService.createRoom("u1", "LUDO", 4, true);
        assertThat(room.getRoomCode()).hasSize(6);
        assertThat(room.getPlayerIds()).containsExactly("u1");

        User u = new User();
        u.setId("u1");
        u.setXp(0);
        Wallet w = new Wallet();
        w.setUserId("u1");
        w.setDiamondBalance(100L);
        when(matchRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(userRepo.findById("u1")).thenReturn(Optional.of(u));
        when(walletRepo.findByUserId("u1")).thenReturn(Optional.of(w));
        when(walletRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(txRepo.findByIdempotencyKey(any())).thenReturn(Optional.empty());

        var match = roomService.recordMatchCompletion("u1", "TIC_TAC_TOE", true, 100L, "m-idem-1");
        assertThat(match.getWinnerIds()).containsExactly("u1");
        assertThat(u.getTotalWins()).isEqualTo(1);
        assertThat(w.getDiamondBalance()).isEqualTo(120L);
    }
}
