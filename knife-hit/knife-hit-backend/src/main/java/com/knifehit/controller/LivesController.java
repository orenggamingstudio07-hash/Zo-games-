package com.knifehit.controller;

import com.knifehit.service.LivesService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/lives")
public class LivesController {

    private final LivesService livesService;

    public LivesController(LivesService livesService) {
        this.livesService = livesService;
    }

    @GetMapping
    public Map<String, Object> get(Authentication auth) {
        return livesService.getLives(auth.getName());
    }

    @PostMapping("/claim")
    public Map<String, Object> claim(Authentication auth) {
        return livesService.claimOrRefillLives(auth.getName(), false);
    }

    @PostMapping("/regenerate")
    public Map<String, Object> regenerate(Authentication auth) {
        return livesService.claimOrRefillLives(auth.getName(), true);
    }
}
