package com.playverse.liquidsort.service;

import com.playverse.liquidsort.document.LiquidSortLevel;
import com.playverse.liquidsort.engine.LiquidSortEngine;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class LiquidSortPuzzleGenerator {

    public static final List<String> PALETTE = List.of(
        "RED", "BLUE", "YELLOW", "GREEN",
        "PURPLE", "PINK", "ORANGE", "CYAN",
        "LIME", "TEAL", "CORAL", "INDIGO"
    );

    private final LiquidSortEngine engine;

    public LiquidSortPuzzleGenerator(LiquidSortEngine engine) {
        this.engine = engine;
    }

    public LiquidSortLevel generateLevel(int levelNumber) {
        String difficulty = resolveDifficulty(levelNumber);
        int colorCount = resolveColorCount(levelNumber);
        int emptyBottles = 2;
        int bottleCount = colorCount + emptyBottles;

        Random random = new Random(levelNumber * 9973L + 31L);
        List<List<String>> config = generateSolvableConfiguration(colorCount, emptyBottles, random);

        LiquidSortLevel level = new LiquidSortLevel();
        level.setLevelNumber(levelNumber);
        level.setDifficulty(difficulty);
        level.setColorCount(colorCount);
        level.setEmptyBottleCount(emptyBottles);
        level.setBottleCount(bottleCount);
        level.setInitialConfiguration(config);
        level.setRewardDiamonds(10L + (levelNumber / 5L) * 2L);
        level.setMoveLimit(levelNumber >= 51 ? colorCount * 5 + 8 : null);
        level.setActive(true);
        return level;
    }

    public List<List<String>> generateSolvableConfiguration(int colorCount, int emptyBottles, Random random) {
        for (int attempt = 0; attempt < 50; attempt++) {
            List<List<String>> state = new ArrayList<>();
            for (int c = 0; c < colorCount; c++) {
                String color = PALETTE.get(c % PALETTE.size());
                state.add(new ArrayList<>(List.of(color, color, color, color)));
            }
            for (int e = 0; e < emptyBottles; e++) {
                state.add(new ArrayList<>());
            }

            List<String> pool = new ArrayList<>(colorCount * LiquidSortEngine.BOTTLE_CAPACITY);
            for (int c = 0; c < colorCount; c++) {
                String color = PALETTE.get(c % PALETTE.size());
                for (int u = 0; u < LiquidSortEngine.BOTTLE_CAPACITY; u++) {
                    pool.add(color);
                }
            }
            Collections.shuffle(pool, random);

            for (int c = 0; c < colorCount; c++) {
                List<String> bottle = new ArrayList<>(LiquidSortEngine.BOTTLE_CAPACITY);
                for (int u = 0; u < LiquidSortEngine.BOTTLE_CAPACITY; u++) {
                    bottle.add(pool.get(c * LiquidSortEngine.BOTTLE_CAPACITY + u));
                }
                state.set(c, bottle);
            }

            boolean anyAlreadySolved = false;
            for (int c = 0; c < colorCount; c++) {
                if (engine.isUniformBottle(state.get(c))) {
                    anyAlreadySolved = true;
                    break;
                }
            }
            if (!anyAlreadySolved && !engine.isSolved(state) && engine.isSolvable(state)) {
                return state;
            }
        }

        List<List<String>> fallback = new ArrayList<>();
        for (int c = 0; c < colorCount; c++) {
            String color = PALETTE.get(c % PALETTE.size());
            fallback.add(new ArrayList<>(List.of(color, color, color, color)));
        }
        for (int e = 0; e < emptyBottles; e++) {
            fallback.add(new ArrayList<>());
        }
        for (int c = 0; c < colorCount; c++) {
            int next = (c + 1) % colorCount;
            String tmp = fallback.get(c).remove(LiquidSortEngine.BOTTLE_CAPACITY - 1);
            String tmp2 = fallback.get(next).remove(LiquidSortEngine.BOTTLE_CAPACITY - 1);
            fallback.get(c).add(tmp2);
            fallback.get(next).add(tmp);
        }
        return fallback;
    }

    public String resolveDifficulty(int levelNumber) {
        if (levelNumber <= 20) return "Beginner";
        if (levelNumber <= 50) return "Easy";
        if (levelNumber <= 100) return "Medium";
        if (levelNumber <= 150) return "Hard";
        if (levelNumber <= 220) return "Expert";
        return "Master";
    }

    public int resolveColorCount(int levelNumber) {
        if (levelNumber == 1) return 3;
        if (levelNumber == 2) return 4;
        if (levelNumber <= 20) return 4 + (levelNumber > 10 ? 1 : 0);
        if (levelNumber <= 50) return 5 + (levelNumber > 35 ? 1 : 0);
        if (levelNumber <= 100) return 6 + (levelNumber > 75 ? 1 : 0);
        if (levelNumber <= 150) return 7 + (levelNumber > 125 ? 1 : 0);
        if (levelNumber <= 220) return 8 + (levelNumber > 185 ? 1 : 0);
        return 9 + (levelNumber > 260 ? 1 : 0);
    }
}
