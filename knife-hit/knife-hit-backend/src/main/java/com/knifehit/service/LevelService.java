package com.knifehit.service;

import com.knifehit.entity.Level;
import com.knifehit.entity.PlayerProgress;
import com.knifehit.entity.World;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.LevelRepository;
import com.knifehit.repository.PlayerProgressRepository;
import com.knifehit.repository.WorldRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class LevelService {

    private final WorldRepository worldRepository;
    private final LevelRepository levelRepository;
    private final PlayerProgressRepository progressRepository;

    public LevelService(
            WorldRepository worldRepository,
            LevelRepository levelRepository,
            PlayerProgressRepository progressRepository
    ) {
        this.worldRepository = worldRepository;
        this.levelRepository = levelRepository;
        this.progressRepository = progressRepository;
    }

    public List<World> getWorlds() {
        return worldRepository.findByActiveTrueOrderByWorldNumberAsc();
    }

    public World getWorld(int worldNumber) {
        return worldRepository.findByWorldNumber(worldNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "WORLD_NOT_FOUND", "World not found"));
    }

    public List<Level> getLevelsByWorld(int worldNumber) {
        return levelRepository.findByWorldNumberAndActiveTrueOrderByLevelNumberAsc(worldNumber);
    }

    public Level getLevel(int levelNumber) {
        return levelRepository.findByLevelNumber(levelNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "LEVEL_NOT_FOUND", "Level not found"));
    }

    public Map<String, Object> getUnlocked(String userId) {
        PlayerProgress p = progressRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PROGRESS_NOT_FOUND", "Progress not found"));
        return Map.of(
                "currentWorld", p.getCurrentWorld(),
                "currentLevel", p.getCurrentLevel(),
                "highestUnlockedLevel", p.getHighestUnlockedLevel(),
                "completedLevels", p.getCompletedLevels()
        );
    }
}
