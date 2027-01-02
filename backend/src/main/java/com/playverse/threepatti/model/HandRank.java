package com.playverse.threepatti.model;

import java.util.Arrays;

public class HandRank implements Comparable<HandRank> {
    // 6 = Trail, 5 = Pure Sequence, 4 = Sequence, 3 = Color, 2 = Pair, 1 = High Card
    private final int category;
    private final int[] tiebreakers;
    private final String label;

    public HandRank(int category, int[] tiebreakers, String label) {
        this.category = category;
        this.tiebreakers = tiebreakers;
        this.label = label;
    }

    public int getCategory() { return category; }
    public int[] getTiebreakers() { return tiebreakers; }
    public String getLabel() { return label; }

    @Override
    public int compareTo(HandRank other) {
        if (this.category != other.category) {
            return Integer.compare(this.category, other.category);
        }
        int len = Math.min(this.tiebreakers.length, other.tiebreakers.length);
        for (int i = 0; i < len; i++) {
            if (this.tiebreakers[i] != other.tiebreakers[i]) {
                return Integer.compare(this.tiebreakers[i], other.tiebreakers[i]);
            }
        }
        return 0;
    }

    @Override
    public String toString() {
        return label + " " + Arrays.toString(tiebreakers);
    }
}
