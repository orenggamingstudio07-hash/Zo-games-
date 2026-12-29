package com.knifehit.config;

import com.knifehit.entity.*;
import com.knifehit.repository.*;
import com.knifehit.util.KnifeHitLevelGenerator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private final WorldRepository worldRepository;
    private final LevelRepository levelRepository;
    private final UserRepository userRepository;
    private final PlayerProgressRepository progressRepository;
    private final PowerUpsRepository powerUpsRepository;
    private final KnifeHitLevelGenerator generator;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin-email:admin@knifehit.app}")
    private String adminEmail;

    @Value("${app.seed.admin-password:Admin@12345}")
    private String adminPassword;

    public DataSeeder(
            WorldRepository worldRepository,
            LevelRepository levelRepository,
            UserRepository userRepository,
            PlayerProgressRepository progressRepository,
            PowerUpsRepository powerUpsRepository,
            KnifeHitLevelGenerator generator,
            PasswordEncoder passwordEncoder
    ) {
        this.worldRepository = worldRepository;
        this.levelRepository = levelRepository;
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
        this.powerUpsRepository = powerUpsRepository;
        this.generator = generator;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Map<Integer, String> worldIds = seedWorlds();
        seedLevels(worldIds);
        seedAdmin();
    }

    private Map<Integer, String> seedWorlds() {
        List<World> defs = List.of(
                makeWorld(1, "LUMBER CAMP", "FOREST", "WOOD"),
                makeWorld(2, "DESERT CANYON", "DESERT", "SANDSTONE"),
                makeWorld(3, "FROZEN PEAKS", "FROZEN", "ICE"),
                makeWorld(4, "VOLCANO CORE", "VOLCANO", "OBSIDIAN"),
                makeWorld(5, "COSMIC ORBIT", "SPACE", "CYBER")
        );
        Map<Integer, String> map = new HashMap<>();
        for (World w : defs) {
            World saved = worldRepository.findByWorldNumber(w.getWorldNumber())
                    .orElseGet(() -> worldRepository.save(w));
            map.put(saved.getWorldNumber(), saved.getId());
        }
        return map;
    }

    private World makeWorld(int num, String name, String bg, String target) {
        World w = new World();
        w.setWorldNumber(num);
        w.setWorldName(name);
        w.setBackgroundTheme(bg);
        w.setTargetTheme(target);
        w.setTotalLevels(20);
        return w;
    }

    private void seedLevels(Map<Integer, String> worldIds) {
        List<Level> batch = new ArrayList<>();
        for (int i = 1; i <= 100; i++) {
            int wNum = ((i - 1) / 20) + 1;
            var existingOpt = levelRepository.findByLevelNumber(i);
            if (existingOpt.isEmpty()) {
                batch.add(generator.generateLevel(i, worldIds.get(wNum)));
            } else {
                Level existing = existingOpt.get();
                if (existing.getChallengeNote() == null) {
                    Level updated = generator.generateLevel(i, worldIds.get(wNum));
                    updated.setId(existing.getId());
                    batch.add(updated);
                }
            }
        }
        if (!batch.isEmpty()) {
            levelRepository.saveAll(batch);
        }
    }

    private void seedAdmin() {
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole("ADMIN");
            admin.setCoins(10000L);
            admin = userRepository.save(admin);

            PlayerProgress progress = new PlayerProgress();
            progress.setUserId(admin.getId());
            progressRepository.save(progress);

            PowerUps pu = new PowerUps();
            pu.setUserId(admin.getId());
            powerUpsRepository.save(pu);
        }
    }
}
