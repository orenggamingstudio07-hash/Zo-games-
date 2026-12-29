package com.knifehit.service;

import com.knifehit.entity.CoinTransaction;
import com.knifehit.entity.DailyReward;
import com.knifehit.entity.PlayerProgress;
import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.CoinTransactionRepository;
import com.knifehit.repository.DailyRewardRepository;
import com.knifehit.repository.PlayerProgressRepository;
import com.knifehit.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

@Service
public class RewardService {

    private final UserRepository userRepository;
    private final CoinTransactionRepository transactionRepository;
    private final DailyRewardRepository dailyRewardRepository;
    private final PlayerProgressRepository progressRepository;

    public RewardService(
            UserRepository userRepository,
            CoinTransactionRepository transactionRepository,
            DailyRewardRepository dailyRewardRepository,
            PlayerProgressRepository progressRepository
    ) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.dailyRewardRepository = dailyRewardRepository;
        this.progressRepository = progressRepository;
    }

    public User addCoins(String userId, long amount, String type, String description, String referenceKey) {
        if (amount <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", "Amount must be positive");
        if (referenceKey != null && transactionRepository.findByReferenceKey(referenceKey).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE_REWARD", "Reward already claimed");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        user.setCoins(user.getCoins() + amount);
        user = userRepository.save(user);

        CoinTransaction tx = new CoinTransaction();
        tx.setUserId(userId);
        tx.setTransactionType(type);
        tx.setAmount(amount);
        tx.setBalanceAfter(user.getCoins());
        tx.setDescription(description);
        tx.setReferenceKey(referenceKey);
        transactionRepository.save(tx);
        return user;
    }

    public User deductCoins(String userId, long amount, String type, String description) {
        if (amount <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", "Amount must be positive");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        if (user.getCoins() < amount) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_COINS", "Insufficient coins");
        }
        user.setCoins(user.getCoins() - amount);
        user = userRepository.save(user);

        CoinTransaction tx = new CoinTransaction();
        tx.setUserId(userId);
        tx.setTransactionType(type);
        tx.setAmount(-amount);
        tx.setBalanceAfter(user.getCoins());
        tx.setDescription(description);
        transactionRepository.save(tx);
        return user;
    }

    public Map<String, Object> getRewardsSummary(String userId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        boolean claimedToday = dailyRewardRepository.findByUserIdAndRewardDate(userId, today).isPresent();
        PlayerProgress progress = progressRepository.findByUserId(userId).orElse(new PlayerProgress());
        return Map.of(
                "claimedToday", claimedToday,
                "streak", progress.getLoginStreak(),
                "nextRewardAmount", 50L + (progress.getLoginStreak() % 7) * 20L
        );
    }

    public Map<String, Object> claimDailyReward(String userId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        if (dailyRewardRepository.findByUserIdAndRewardDate(userId, today).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "DAILY_CLAIMED", "Daily reward already claimed today");
        }
        PlayerProgress progress = progressRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PROGRESS_NOT_FOUND", "Progress not found"));

        boolean yesterday = dailyRewardRepository.findByUserIdAndRewardDate(userId, today.minusDays(1)).isPresent();
        int streak = yesterday ? progress.getLoginStreak() + 1 : 1;
        long amount = 50L + ((streak - 1) % 7) * 20L;

        User user = addCoins(userId, amount, "DAILY_REWARD", "Daily login reward (Day " + streak + ")",
                "DAILY:" + userId + ":" + today);

        DailyReward dr = new DailyReward();
        dr.setUserId(userId);
        dr.setRewardDate(today);
        dr.setRewardAmount(amount);
        dr.setStreakDay(streak);
        dr.setClaimed(true);
        dailyRewardRepository.save(dr);

        progress.setLoginStreak(streak);
        progressRepository.save(progress);

        return Map.of("rewardAmount", amount, "streak", streak, "coins", user.getCoins());
    }

    public List<CoinTransaction> getHistory(String userId) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
}
