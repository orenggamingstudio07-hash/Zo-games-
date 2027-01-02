package com.playverse.poker.service;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PokerHandEvaluator {

    public record EvaluatedHand(
        int category,
        String label,
        List<Integer> tiebreakers,
        List<String> bestFiveCards
    ) implements Comparable<EvaluatedHand> {
        @Override
        public int compareTo(EvaluatedHand other) {
            if (this.category != other.category) {
                return Integer.compare(this.category, other.category);
            }
            int len = Math.min(this.tiebreakers.size(), other.tiebreakers.size());
            for (int i = 0; i < len; i++) {
                int cmp = Integer.compare(this.tiebreakers.get(i), other.tiebreakers.get(i));
                if (cmp != 0) return cmp;
            }
            return Integer.compare(this.tiebreakers.size(), other.tiebreakers.size());
        }
    }

    public static int parseRank(String card) {
        String r = card.substring(0, card.length() - 1).toUpperCase();
        return switch (r) {
            case "A" -> 14;
            case "K" -> 13;
            case "Q" -> 12;
            case "J" -> 11;
            default -> Integer.parseInt(r);
        };
    }

    public static char parseSuit(String card) {
        return Character.toUpperCase(card.charAt(card.length() - 1));
    }

    public EvaluatedHand evaluateBestHand(List<String> cards) {
        if (cards == null || cards.size() < 5) {
            throw new IllegalArgumentException("At least 5 cards are required to evaluate a Poker hand.");
        }
        int n = cards.size();
        EvaluatedHand best = null;
        for (int a = 0; a < n - 4; a++) {
            for (int b = a + 1; b < n - 3; b++) {
                for (int c = b + 1; c < n - 2; c++) {
                    for (int d = c + 1; d < n - 1; d++) {
                        for (int e = d + 1; e < n; e++) {
                            List<String> five = List.of(cards.get(a), cards.get(b), cards.get(c), cards.get(d), cards.get(e));
                            EvaluatedHand eval = evaluateFiveCards(five);
                            if (best == null || eval.compareTo(best) > 0) {
                                best = eval;
                            }
                        }
                    }
                }
            }
        }
        return best;
    }

    public EvaluatedHand evaluateFiveCards(List<String> five) {
        if (five == null || five.size() != 5) {
            throw new IllegalArgumentException("Exactly 5 cards are required.");
        }

        List<Integer> ranksDesc = new ArrayList<>(5);
        Map<Integer, Integer> counts = new HashMap<>();
        char firstSuit = parseSuit(five.get(0));
        boolean flush = true;

        for (String card : five) {
            int r = parseRank(card);
            ranksDesc.add(r);
            counts.merge(r, 1, Integer::sum);
            if (parseSuit(card) != firstSuit) {
                flush = false;
            }
        }
        ranksDesc.sort(Comparator.reverseOrder());

        int straightHigh = resolveStraightHigh(ranksDesc);
        boolean straight = straightHigh > 0;

        if (flush && straight) {
            if (straightHigh == 14) {
                return new EvaluatedHand(10, "Royal Flush", List.of(14), List.copyOf(five));
            }
            return new EvaluatedHand(9, "Straight Flush", List.of(straightHigh), List.copyOf(five));
        }

        // Group ranks by frequency descending, then rank descending
        List<Map.Entry<Integer, Integer>> groups = new ArrayList<>(counts.entrySet());
        groups.sort((x, y) -> {
            int freqCmp = Integer.compare(y.getValue(), x.getValue());
            return freqCmp != 0 ? freqCmp : Integer.compare(y.getKey(), x.getKey());
        });

        int topFreq = groups.get(0).getValue();
        int secondFreq = groups.size() > 1 ? groups.get(1).getValue() : 0;

        if (topFreq == 4) {
            return new EvaluatedHand(8, "Four of a Kind",
                List.of(groups.get(0).getKey(), groups.get(1).getKey()), List.copyOf(five));
        }
        if (topFreq == 3 && secondFreq == 2) {
            return new EvaluatedHand(7, "Full House",
                List.of(groups.get(0).getKey(), groups.get(1).getKey()), List.copyOf(five));
        }
        if (flush) {
            return new EvaluatedHand(6, "Flush", ranksDesc, List.copyOf(five));
        }
        if (straight) {
            return new EvaluatedHand(5, "Straight", List.of(straightHigh), List.copyOf(five));
        }
        if (topFreq == 3) {
            return new EvaluatedHand(4, "Three of a Kind",
                List.of(groups.get(0).getKey(), groups.get(1).getKey(), groups.get(2).getKey()), List.copyOf(five));
        }
        if (topFreq == 2 && secondFreq == 2) {
            return new EvaluatedHand(3, "Two Pair",
                List.of(groups.get(0).getKey(), groups.get(1).getKey(), groups.get(2).getKey()), List.copyOf(five));
        }
        if (topFreq == 2) {
            return new EvaluatedHand(2, "One Pair",
                List.of(groups.get(0).getKey(), groups.get(1).getKey(), groups.get(2).getKey(), groups.get(3).getKey()),
                List.copyOf(five));
        }
        return new EvaluatedHand(1, "High Card", ranksDesc, List.copyOf(five));
    }

    private int resolveStraightHigh(List<Integer> ranksDesc) {
        Set<Integer> unique = new HashSet<>(ranksDesc);
        if (unique.size() != 5) return 0;

        int max = ranksDesc.get(0);
        int min = ranksDesc.get(4);
        if (max - min == 4) {
            return max;
        }
        // Wheel / Ace-low straight: A-2-3-4-5 (no wraparound like Q-K-A-2-3 allowed)
        if (unique.equals(Set.of(14, 5, 4, 3, 2))) {
            return 5;
        }
        return 0;
    }

    public int compareHands(List<String> cardsA, List<String> cardsB) {
        return evaluateBestHand(cardsA).compareTo(evaluateBestHand(cardsB));
    }
}
