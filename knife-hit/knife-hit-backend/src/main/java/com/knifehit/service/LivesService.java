package com.knifehit.service;

import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class LivesService {

    public static final int MAX_LIVES = 3;

    private final UserRepository userRepository;
    private final RewardService rewardService;

    public LivesService(UserRepository userRepository, RewardService rewardService) {
        this.userRepository = userRepository;
        this.rewardService = rewardService;
    }

    public Map<String, Object> getLives(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        return Map.of("lives", user.getLives(), "maxLives", MAX_LIVES);
    }

    public int deductLife(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        int next = Math.max(0, user.getLives() - 1);
        user.setLives(next);
        userRepository.save(user);
        return next;
    }

    public Map<String, Object> claimOrRefillLives(String userId, boolean spendCoins) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        if (spendCoins) {
            user = rewardService.deductCoins(userId, 50L, "LIFE_REFILL", "Refilled 3/3 lives");
        }
        user.setLives(MAX_LIVES);
        userRepository.save(user);
        return Map.of("lives", user.getLives(), "maxLives", MAX_LIVES, "coins", user.getCoins());
    }
}
