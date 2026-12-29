package com.playverse.archery.service;

import com.playverse.archery.document.ArcheryLevel;
import com.playverse.archery.document.ArcheryLevel.BossPhaseConfig;
import com.playverse.archery.document.ArcheryLevel.TargetConfig;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ArcheryLevelConfigService {

    public static final int TOTAL_WORLD1_LEVELS = 10;

    public ArcheryLevel buildLevel(int levelNumber) {
        return switch (levelNumber) {
            case 1 -> level1();
            case 2 -> level2();
            case 3 -> level3();
            case 4 -> level4();
            case 5 -> level5();
            case 6 -> level6();
            case 7 -> level7();
            case 8 -> level8();
            case 9 -> level9();
            case 10 -> level10();
            default -> throw new IllegalArgumentException("Unsupported Archery level: " + levelNumber);
        };
    }

    private ArcheryLevel base(int num, String name, String diff, int arrows, String objType, int objVal, String objText, double wMin, double wMax, boolean wDyn, long reward, boolean boss) {
        ArcheryLevel l = new ArcheryLevel();
        l.setWorldId("WORLD_1");
        l.setWorldName("Green Forest");
        l.setLevelNumber(num);
        l.setName(name);
        l.setDifficulty(diff);
        l.setArrowCount(arrows);
        l.setObjectiveType(objType);
        l.setObjectiveValue(objVal);
        l.setObjectiveText(objText);
        l.setWindMin(wMin);
        l.setWindMax(wMax);
        l.setWindDynamic(wDyn);
        l.setRewardCoins(reward);
        l.setBoss(boss);
        l.setActive(true);
        return l;
    }

    private ArcheryLevel level1() {
        ArcheryLevel l = base(1, "First Shot", "Easy", 5, "HIT_ONCE", 1, "Hit the target once", 0, 0, false, 20L, false);
        l.setTargets(List.of(new TargetConfig("T1", 0.68, 0.56, 48, "STATIONARY", "NONE", 0, 0, 1)));
        return l;
    }

    private ArcheryLevel level2() {
        ArcheryLevel l = base(2, "Bullseye Training", "Easy", 6, "HIT_ALL_TARGETS", 2, "Hit both targets", 0, 0, false, 25L, false);
        l.setTargets(List.of(
            new TargetConfig("T1", 0.66, 0.40, 38, "STATIONARY", "NONE", 0, 0, 1),
            new TargetConfig("T2", 0.80, 0.64, 38, "STATIONARY", "NONE", 0, 0, 1)
        ));
        return l;
    }

    private ArcheryLevel level3() {
        ArcheryLevel l = base(3, "Distance Practice", "Easy", 6, "SCORE_TARGET", 150, "Score 150 points", 0, 0, false, 30L, false);
        l.setTargets(List.of(new TargetConfig("T1", 0.86, 0.54, 34, "STATIONARY", "NONE", 0, 0, 1)));
        return l;
    }

    private ArcheryLevel level4() {
        ArcheryLevel l = base(4, "Precision Shot", "Medium", 5, "BULLSEYE_HITS", 2, "Get 2 bullseye hits", 0, 0, false, 35L, false);
        l.setTargets(List.of(
            new TargetConfig("T1", 0.68, 0.44, 26, "STATIONARY", "NONE", 0, 0, 1),
            new TargetConfig("T2", 0.84, 0.60, 26, "STATIONARY", "NONE", 0, 0, 1)
        ));
        return l;
    }

    private ArcheryLevel level5() {
        ArcheryLevel l = base(5, "Moving Challenge", "Medium", 7, "HIT_COUNT", 3, "Hit the moving target 3 times", 0, 0, false, 40L, false);
        l.setTargets(List.of(new TargetConfig("T1", 0.74, 0.52, 34, "MOVING", "X", 95, 1.8, 1)));
        return l;
    }

    private ArcheryLevel level6() {
        ArcheryLevel l = base(6, "Double Target", "Medium", 6, "DESTROY_TARGETS", 2, "Destroy both wooden targets", 0, 0, false, 45L, false);
        l.setTargets(List.of(
            new TargetConfig("T1", 0.68, 0.42, 34, "BREAKABLE", "NONE", 0, 0, 1),
            new TargetConfig("T2", 0.82, 0.62, 34, "BREAKABLE", "NONE", 0, 0, 1)
        ));
        return l;
    }

    private ArcheryLevel level7() {
        ArcheryLevel l = base(7, "High Aim", "Hard", 6, "HIT_ALL_TARGETS", 2, "Hit both elevated targets", 0.5, 1.0, false, 50L, false);
        l.setTargets(List.of(
            new TargetConfig("T1", 0.66, 0.28, 32, "STATIONARY", "NONE", 0, 0, 1),
            new TargetConfig("T2", 0.84, 0.36, 30, "STATIONARY", "NONE", 0, 0, 1)
        ));
        return l;
    }

    private ArcheryLevel level8() {
        ArcheryLevel l = base(8, "Wind Challenge", "Hard", 7, "HIT_COUNT", 3, "Hit target 3 times in dynamic wind", 2.0, 4.0, true, 55L, false);
        l.setTargets(List.of(new TargetConfig("T1", 0.78, 0.50, 28, "STATIONARY", "NONE", 0, 0, 1)));
        return l;
    }

    private ArcheryLevel level9() {
        ArcheryLevel l = base(9, "Triple Precision", "Hard", 5, "HIT_ALL_TARGETS", 3, "Hit all 3 targets", 1.0, 1.5, false, 60L, false);
        l.setTargets(List.of(
            new TargetConfig("T1", 0.64, 0.34, 25, "STATIONARY", "NONE", 0, 0, 1),
            new TargetConfig("T2", 0.76, 0.56, 25, "STATIONARY", "NONE", 0, 0, 1),
            new TargetConfig("T3", 0.88, 0.40, 25, "STATIONARY", "NONE", 0, 0, 1)
        ));
        return l;
    }

    private ArcheryLevel level10() {
        ArcheryLevel l = base(10, "Forest Guardian Boss", "Boss", 12, "BOSS_3_PHASE", 8, "Defeat the 3-Phase Forest Guardian (8 hits)", 0, 3.5, true, 200L, true);
        l.setTargets(List.of(new TargetConfig("BOSS", 0.78, 0.48, 38, "MOVING", "Y", 90, 1.6, 8)));
        l.setBossPhases(List.of(
            new BossPhaseConfig(1, 3, 38, 0.0, 0.0, false),
            new BossPhaseConfig(2, 3, 32, 1.7, 2.0, true),
            new BossPhaseConfig(3, 2, 24, 2.6, 3.5, true)
        ));
        return l;
    }
}
