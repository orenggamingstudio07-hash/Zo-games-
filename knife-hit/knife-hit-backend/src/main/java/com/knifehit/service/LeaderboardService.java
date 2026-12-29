package com.knifehit.service;

import com.knifehit.entity.User;
import com.knifehit.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LeaderboardService {

    private final UserRepository userRepository;

    public LeaderboardService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> getLeaderboard(int limit) {
        List<User> users = limit <= 10
                ? userRepository.findTop10ByOrderByHighestScoreDesc()
                : userRepository.findAllByOrderByHighestScoreDesc().stream().limit(limit).toList();

        List<Map<String, Object>> rows = new ArrayList<>();
        int rank = 1;
        for (User u : users) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("rank", rank++);
            row.put("userId", u.getId());
            row.put("username", u.getUsername());
            row.put("highestScore", u.getHighestScore());
            row.put("apples", u.getApples());
            row.put("currentLevel", u.getCurrentLevel());
            rows.add(row);
        }
        return rows;
    }
}
