package com.knifehit.controller;

import com.knifehit.entity.CoinTransaction;
import com.knifehit.service.RewardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rewards")
public class RewardController {

    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping
    public Map<String, Object> summary(Authentication auth) {
        return rewardService.getRewardsSummary(auth.getName());
    }

    @PostMapping("/daily/claim")
    public Map<String, Object> claimDaily(Authentication auth) {
        return rewardService.claimDailyReward(auth.getName());
    }

    @GetMapping("/history")
    public List<CoinTransaction> history(Authentication auth) {
        return rewardService.getHistory(auth.getName());
    }
}
