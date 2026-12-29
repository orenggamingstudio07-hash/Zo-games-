package com.knifehit;

import com.knifehit.entity.Level;
import com.knifehit.util.KnifeHitLevelGenerator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class KnifeHitLevelGeneratorTest {

    private final KnifeHitLevelGenerator generator = new KnifeHitLevelGenerator();

    @Test
    void generates100LevelsAcross5WorldsWithBossesEvery10Levels() {
        for (int i = 1; i <= 100; i++) {
            Level lvl = generator.generateLevel(i, "world-" + (((i - 1) / 20) + 1));
            assertEquals(i, lvl.getLevelNumber());
            assertTrue(lvl.getTotalKnives() >= 6);
            assertEquals(i % 10 == 0, lvl.isBoss());
        }
        assertEquals(1, generator.generateLevel(1, "w1").getWorldNumber());
        assertEquals(5, generator.generateLevel(100, "w5").getWorldNumber());
    }
}
