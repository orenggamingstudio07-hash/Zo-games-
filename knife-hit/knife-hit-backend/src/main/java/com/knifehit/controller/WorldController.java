package com.knifehit.controller;

import com.knifehit.entity.Level;
import com.knifehit.entity.World;
import com.knifehit.service.LevelService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/worlds")
public class WorldController {

    private final LevelService levelService;

    public WorldController(LevelService levelService) {
        this.levelService = levelService;
    }

    @GetMapping
    public List<World> all() {
        return levelService.getWorlds();
    }

    @GetMapping("/{worldNumber}")
    public World one(@PathVariable int worldNumber) {
        return levelService.getWorld(worldNumber);
    }

    @GetMapping("/{worldNumber}/levels")
    public List<Level> levels(@PathVariable int worldNumber) {
        return levelService.getLevelsByWorld(worldNumber);
    }
}
