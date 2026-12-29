package com.knifehit.controller;

import com.knifehit.service.LeaderboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public List<Map<String, Object>> all() {
        return leaderboardService.getLeaderboard(50);
    }

    @GetMapping("/top-10")
    public List<Map<String, Object>> top10() {
        return leaderboardService.getLeaderboard(10);
    }
}
