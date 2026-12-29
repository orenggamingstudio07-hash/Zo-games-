package com.playverse.spiralbounce.service;

import com.playverse.spiralbounce.document.SpiralBounceLevel;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class SpiralBounceLevelGenerator {

    public static final int TOTAL_LEVELS = 100;

    private static final List<String> PALETTES = List.of(
        "CYAN_TURQUOISE", "PURPLE_PINK", "BLUE_ORANGE", "YELLOW_CYAN"
    );

    public SpiralBounceLevel generateLevel(int levelNumber) {
        String difficulty = resolveDifficulty(levelNumber);
        int platformCount = resolvePlatformCount(levelNumber);
        double floorSpacing = 3.2;
        double towerHeight = platformCount * floorSpacing;

        double gapAngleSize = resolveGapSize(levelNumber);
        int dangerCount = resolveDangerCount(levelNumber);
        double ballSpeed = 1.0 + Math.min(1.2, levelNumber * 0.012);
        double rotationSpeed = (levelNumber >= 15) ? Math.min(1.4, (levelNumber - 10) * 0.015) : 0.0;

        Random random = new Random(levelNumber * 7919L + 17L);
        List<SpiralBounceLevel.PlatformConfig> platforms = new ArrayList<>(platformCount);

        double currentGapAngle = random.nextDouble() * Math.PI * 2.0;

        for (int i = 0; i < platformCount; i++) {
            SpiralBounceLevel.PlatformConfig pc = new SpiralBounceLevel.PlatformConfig();
            pc.setFloorIndex(i);
            pc.setYPosition((platformCount - i) * floorSpacing);

            if (i == 0) {
                pc.setGapStartAngle(0.6);
                pc.setGapAngleSize(Math.max(gapAngleSize, 1.3));
                pc.setDangerZones(List.of());
            } else {
                currentGapAngle = (currentGapAngle + 0.65 + random.nextDouble() * 1.4) % (Math.PI * 2.0);
                pc.setGapStartAngle(round3(currentGapAngle));
                pc.setGapAngleSize(round3(gapAngleSize));

                List<SpiralBounceLevel.DangerSegment> dangers = new ArrayList<>();
                double safeArc = (Math.PI * 2.0) - gapAngleSize;
                if (dangerCount > 0 && safeArc > 0.9) {
                    double dangerSize = Math.min(0.65, safeArc / (dangerCount * 2.6));
                    for (int d = 0; d < dangerCount; d++) {
                        double offsetFromGap = gapAngleSize + 0.35 + d * (safeArc / (dangerCount + 0.4));
                        if (offsetFromGap + dangerSize < Math.PI * 2.0 - 0.25) {
                            double start = (currentGapAngle + offsetFromGap) % (Math.PI * 2.0);
                            dangers.add(new SpiralBounceLevel.DangerSegment(round3(start), round3(dangerSize)));
                        }
                    }
                }
                pc.setDangerZones(dangers);
            }
            pc.setColorPalette(PALETTES.get((levelNumber + i) % PALETTES.size()));
            platforms.add(pc);
        }

        SpiralBounceLevel level = new SpiralBounceLevel();
        level.setLevelNumber(levelNumber);
        level.setDifficulty(difficulty);
        level.setTowerHeight(round3(towerHeight));
        level.setPlatformCount(platformCount);
        level.setPlatformConfigurations(platforms);
        level.setBallSpeed(round3(ballSpeed));
        level.setRotationSpeed(round3(rotationSpeed));
        level.setRewardDiamonds(5L + (levelNumber / 15L) * 2L);
        level.setActive(true);
        return level;
    }

    public String resolveDifficulty(int levelNumber) {
        if (levelNumber <= 10) return "Easy";
        if (levelNumber <= 30) return "Medium";
        if (levelNumber <= 60) return "Hard";
        return "Expert";
    }

    public int resolvePlatformCount(int levelNumber) {
        if (levelNumber <= 10) return 10 + levelNumber;
        if (levelNumber <= 30) return 18 + (levelNumber - 10) / 2;
        if (levelNumber <= 60) return 26 + (levelNumber - 30) / 3;
        return 35 + Math.min(20, (levelNumber - 60) / 3);
    }

    private double resolveGapSize(int levelNumber) {
        if (levelNumber <= 10) return 1.35;
        if (levelNumber <= 30) return 1.12;
        if (levelNumber <= 60) return 0.92;
        return 0.78;
    }

    private int resolveDangerCount(int levelNumber) {
        if (levelNumber <= 5) return 0;
        if (levelNumber <= 15) return 1;
        if (levelNumber <= 40) return 2;
        if (levelNumber <= 75) return 3;
        return 4;
    }

    private double round3(double v) {
        return Math.round(v * 1000.0) / 1000.0;
    }
}
