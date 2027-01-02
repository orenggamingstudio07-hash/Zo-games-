package com.playverse.poker.service;

import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.Seat;
import com.playverse.poker.model.PokerBotProfile.Difficulty;
import com.playverse.poker.model.PokerBotProfile.Personality;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PokerBotStrategy {

    public record BotDecision(String action, Long amount) {}

    private final PokerHandEvaluator handEvaluator;

    public PokerBotStrategy(PokerHandEvaluator handEvaluator) {
        this.handEvaluator = handEvaluator;
    }

    public BotDecision decide(PokerTable table, Seat bot) {
        Difficulty diff = parseDifficulty(bot.getBotDifficulty());
        Personality personality = parsePersonality(bot.getBotPersonality());

        double strength = evaluateStrength(bot.getHoleCards(), table.getCommunityCards());
        double bias = switch (personality) {
            case AGGRESSIVE -> 0.10;
            case RISK_TAKER -> 0.08;
            case CONSERVATIVE -> -0.09;
            case BEGINNER -> -0.03;
            case BALANCED -> 0.0;
        };

        double noise = switch (diff) {
            case EASY -> ThreadLocalRandom.current().nextDouble(-0.15, 0.15);
            case MEDIUM -> ThreadLocalRandom.current().nextDouble(-0.07, 0.07);
            case HARD -> ThreadLocalRandom.current().nextDouble(-0.03, 0.03);
        };

        double effective = Math.max(0.0, Math.min(1.0, strength + bias + noise));
        long toCall = Math.max(0L, table.getCurrentBet() - bot.getStreetBet());
        long pot = Math.max(1L, table.getPot());
        double potOdds = toCall > 0 ? (double) toCall / (pot + toCall) : 0.0;

        // Bluff chance for Medium / Hard
        boolean bluff = (diff == Difficulty.HARD && ThreadLocalRandom.current().nextDouble() < 0.14)
            || (diff == Difficulty.MEDIUM && ThreadLocalRandom.current().nextDouble() < 0.07);

        if (toCall == 0) {
            // Can CHECK or BET
            if (effective >= 0.72 || bluff) {
                long betAmt = Math.min(bot.getStack(), Math.max(table.getBigBlind(), Math.round(pot * 0.5)));
                if (betAmt >= bot.getStack()) {
                    return new BotDecision("ALL_IN", null);
                }
                return new BotDecision("BET", betAmt);
            }
            return new BotDecision("CHECK", null);
        }

        // Facing a bet
        if (toCall >= bot.getStack()) {
            if (effective >= 0.62 || (effective >= 0.48 && potOdds < 0.35)) {
                return new BotDecision("ALL_IN", null);
            }
            return new BotDecision("FOLD", null);
        }

        if (effective >= 0.80 || (bluff && table.getCurrentBet() <= table.getBigBlind() * 4)) {
            long minRaiseTotal = table.getCurrentBet() + Math.max(table.getBigBlind(), table.getMinRaise());
            long desiredTotal = Math.min(bot.getStreetBet() + bot.getStack(),
                Math.max(minRaiseTotal, table.getCurrentBet() + table.getBigBlind() * 2));
            if (desiredTotal >= bot.getStreetBet() + bot.getStack()) {
                return new BotDecision("ALL_IN", null);
            }
            return new BotDecision("RAISE", desiredTotal);
        }

        double callThreshold = diff == Difficulty.EASY ? 0.42 : Math.max(0.28, potOdds + 0.12);
        if (effective >= callThreshold) {
            return new BotDecision("CALL", null);
        }
        return new BotDecision("FOLD", null);
    }

    public double evaluateStrength(List<String> hole, List<String> community) {
        if (hole == null || hole.size() < 2) return 0.25;
        if (community == null || community.size() < 3) {
            return evaluatePreFlop(hole.get(0), hole.get(1));
        }
        List<String> combined = new ArrayList<>(hole);
        combined.addAll(community);
        PokerHandEvaluator.EvaluatedHand eval = handEvaluator.evaluateBestHand(combined);
        return switch (eval.category()) {
            case 10 -> 1.00;
            case 9 -> 0.97;
            case 8 -> 0.93;
            case 7 -> 0.88;
            case 6 -> 0.80;
            case 5 -> 0.74;
            case 4 -> 0.66;
            case 3 -> 0.56;
            case 2 -> 0.40 + (eval.tiebreakers().get(0) / 14.0) * 0.12;
            default -> 0.18 + (eval.tiebreakers().get(0) / 14.0) * 0.16;
        };
    }

    private double evaluatePreFlop(String c1, String c2) {
        int r1 = PokerHandEvaluator.parseRank(c1);
        int r2 = PokerHandEvaluator.parseRank(c2);
        boolean suited = PokerHandEvaluator.parseSuit(c1) == PokerHandEvaluator.parseSuit(c2);
        int high = Math.max(r1, r2);
        int low = Math.min(r1, r2);
        boolean pair = r1 == r2;

        double base = pair ? (0.58 + (high / 14.0) * 0.35) : ((high + low) / 28.0) * 0.55;
        if (suited) base += 0.06;
        if (!pair && (high - low) <= 2) base += 0.04;
        return Math.min(0.95, base);
    }

    private Difficulty parseDifficulty(String s) {
        if (s == null) return Difficulty.MEDIUM;
        try { return Difficulty.valueOf(s.toUpperCase()); } catch (Exception e) { return Difficulty.MEDIUM; }
    }

    private Personality parsePersonality(String s) {
        if (s == null) return Personality.BALANCED;
        try { return Personality.valueOf(s.toUpperCase()); } catch (Exception e) { return Personality.BALANCED; }
    }
}
