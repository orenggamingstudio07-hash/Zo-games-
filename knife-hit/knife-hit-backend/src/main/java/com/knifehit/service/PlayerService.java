package com.knifehit.service;

import com.knifehit.entity.PlayerProgress;
import com.knifehit.entity.PowerUps;
import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.GameHistoryRepository;
import com.knifehit.repository.PlayerProgressRepository;
import com.knifehit.repository.PowerUpsRepository;
import com.knifehit.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class PlayerService {

    private final UserRepository userRepository;
    private final PlayerProgressRepository progressRepository;
    private final PowerUpsRepository powerUpsRepository;
    private final GameHistoryRepository historyRepository;

    public PlayerService(
            UserRepository userRepository,
            PlayerProgressRepository progressRepository,
            PowerUpsRepository powerUpsRepository,
            GameHistoryRepository historyRepository
    ) {
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
        this.powerUpsRepository = powerUpsRepository;
        this.historyRepository = historyRepository;
    }

    public Map<String, Object> getProfile(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        PlayerProgress p = progressRepository.findByUserId(userId).orElse(new PlayerProgress());
        PowerUps pu = powerUpsRepository.findByUserId(userId).orElse(new PowerUps());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", user.getId());
        map.put("username", user.getUsername());
        map.put("email", user.getEmail());
        map.put("role", user.getRole());
        map.put("guest", user.isGuest());
        map.put("coins", user.getCoins());
        map.put("apples", user.getApples());
        map.put("lives", user.getLives());
        map.put("currentWorld", p.getCurrentWorld());
        map.put("currentLevel", p.getCurrentLevel());
        map.put("highestUnlockedLevel", p.getHighestUnlockedLevel());
        map.put("completedCount", p.getCompletedLevels().size());
        map.put("highestScore", user.getHighestScore());
        map.put("powerUps", pu);
        return map;
    }

    public Map<String, Object> updateProfile(String userId, String username) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        if (username != null && !username.isBlank() && !username.equals(user.getUsername())) {
            if (userRepository.existsByUsername(username.trim())) {
                throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "Username already taken");
            }
            user.setUsername(username.trim());
            userRepository.save(user);
        }
        return getProfile(userId);
    }

    public Map<String, Object> getStatistics(String userId) {
        PlayerProgress p = progressRepository.findByUserId(userId).orElse(new PlayerProgress());
        return Map.of(
                "totalGamesPlayed", p.getTotalGamesPlayed(),
                "totalWins", p.getTotalWins(),
                "completedLevels", p.getCompletedLevels().size(),
                "totalApples", p.getTotalApples(),
                "highestScore", p.getHighestScore(),
                "recentHistory", historyRepository.findByUserIdOrderByPlayedAtDesc(userId).stream().limit(15).toList()
        );
    }
}
