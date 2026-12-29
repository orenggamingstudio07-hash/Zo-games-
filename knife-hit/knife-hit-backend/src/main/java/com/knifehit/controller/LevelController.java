package com.knifehit.controller;

import com.knifehit.entity.Level;
import com.knifehit.service.LevelService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/levels")
public class LevelController {

    private final LevelService levelService;

    public LevelController(LevelService levelService) {
        this.levelService = levelService;
    }

    @GetMapping("/{levelNumber}")
    public Level one(@PathVariable int levelNumber) {
        return levelService.getLevel(levelNumber);
    }

    @GetMapping("/unlocked")
    public Map<String, Object> unlocked(Authentication auth) {
        return levelService.getUnlocked(auth.getName());
    }
}
