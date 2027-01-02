package com.playverse.threepatti.service;

import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.model.Card;
import com.playverse.threepatti.model.HandRank;
import com.playverse.threepatti.model.ThreePattiBotProfile.Difficulty;
import com.playverse.threepatti.model.ThreePattiBotProfile.Personality;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;

@Service
public class ThreePattiBotDecisionEngine {

    public enum BotAction {
        SEE, BLIND, CHAAL, RAISE, PACK, SIDE_SHOW, SHOW, ALL_IN
    }

    private final ThreePattiHandEvaluator handEvaluator;
    private final ThreePattiBettingService bettingService;

    public ThreePattiBotDecisionEngine(
        ThreePattiHandEvaluator handEvaluator,
        ThreePattiBettingService bettingService
    ) {
        this.handEvaluator = handEvaluator;
        this.bettingService = bettingService;
    }

    /**
     * Normalizes Teen Patti hand strength to 0.0..1.0 using only the bot's own 3 cards.
     */
    public double normalizeHandStrength(List<Card> ownCards) {
        if (ownCards == null || ownCards.size() != 3) return 0.1;
        HandRank rank = handEvaluator.evaluate(ownCards);
        int top = rank.getTiebreakers().length > 0 ? rank.getTiebreakers()[0] : 2;
        double frac = Math.max(0.0, Math.min(1.0, (top - 2) / 12.0));
        return switch (rank.getCategory()) {
            case 6 -> 0.92 + frac * 0.08; // Trail
            case 5 -> 0.78 + frac * 0.13; // Pure Sequence
            case 4 -> 0.64 + frac * 0.13; // Sequence
            case 3 -> 0.50 + frac * 0.13; // Color
            case 2 -> 0.28 + frac * 0.21; // Pair
            default -> 0.05 + frac * 0.22; // High Card
        };
    }

    public BotAction decideTurnAction(ThreePattiTable table, Seat botSeat, Random rng) {
        Difficulty diff = parseDifficulty(botSeat.getBotDifficulty());
        Personality pers = parsePersonality(botSeat.getBotPersonality());

        int activeCount = 0;
        boolean prevActiveSeen = false;
        List<Seat> seats = table.getSeats();
        for (int i = 0; i < seats.size(); i++) {
            if (!seats.get(i).isPacked()) activeCount++;
        }
        int n = seats.size();
        for (int step = 1; step < n; step++) {
            Seat prev = seats.get((botSeat.getSeatIndex() - step + n) % n);
            if (!prev.isPacked()) {
                prevActiveSeen = prev.isSeen();
                break;
            }
        }

        long normalBet = computeLegalBet(table, botSeat, false);
        long raiseBet = computeLegalBet(table, botSeat, true);

        // If bot cannot afford even the minimum legal bet, go All-In if it has chips, otherwise Pack
        if (botSeat.getBalance() < normalBet) {
            if (botSeat.getBalance() > 0 && (diff == Difficulty.HARD || pers == Personality.RISK_TAKER || rng.nextDouble() < 0.4)) {
                return BotAction.ALL_IN;
            }
            return BotAction.PACK;
        }

        // Blind play strategy before seeing cards
        if (!botSeat.isSeen()) {
            double seeChance = switch (diff) {
                case EASY -> 0.45;
                case MEDIUM -> 0.40;
                case HARD -> 0.35;
            };
            if (pers == Personality.CONSERVATIVE || pers == Personality.BEGINNER) seeChance += 0.20;
            if (table.getCurrentStake() >= Math.max(20L, botSeat.getBalance() / 8)) seeChance += 0.30;
            if (rng.nextDouble() < seeChance) {
                return BotAction.SEE;
            }
            if (botSeat.getBalance() >= normalBet) {
                return BotAction.BLIND;
            }
        }

        // Seen play: evaluate own hand strength (never peeks at opponent cards)
        double strength = normalizeHandStrength(botSeat.getCards());
        double potOdds = table.getPot() > 0 ? (double) normalBet / (table.getPot() + normalBet) : 0.5;
        double personalityBias = switch (pers) {
            case AGGRESSIVE -> 0.10;
            case RISK_TAKER -> 0.08;
            case CONSERVATIVE -> -0.10;
            case BEGINNER -> -0.04;
            case SMART -> 0.0;
        };
        double effective = Math.max(0.0, Math.min(1.0, strength + personalityBias));

        // Strategic Show when 2 active players remain
        if (activeCount == 2 && table.getPot() >= table.getBootAmount() * 4L) {
            double showThresh = diff == Difficulty.HARD ? 0.48 : (diff == Difficulty.MEDIUM ? 0.44 : 0.38);
            if (effective >= showThresh || (potOdds > 0.35 && effective >= 0.32)) {
                return BotAction.SHOW;
            }
        }

        // Strategic Side Show when >= 3 active players and previous active is Seen
        if (activeCount >= 3 && prevActiveSeen && diff != Difficulty.EASY && effective >= 0.42 && effective <= 0.72) {
            long ssCost = bettingService.computeSideShowCost(table, botSeat);
            if (botSeat.getBalance() >= ssCost && rng.nextDouble() < (diff == Difficulty.HARD ? 0.45 : 0.25)) {
                return BotAction.SIDE_SHOW;
            }
        }

        // Difficulty-specific pack / chaal / raise thresholds
        double packThreshold = switch (diff) {
            case EASY -> 0.28;
            case MEDIUM -> potOdds > 0.38 ? 0.30 : 0.22;
            case HARD -> potOdds > 0.42 ? 0.32 : 0.18;
        };

        // Controlled bluffing for Medium & Hard bots
        boolean bluff = (diff == Difficulty.HARD && rng.nextDouble() < 0.14)
            || (diff == Difficulty.MEDIUM && rng.nextDouble() < 0.08);

        if (effective < packThreshold && !bluff) {
            return BotAction.PACK;
        }

        double raiseThreshold = switch (diff) {
            case EASY -> 0.85;
            case MEDIUM -> 0.68;
            case HARD -> 0.60;
        };

        if ((effective >= raiseThreshold || (bluff && diff == Difficulty.HARD))
            && botSeat.getBalance() >= raiseBet
            && raiseBet > normalBet) {
            return BotAction.RAISE;
        }

        return BotAction.CHAAL;
    }

    public boolean decideSideShowResponse(Seat botSeat) {
        Difficulty diff = parseDifficulty(botSeat.getBotDifficulty());
        double strength = normalizeHandStrength(botSeat.getCards());
        return switch (diff) {
            case EASY -> strength >= 0.35;
            case MEDIUM -> strength >= 0.42;
            case HARD -> strength >= 0.50;
        };
    }

    private long computeLegalBet(ThreePattiTable table, Seat seat, boolean raise) {
        long base = seat.isSeen() ? table.getCurrentStake() * 2L : table.getCurrentStake();
        long bet = raise ? base * 2L : base;
        if (table.getBettingLimit() > 0 && bet > table.getBettingLimit()) {
            bet = table.getBettingLimit();
        }
        return bet;
    }

    private Difficulty parseDifficulty(String d) {
        if (d == null) return Difficulty.MEDIUM;
        try {
            return Difficulty.valueOf(d.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Difficulty.MEDIUM;
        }
    }

    private Personality parsePersonality(String p) {
        if (p == null) return Personality.SMART;
        try {
            return Personality.valueOf(p.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Personality.SMART;
        }
    }
}
