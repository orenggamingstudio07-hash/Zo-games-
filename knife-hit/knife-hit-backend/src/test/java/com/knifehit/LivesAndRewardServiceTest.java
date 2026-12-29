package com.knifehit;

import com.knifehit.entity.DailyReward;
import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.CoinTransactionRepository;
import com.knifehit.repository.DailyRewardRepository;
import com.knifehit.repository.PlayerProgressRepository;
import com.knifehit.repository.UserRepository;
import com.knifehit.service.LivesService;
import com.knifehit.service.RewardService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LivesAndRewardServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private CoinTransactionRepository transactionRepository;
    @Mock private DailyRewardRepository dailyRewardRepository;
    @Mock private PlayerProgressRepository progressRepository;

    @InjectMocks private RewardService rewardService;

    @Test
    void deductLifeNeverGoesBelowZero() {
        User u = new User();
        u.setId("u1");
        u.setLives(0);
        when(userRepository.findById("u1")).thenReturn(Optional.of(u));

        LivesService livesService = new LivesService(userRepository, rewardService);
        assertEquals(0, livesService.deductLife("u1"));
    }

    @Test
    void duplicateDailyRewardRejected() {
        when(dailyRewardRepository.findByUserIdAndRewardDate("u1", LocalDate.now(ZoneOffset.UTC)))
                .thenReturn(Optional.of(new DailyReward()));

        assertThrows(ApiException.class, () -> rewardService.claimDailyReward("u1"));
    }
}
