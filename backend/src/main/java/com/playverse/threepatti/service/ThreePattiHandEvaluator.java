package com.playverse.threepatti.service;

import com.playverse.threepatti.model.Card;
import com.playverse.threepatti.model.HandRank;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class ThreePattiHandEvaluator {

    public HandRank evaluate(List<Card> cards) {
        if (cards == null || cards.size() != 3) {
            throw new IllegalArgumentException("Teen Patti hand must contain exactly 3 cards.");
        }
        int[] r = cards.stream().mapToInt(Card::getRank).sorted().toArray(); // ascending [r0, r1, r2]
        int r0 = r[0], r1 = r[1], r2 = r[2];
        boolean sameSuit = cards.get(0).getSuit() == cards.get(1).getSuit()
            && cards.get(1).getSuit() == cards.get(2).getSuit();

        // 1. Trail / Three of a Kind
        if (r0 == r1 && r1 == r2) {
            return new HandRank(6, new int[]{r2}, "Trail");
        }

        // Sequence detection: A-K-Q (12,13,14 -> score 14), A-2-3 (2,3,14 -> score 13), K-Q-J (11,12,13 -> score 12), ..., 4-3-2 (2,3,4 -> score 3)
        int seqScore = sequenceScore(r0, r1, r2);
        boolean isSeq = seqScore > 0;

        // 2. Pure Sequence
        if (sameSuit && isSeq) {
            return new HandRank(5, new int[]{seqScore}, "Pure Sequence");
        }

        // 3. Sequence
        if (isSeq) {
            return new HandRank(4, new int[]{seqScore}, "Sequence");
        }

        // 4. Color (Flush)
        if (sameSuit) {
            return new HandRank(3, new int[]{r2, r1, r0}, "Color");
        }

        // 5. Pair
        if (r0 == r1) {
            return new HandRank(2, new int[]{r0, r2}, "Pair");
        }
        if (r1 == r2) {
            return new HandRank(2, new int[]{r1, r0}, "Pair");
        }

        // 6. High Card
        return new HandRank(1, new int[]{r2, r1, r0}, "High Card");
    }

    private int sequenceScore(int r0, int r1, int r2) {
        if (r0 == 12 && r1 == 13 && r2 == 14) return 14; // A-K-Q (highest)
        if (r0 == 2 && r1 == 3 && r2 == 14) return 13;  // A-2-3 (2nd highest)
        if (r0 + 1 == r1 && r1 + 1 == r2) {
            return r2 - 1; // K-Q-J (13) -> 12, Q-J-10 -> 11, ..., 4-3-2 (4) -> 3
        }
        return 0;
    }

    public int compareHands(List<Card> a, List<Card> b) {
        return evaluate(a).compareTo(evaluate(b));
    }
}
