package com.knifehit.service;

import com.knifehit.entity.GameHistory;
import com.knifehit.entity.Level;
import com.knifehit.entity.User;
import com.knifehit.entity.World;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.GameHistoryRepository;
import com.knifehit.repository.LevelRepository;
import com.knifehit.repository.UserRepository;
import com.knifehit.repository.WorldRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final WorldRepository worldRepository;
    private final LevelRepository levelRepository;
    private final GameHistoryRepository historyRepository;
    private final RewardService rewardService;

    public AdminService(
            UserRepository userRepository,
            WorldRepository worldRepository,
            LevelRepository levelRepository,
            GameHistoryRepository historyRepository,
            RewardService rewardService
    ) {
        this.userRepository = userRepository;
        this.worldRepository = worldRepository;
        this.levelRepository = levelRepository;
        this.historyRepository = historyRepository;
        this.rewardService = rewardService;
    }

    public Map<String, Object> getDashboard() {
        long totalPlayers = userRepository.count();
        long activePlayers = userRepository.findAll().stream().filter(User::isActive).count();
        List<GameHistory> histories = historyRepository.findAll();
        long totalGames = histories.size();
        long wins = histories.stream().filter(h -> "COMPLETED".equals(h.getStatus())).count();
        long fails = histories.stream().filter(h -> "FAILED".equals(h.getStatus())).count();
        long totalApples = histories.stream().mapToLong(GameHistory::getCollectedApples).sum();
        double rate = totalGames == 0 ? 0.0 : Math.round((wins * 1000.0) / totalGames) / 10.0;

        return Map.of(
                "totalPlayers", totalPlayers,
                "activePlayers", activePlayers,
                "totalGames", totalGames,
                "successfulLevels", wins,
                "failedLevels", fails,
                "averageCompletionRate", rate,
                "totalApplesCollected", totalApples,
                "totalWorlds", worldRepository.count(),
                "totalLevels", levelRepository.count()
        );
    }

    public List<User> getUsers() { return userRepository.findAll(); }

    public User toggleUser(String userId, boolean active) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"));
        u.setActive(active);
        return userRepository.save(u);
    }

    public User grantCoins(String userId, long amount, String reason) {
        return rewardService.addCoins(userId, amount, "ADMIN_GRANT",
                reason != null && !reason.isBlank() ? reason : "Admin coin grant", null);
    }

    public List<World> getWorlds() { return worldRepository.findAll(); }
    public World saveWorld(World world) { return worldRepository.save(world); }
    public List<Level> getLevels() { return levelRepository.findAllByOrderByLevelNumberAsc(); }
    public Level saveLevel(Level level) { return levelRepository.save(level); }
    public void deleteLevel(String id) { levelRepository.deleteById(id); }
}
