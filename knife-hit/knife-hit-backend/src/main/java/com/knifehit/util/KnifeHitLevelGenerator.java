package com.knifehit.util;

import com.knifehit.entity.Level;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
public class KnifeHitLevelGenerator {

    private static final double TWO_PI = Math.PI * 2.0;

    public Level generateLevel(int levelNumber, String worldId) {
        int worldNumber = ((levelNumber - 1) / 20) + 1;
        boolean boss = (levelNumber % 10 == 0);
        String difficulty = boss ? "Boss" : resolveDifficulty(levelNumber);

        int totalKnives = resolveKnives(levelNumber, boss);
        double speed = resolveSpeed(levelNumber, boss);
        String direction = resolveDirection(levelNumber, boss);
        String pattern = resolvePattern(levelNumber, boss);
        double targetSize = resolveTargetSize(levelNumber, boss);

        Random random = new Random(levelNumber * 5381L + 42L);
        List<Double> occupied = new ArrayList<>();
        List<Double> initialKnives = new ArrayList<>();
        List<Double> obstacles = new ArrayList<>();
        List<Double> apples = new ArrayList<>();

        // Pre-attached knives scale gradually from level 5+
        int preKnifeCount = resolvePreKnifeCount(levelNumber, boss);
        for (int i = 0; i < preKnifeCount; i++) {
            Double angle = pickFreeAngle(random, occupied, 0.30);
            if (angle != null) {
                initialKnives.add(angle);
                occupied.add(angle);
            }
        }

        // Obstacles (spikes) scale from level 8+
        int obstacleCount = resolveObstacleCount(levelNumber, boss);
        for (int i = 0; i < obstacleCount; i++) {
            Double angle = pickFreeAngle(random, occupied, 0.32);
            if (angle != null) {
                obstacles.add(angle);
                occupied.add(angle);
            }
        }

        // Apples (1 to 3) placed safely away from knives and spikes
        int appleCount = boss ? 3 : (levelNumber % 3 == 0 ? 2 : 1);
        for (int i = 0; i < appleCount; i++) {
            Double angle = pickFreeAngle(random, occupied, 0.24);
            if (angle != null) {
                apples.add(angle);
                occupied.add(angle);
            }
        }

        Level level = new Level();
        level.setWorldId(worldId);
        level.setWorldNumber(worldNumber);
        level.setLevelNumber(levelNumber);
        level.setTotalKnives(totalKnives);
        level.setRotationSpeed(round3(speed));
        level.setRotationDirection(direction);
        level.setRotationPattern(pattern);
        level.setInitialKnives(initialKnives);
        level.setObstacles(obstacles);
        level.setApplePositions(apples);
        level.setTargetSize(targetSize);
        level.setDifficulty(difficulty);
        level.setBoss(boss);
        level.setChallengeNote(buildChallengeNote(levelNumber, boss, pattern, targetSize, obstacleCount, preKnifeCount));
        level.setRewardCoins(boss ? 150L + levelNumber * 3L : 25L + levelNumber * 2L);
        level.setActive(true);
        return level;
    }

    private Double pickFreeAngle(Random random, List<Double> occupied, double minGap) {
        for (int attempt = 0; attempt < 80; attempt++) {
            double candidate = round3(random.nextDouble() * TWO_PI);
            if (isAngleClear(candidate, occupied, minGap)) {
                return candidate;
            }
        }
        return null;
    }

    private boolean isAngleClear(double candidate, List<Double> occupied, double minGap) {
        for (double existing : occupied) {
            double diff = Math.abs(candidate - existing);
            double dist = Math.min(diff, TWO_PI - diff);
            if (dist < minGap) {
                return false;
            }
        }
        return true;
    }

    private String resolveDifficulty(int lvl) {
        if (lvl <= 15) return "Easy";
        if (lvl <= 35) return "Medium";
        if (lvl <= 60) return "Hard";
        if (lvl <= 80) return "Very Hard";
        return "Expert";
    }

    private int resolveKnives(int lvl, boolean boss) {
        if (boss) return 10 + (lvl / 15);
        int base = 6 + (lvl - 1) / 14; // 6 at lvl 1 -> 13 at lvl 100
        int variation = (lvl % 3) - (lvl % 2); // -1, 0, +1, +2 per-level variety
        return Math.max(6, Math.min(16, base + variation));
    }

    private double resolveSpeed(int lvl, boolean boss) {
        double base = 1.15 + Math.min(2.15, lvl * 0.021);
        double wave = ((lvl % 5) - 2) * 0.08;
        return Math.max(1.05, boss ? base + 0.40 : base + wave);
    }

    private String resolveDirection(int lvl, boolean boss) {
        if (boss || (lvl >= 18 && lvl % 4 == 0)) return "ALTERNATING";
        return (lvl % 2 == 0) ? "ANTICLOCKWISE" : "CLOCKWISE";
    }

    private String resolvePattern(int lvl, boolean boss) {
        if (boss) {
            return (lvl >= 50) ? "CHAOS" : "WHIP_REVERSE";
        }
        if (lvl <= 4) return "STEADY";
        if (lvl <= 12) {
            return (lvl % 3 == 0) ? "PULSE" : "STEADY";
        }
        if (lvl <= 30) {
            String[] early = {"STEADY", "PULSE", "STOP_AND_GO", "ALTERNATING"};
            return early[lvl % early.length];
        }
        if (lvl <= 60) {
            String[] mid = {"PULSE", "STOP_AND_GO", "WHIP_REVERSE", "ALTERNATING", "STEADY"};
            return mid[lvl % mid.length];
        }
        String[] late = {"WHIP_REVERSE", "CHAOS", "STOP_AND_GO", "PULSE", "ALTERNATING"};
        return late[lvl % late.length];
    }

    private double resolveTargetSize(int lvl, boolean boss) {
        if (boss) return 110.0 - (lvl / 25.0);
        if (lvl >= 25 && lvl % 4 == 0) return Math.max(78.0, 90.0 - (lvl / 10.0));
        if (lvl >= 50 && lvl % 7 == 0) return 102.0; // larger log with more obstacles
        return 95.0;
    }

    private int resolvePreKnifeCount(int lvl, boolean boss) {
        if (boss) return Math.min(5, 2 + (lvl / 25));
        if (lvl < 5) return 0;
        if (lvl <= 15) return (lvl % 2 == 0) ? 1 : 0;
        if (lvl <= 35) return 1 + (lvl % 2);
        if (lvl <= 65) return 2 + (lvl % 3);
        return 3 + (lvl % 3);
    }

    private int resolveObstacleCount(int lvl, boolean boss) {
        if (boss) return Math.min(5, 1 + (lvl / 20));
        if (lvl < 8) return 0;
        if (lvl <= 20) return (lvl % 3 == 0) ? 1 : 0;
        if (lvl <= 45) return 1 + (lvl % 2);
        if (lvl <= 75) return 2 + (lvl % 2);
        return 2 + (lvl % 3);
    }

    private String buildChallengeNote(int lvl, boolean boss, String pattern, double targetSize, int obstacles, int preKnives) {
        if (boss) {
            return switch (lvl) {
                case 10 -> "Boss: Forest Guardian";
                case 20 -> "Boss: Timber King";
                case 30 -> "Boss: Sandstorm";
                case 40 -> "Boss: Canyon Titan";
                case 50 -> "Boss: Frostbite";
                case 60 -> "Boss: Glacier Core";
                case 70 -> "Boss: Magma Forge";
                case 80 -> "Boss: Obsidian Lord";
                case 90 -> "Boss: Nebula Pulse";
                case 100 -> "Final Boss: Cosmic Core";
                default -> "Boss Challenge";
            };
        }
        if (targetSize <= 86.0) return "Precision Target";
        return switch (pattern) {
            case "PULSE" -> "Pulse Surge";
            case "STOP_AND_GO" -> "Stop & Go";
            case "WHIP_REVERSE" -> "Reverse Whip";
            case "CHAOS" -> "Chaos Spin";
            case "ALTERNATING" -> "Alternating Spin";
            default -> obstacles >= 2 ? "Spike Trap" : (preKnives >= 2 ? "Crowded Log" : "Steady Spin");
        };
    }

    private double round3(double v) {
        return Math.round(v * 1000.0) / 1000.0;
    }
}
