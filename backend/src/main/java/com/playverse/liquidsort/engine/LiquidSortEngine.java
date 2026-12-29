package com.playverse.liquidsort.engine;

import com.playverse.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class LiquidSortEngine {

    public static final int BOTTLE_CAPACITY = 4;

    public record PourResult(
        List<List<String>> newState,
        String color,
        int amountTransferred,
        boolean solved
    ) {}

    public record HintMove(int fromBottle, int toBottle, String color) {}

    public boolean canPour(List<List<String>> state, int fromIdx, int toIdx) {
        if (state == null || fromIdx < 0 || toIdx < 0 || fromIdx >= state.size() || toIdx >= state.size()) {
            return false;
        }
        if (fromIdx == toIdx) return false;
        List<String> source = state.get(fromIdx);
        List<String> dest = state.get(toIdx);
        if (source.isEmpty() || dest.size() >= BOTTLE_CAPACITY) return false;
        if (dest.isEmpty()) return true;
        return source.get(source.size() - 1).equals(dest.get(dest.size() - 1));
    }

    public int countTopGroup(List<String> bottle) {
        if (bottle == null || bottle.isEmpty()) return 0;
        String top = bottle.get(bottle.size() - 1);
        int count = 0;
        for (int i = bottle.size() - 1; i >= 0; i--) {
            if (bottle.get(i).equals(top)) count++;
            else break;
        }
        return count;
    }

    public PourResult pour(List<List<String>> state, int fromIdx, int toIdx) {
        if (!canPour(state, fromIdx, toIdx)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_POUR",
                "Cannot pour from bottle " + (fromIdx + 1) + " to bottle " + (toIdx + 1));
        }

        List<List<String>> nextState = deepCopy(state);
        List<String> source = nextState.get(fromIdx);
        List<String> dest = nextState.get(toIdx);

        String topColor = source.get(source.size() - 1);
        int contiguousCount = countTopGroup(source);
        int availableSpace = BOTTLE_CAPACITY - dest.size();
        int transferAmount = Math.min(contiguousCount, availableSpace);

        for (int i = 0; i < transferAmount; i++) {
            dest.add(source.remove(source.size() - 1));
        }

        return new PourResult(nextState, topColor, transferAmount, isSolved(nextState));
    }

    public boolean isSolved(List<List<String>> state) {
        if (state == null || state.isEmpty()) return false;
        boolean hasNonEmpty = false;
        for (List<String> bottle : state) {
            if (bottle.isEmpty()) continue;
            hasNonEmpty = true;
            if (bottle.size() != BOTTLE_CAPACITY) return false;
            String first = bottle.get(0);
            for (String unit : bottle) {
                if (!first.equals(unit)) return false;
            }
        }
        return hasNonEmpty;
    }

    public boolean isUniformBottle(List<String> bottle) {
        if (bottle.isEmpty()) return false;
        String first = bottle.get(0);
        for (String c : bottle) {
            if (!first.equals(c)) return false;
        }
        return true;
    }

    public HintMove findHint(List<List<String>> state) {
        List<HintMove> solutionPath = solvePath(state, 4000);
        if (solutionPath != null && !solutionPath.isEmpty()) {
            return solutionPath.get(0);
        }

        for (int i = 0; i < state.size(); i++) {
            List<String> src = state.get(i);
            if (src.isEmpty() || (isUniformBottle(src) && src.size() == BOTTLE_CAPACITY)) continue;
            for (int j = 0; j < state.size(); j++) {
                if (i == j) continue;
                List<String> dst = state.get(j);
                if (!dst.isEmpty() && canPour(state, i, j)) {
                    return new HintMove(i, j, src.get(src.size() - 1));
                }
            }
        }

        for (int i = 0; i < state.size(); i++) {
            List<String> src = state.get(i);
            if (src.isEmpty() || isUniformBottle(src)) continue;
            for (int j = 0; j < state.size(); j++) {
                if (state.get(j).isEmpty() && canPour(state, i, j)) {
                    return new HintMove(i, j, src.get(src.size() - 1));
                }
            }
        }
        return null;
    }

    public boolean isSolvable(List<List<String>> state) {
        return solvePath(state, 8000) != null;
    }

    public List<HintMove> solvePath(List<List<String>> initialState, int maxVisitedStates) {
        if (isSolved(initialState)) return List.of();
        record Node(List<List<String>> state, List<HintMove> path) {}

        Deque<Node> stack = new ArrayDeque<>();
        Set<String> visited = new HashSet<>();
        stack.push(new Node(deepCopy(initialState), List.of()));
        visited.add(canonicalKey(initialState));

        while (!stack.isEmpty() && visited.size() < maxVisitedStates) {
            Node current = stack.pop();
            List<List<String>> currState = current.state();
            for (HintMove move : generateOrderedMoves(currState)) {
                PourResult res = pour(currState, move.fromBottle(), move.toBottle());
                if (res.solved()) {
                    List<HintMove> fullPath = new ArrayList<>(current.path());
                    fullPath.add(move);
                    return fullPath;
                }
                String key = canonicalKey(res.newState());
                if (visited.add(key)) {
                    List<HintMove> nextPath = new ArrayList<>(current.path());
                    nextPath.add(move);
                    stack.push(new Node(res.newState(), nextPath));
                }
            }
        }
        return null;
    }

    private List<HintMove> generateOrderedMoves(List<List<String>> state) {
        List<HintMove> mergeMoves = new ArrayList<>();
        List<HintMove> emptyMoves = new ArrayList<>();
        boolean usedEmptyDest = false;

        for (int i = 0; i < state.size(); i++) {
            List<String> src = state.get(i);
            if (src.isEmpty()) continue;
            if (isUniformBottle(src) && src.size() == BOTTLE_CAPACITY) continue;

            for (int j = 0; j < state.size(); j++) {
                if (!canPour(state, i, j)) continue;
                List<String> dst = state.get(j);
                String color = src.get(src.size() - 1);
                if (dst.isEmpty()) {
                    if (!isUniformBottle(src) && !usedEmptyDest) {
                        emptyMoves.add(new HintMove(i, j, color));
                        usedEmptyDest = true;
                    }
                } else {
                    int topGroup = countTopGroup(src);
                    if (dst.size() + topGroup <= BOTTLE_CAPACITY || topGroup < src.size()) {
                        mergeMoves.add(new HintMove(i, j, color));
                    }
                }
            }
        }
        List<HintMove> ordered = new ArrayList<>(emptyMoves);
        ordered.addAll(mergeMoves);
        return ordered;
    }

    public List<List<String>> shuffleRemaining(List<List<String>> state, Random random) {
        List<List<String>> copy = deepCopy(state);
        List<Integer> shuffleIndices = new ArrayList<>();
        List<String> pool = new ArrayList<>();

        for (int i = 0; i < copy.size(); i++) {
            List<String> b = copy.get(i);
            if (b.isEmpty()) continue;
            if (isUniformBottle(b) && b.size() == BOTTLE_CAPACITY) continue;
            shuffleIndices.add(i);
            pool.addAll(b);
        }

        if (shuffleIndices.size() <= 1) return copy;

        for (int attempt = 0; attempt < 25; attempt++) {
            Collections.shuffle(pool, random);
            List<List<String>> candidate = deepCopy(copy);
            int cursor = 0;
            for (int idx : shuffleIndices) {
                int originalSize = copy.get(idx).size();
                List<String> newBottle = new ArrayList<>(originalSize);
                for (int k = 0; k < originalSize; k++) {
                    newBottle.add(pool.get(cursor++));
                }
                candidate.set(idx, newBottle);
            }
            if (!isSolved(candidate) && isSolvable(candidate)) return candidate;
        }
        return copy;
    }

    private String canonicalKey(List<List<String>> state) {
        List<String> parts = new ArrayList<>(state.size());
        for (List<String> bottle : state) {
            parts.add(String.join(",", bottle));
        }
        Collections.sort(parts);
        return String.join("|", parts);
    }

    public List<List<String>> deepCopy(List<List<String>> state) {
        List<List<String>> copy = new ArrayList<>(state.size());
        for (List<String> bottle : state) {
            copy.add(new ArrayList<>(bottle));
        }
        return copy;
    }
}
