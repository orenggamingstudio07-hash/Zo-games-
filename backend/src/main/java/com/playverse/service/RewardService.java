package com.playverse.service;

import com.playverse.document.DailyReward;
import com.playverse.document.RewardClaim;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.DailyRewardRepository;
import com.playverse.repository.RewardClaimRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

@Service
public class RewardService {

    private final DailyRewardRepository dailyRewardRepo;
    private final RewardClaimRepository claimRepo;
    private final WalletService walletService;

    public RewardService(
        DailyRewardRepository dailyRewardRepo,
        RewardClaimRepository claimRepo,
        WalletService walletService
    ) {
        this.dailyRewardRepo = dailyRewardRepo;
        this.claimRepo = claimRepo;
        this.walletService = walletService;
    }

    public Map<String, Object> getDailyRewardsStatus(String userId) {
        List<DailyReward> rewards = dailyRewardRepo.findAllByOrderByDayNumberAsc();
        List<RewardClaim> claims = claimRepo.findByUserIdOrderByClaimedAtDesc(userId);
        String today = LocalDate.now(ZoneOffset.UTC).toString();
        boolean claimedToday = claims.stream().anyMatch(c -> today.equals(c.getRewardPeriod()));
        return Map.of(
            "rewards", rewards,
            "claimedCount", claims.size(),
            "claimedToday", claimedToday
        );
    }

    @Transactional
    public Wallet claimDailyReward(String userId, int dayNumber) {
        DailyReward reward = dailyRewardRepo.findByDayNumber(dayNumber)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "REWARD_NOT_FOUND", "Daily reward day not found."));
        String period = LocalDate.now(ZoneOffset.UTC).toString();
        String rewardKey = "DAILY-" + dayNumber;

        if (claimRepo.findByUserIdAndRewardIdAndRewardPeriod(userId, rewardKey, period).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_CLAIMED", "Daily reward already claimed for today.");
        }

        RewardClaim claim = new RewardClaim();
        claim.setUserId(userId);
        claim.setRewardId(rewardKey);
        claim.setRewardPeriod(period);
        claim.setDiamondsAwarded(reward.getDiamonds());
        claim.setClaimedAt(Instant.now());
        claimRepo.save(claim);

        return walletService.creditDiamonds(
            userId,
            reward.getDiamonds(),
            TransactionType.DAILY_REWARD,
            rewardKey,
            "DAILY-" + userId + "-" + period,
            "Day " + dayNumber + " daily login reward"
        );
    }
}
