package com.playverse.arrowpuzzle.engine;

import com.playverse.arrowpuzzle.document.ArrowItem;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ArrowPuzzleEngine {

    public record MoveEvaluation(
        boolean escaped,
        String collidedArrowId,
        int[] collisionCell
    ) {}

    public MoveEvaluation evaluateMove(ArrowItem target, List<ArrowItem> allArrows, int width, int height) {
        if (target == null || !"ACTIVE".equals(target.getStatus())) {
            return new MoveEvaluation(false, null, null);
        }

        Map<String, String> occupied = new HashMap<>();
        for (ArrowItem a : allArrows) {
            if (!"ACTIVE".equals(a.getStatus()) || a.getId().equals(target.getId())) continue;
            for (int[] cell : a.getPath()) {
                occupied.put(cell[0] + "," + cell[1], a.getId());
            }
        }

        int[] head = target.head();
        int dx = 0;
        int dy = 0;
        switch (target.getDirection()) {
            case "UP" -> dy = -1;
            case "DOWN" -> dy = 1;
            case "LEFT" -> dx = -1;
            case "RIGHT" -> dx = 1;
            default -> throw new IllegalArgumentException("Invalid direction: " + target.getDirection());
        }

        int x = head[0] + dx;
        int y = head[1] + dy;
        while (x >= 0 && x < width && y >= 0 && y < height) {
            String blocker = occupied.get(x + "," + y);
            if (blocker != null) {
                return new MoveEvaluation(false, blocker, new int[]{x, y});
            }
            x += dx;
            y += dy;
        }

        return new MoveEvaluation(true, null, null);
    }

    public boolean isSolvable(List<ArrowItem> initialArrows, int width, int height) {
        List<ArrowItem> sim = new ArrayList<>();
        for (ArrowItem a : initialArrows) {
            sim.add(new ArrowItem(a.getId(), a.getDirection(), a.getPath()));
        }

        boolean progress = true;
        while (progress) {
            progress = false;
            for (ArrowItem a : sim) {
                if (!"ACTIVE".equals(a.getStatus())) continue;
                if (evaluateMove(a, sim, width, height).escaped()) {
                    a.setStatus("REMOVED");
                    progress = true;
                }
            }
        }
        return sim.stream().allMatch(a -> "REMOVED".equals(a.getStatus()));
    }

    public Optional<String> findHintArrowId(List<ArrowItem> arrows, int width, int height) {
        for (ArrowItem a : arrows) {
            if ("ACTIVE".equals(a.getStatus()) && evaluateMove(a, arrows, width, height).escaped()) {
                return Optional.of(a.getId());
            }
        }
        return Optional.empty();
    }
}
