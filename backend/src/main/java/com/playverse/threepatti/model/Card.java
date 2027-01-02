package com.playverse.threepatti.model;

public class Card {
    public enum Suit {
        SPADES, HEARTS, DIAMONDS, CLUBS
    }

    private Suit suit;
    private int rank; // 2..14 (14 = Ace)

    public Card() {}

    public Card(Suit suit, int rank) {
        this.suit = suit;
        this.rank = rank;
    }

    public Suit getSuit() { return suit; }
    public void setSuit(Suit suit) { this.suit = suit; }
    public int getRank() { return rank; }
    public void setRank(int rank) { this.rank = rank; }
}
