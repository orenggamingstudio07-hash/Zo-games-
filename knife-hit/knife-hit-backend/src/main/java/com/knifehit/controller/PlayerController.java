package com.knifehit.controller;

import com.knifehit.service.PlayerService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/player")
public class PlayerController {

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    public record UpdateRequest(String username) {}

    @GetMapping("/profile")
    public Map<String, Object> profile(Authentication auth) {
        return playerService.getProfile(auth.getName());
    }

    @PutMapping("/profile")
    public Map<String, Object> update(Authentication auth, @RequestBody UpdateRequest req) {
        return playerService.updateProfile(auth.getName(), req.username());
    }

    @GetMapping("/progress")
    public Map<String, Object> progress(Authentication auth) {
        return playerService.getProfile(auth.getName());
    }

    @GetMapping("/statistics")
    public Map<String, Object> statistics(Authentication auth) {
        return playerService.getStatistics(auth.getName());
    }
}
