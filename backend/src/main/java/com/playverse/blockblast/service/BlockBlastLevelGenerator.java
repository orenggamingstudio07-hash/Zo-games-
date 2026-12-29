package com.playverse.blockblast.service;

import com.playverse.blockblast.document.BlockBlastLevel;
import com.playverse.blockblast.engine.BlockBlastEngine;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;

@Service
public class BlockBlastLevelGenerator {

    public static final int TOTAL_LEVELS = 300;

    private final BlockBlastEngine engine;

    public BlockBlastLevelGenerator(BlockBlastEngine engine) {
        this.engine = engine;
    }

    public BlockBlastLevel generateLevel(int levelNumber) {
        String difficulty = resolveDifficulty(levelNumber);
        int diamondTarget = resolveDiamondTarget(levelNumber);
        List<String> shapes = resolveShapes(levelNumber);

        List<List<BlockBlastLevel.CellData>> board = engine.createEmptyBoard();
        Random random = new Random(levelNumber * 6133L + 19L);

        int prefilled = Math.min(14, 2 + (levelNumber / 15));
        int seededDiamonds = 0;
        for (int i = 0; i < prefilled; i++) {
            int r = random.nextInt(BlockBlastEngine.BOARD_SIZE);
            int c = random.nextInt(BlockBlastEngine.BOARD_SIZE);
            if (!board.get(r).get(c).isOccupied()) {
                boolean hasDiamond = seededDiamonds < 2 && i % 4 == 0;
                if (hasDiamond) seededDiamonds++;
                String color = List.of("PURPLE", "RED", "YELLOW", "BLUE").get(random.nextInt(4));
                board.get(r).set(c, new BlockBlastLevel.CellData(true, color, hasDiamond));
            }
        }

        BlockBlastLevel level = new BlockBlastLevel();
        level.setLevelNumber(levelNumber);
        level.setDifficulty(difficulty);
        level.setBoardSize(BlockBlastEngine.BOARD_SIZE);
        level.setInitialBoard(board);
        level.setDiamondTarget(diamondTarget);
        level.setAvailableShapes(shapes);
        level.setRewardDiamonds(5L + (levelNumber / 25L) * 2L);
        level.setActive(true);
        return level;
    }

    public String resolveDifficulty(int levelNumber) {
        if (levelNumber <= 20) return "Beginner";
        if (levelNumber <= 50) return "Easy-Medium";
        if (levelNumber <= 100) return "Medium";
        if (levelNumber <= 200) return "Hard";
        return "Expert";
    }

    private int resolveDiamondTarget(int levelNumber) {
        if (levelNumber <= 20) return 5 + (levelNumber / 5);
        if (levelNumber <= 50) return 8 + (levelNumber - 20) / 6;
        if (levelNumber <= 100) return 12 + (levelNumber - 50) / 10;
        if (levelNumber <= 200) return 16 + (levelNumber - 100) / 20;
        return 20 + (levelNumber - 200) / 25;
    }

    private List<String> resolveShapes(int levelNumber) {
        if (levelNumber <= 20) {
            return List.of("SINGLE", "H2", "V2", "H3", "V3", "SQUARE_2X2", "L_SHAPE");
        }
        if (levelNumber <= 50) {
            return List.of("SINGLE", "H2", "V2", "H3", "V3", "SQUARE_2X2", "L_SHAPE", "REV_L", "T_SHAPE");
        }
        return List.of("SINGLE", "H2", "V2", "H3", "V3", "SQUARE_2X2", "L_SHAPE", "L_BIG", "REV_L", "T_SHAPE", "Z_SHAPE", "REV_Z", "H4", "V4");
    }
}
