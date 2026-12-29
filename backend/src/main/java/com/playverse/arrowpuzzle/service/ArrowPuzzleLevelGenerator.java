package com.playverse.arrowpuzzle.service;

import com.playverse.arrowpuzzle.document.ArrowItem;
import com.playverse.arrowpuzzle.document.ArrowPuzzleLevel;
import com.playverse.arrowpuzzle.engine.ArrowPuzzleEngine;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

@Service
public class ArrowPuzzleLevelGenerator {

    public static final int TOTAL_LEVELS = 55;

    private final ArrowPuzzleEngine engine;

    public ArrowPuzzleLevelGenerator(ArrowPuzzleEngine engine) {
        this.engine = engine;
    }

    public String difficultyForLevel(int levelNumber) {
        if (levelNumber <= 2) return "EASY";
        if (levelNumber <= 10) return "MEDIUM";
        if (levelNumber <= 30) return "HARD";
        if (levelNumber <= 50) return "EXPERT";
        return "ADVANCED";
    }

    public ArrowPuzzleLevel generateLevel(int levelNumber) {
        Random rng = new Random(10007L * levelNumber + 42L);
        int width = levelNumber <= 2 ? 6 : (levelNumber <= 10 ? 7 : (levelNumber <= 30 ? 8 : 9));
        int height = width;
        int targetArrows = Math.min(4 + levelNumber / 2, (width * height) / 3);

        List<ArrowItem> arrows = buildSolvablePuzzle(width, height, targetArrows, rng);

        ArrowPuzzleLevel level = new ArrowPuzzleLevel();
        level.setLevelNumber(levelNumber);
        level.setDifficulty(difficultyForLevel(levelNumber));
        level.setGridWidth(width);
        level.setGridHeight(height);
        level.setArrowCount(arrows.size());
        level.setPuzzleConfiguration(arrows);
        level.setInitialLives(3);
        level.setMaxMoves(arrows.size() + 5);
        level.setActive(true);
        level.setCreatedAt(Instant.now());
        return level;
    }

    private List<ArrowItem> buildSolvablePuzzle(int w, int h, int targetCount, Random rng) {
        for (int attempt = 0; attempt < 40; attempt++) {
            List<ArrowItem> placed = new ArrayList<>();
            boolean[][] used = new boolean[w][h];
            String[] dirs = {"UP", "DOWN", "LEFT", "RIGHT"};

            for (int n = 0; n < targetCount * 4 && placed.size() < targetCount; n++) {
                String dir = dirs[rng.nextInt(dirs.length)];
                int hx = rng.nextInt(w);
                int hy = rng.nextInt(h);
                if (used[hx][hy]) continue;

                List<int[]> path = buildPathEndingAt(hx, hy, dir, w, h, used, rng);
                if (path.size() < 2) continue;

                ArrowItem candidate = new ArrowItem("A" + (placed.size() + 1), dir, path);
                placed.add(candidate);

                if (engine.isSolvable(placed, w, h)) {
                    for (int[] c : path) used[c[0]][c[1]] = true;
                } else {
                    placed.remove(placed.size() - 1);
                }
            }

            if (placed.size() >= Math.min(4, targetCount) && engine.isSolvable(placed, w, h)) {
                return placed;
            }
        }
        return List.of(
            new ArrowItem("A1", "RIGHT", List.of(new int[]{1, 1}, new int[]{2, 1})),
            new ArrowItem("A2", "DOWN", List.of(new int[]{3, 1}, new int[]{3, 2})),
            new ArrowItem("A3", "LEFT", List.of(new int[]{2, 3}, new int[]{1, 3})),
            new ArrowItem("A4", "UP", List.of(new int[]{4, 3}, new int[]{4, 2}))
        );
    }

    private List<int[]> buildPathEndingAt(int hx, int hy, String dir, int w, int h, boolean[][] used, Random rng) {
        int bdx = 0;
        int bdy = 0;
        switch (dir) {
            case "UP" -> bdy = 1;
            case "DOWN" -> bdy = -1;
            case "LEFT" -> bdx = 1;
            case "RIGHT" -> bdx = -1;
            default -> throw new IllegalArgumentException("Invalid direction: " + dir);
        }
        int midX = hx + bdx;
        int midY = hy + bdy;
        if (midX < 0 || midX >= w || midY < 0 || midY >= h || used[midX][midY]) {
            return List.of();
        }

        List<int[]> rev = new ArrayList<>();
        rev.add(new int[]{hx, hy});
        rev.add(new int[]{midX, midY});

        int[] perp = (bdx == 0) ? new int[]{-1, 0, 1, 0} : new int[]{0, -1, 0, 1};
        int choice = rng.nextInt(3);
        int tx = choice == 0 ? midX + bdx : midX + perp[choice == 1 ? 0 : 2];
        int ty = choice == 0 ? midY + bdy : midY + perp[choice == 1 ? 1 : 3];
        if (tx >= 0 && tx < w && ty >= 0 && ty < h && !used[tx][ty] && !(tx == hx && ty == hy)) {
            rev.add(new int[]{tx, ty});
        }

        Collections.reverse(rev);
        return rev;
    }
}
