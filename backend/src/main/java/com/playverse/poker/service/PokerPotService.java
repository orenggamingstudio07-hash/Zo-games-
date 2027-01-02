package com.playverse.poker.service;

import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.PotSlice;
import com.playverse.poker.document.PokerTable.Seat;
import com.playverse.poker.document.PokerTable.WinnerInfo;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PokerPotService {

    private final PokerHandEvaluator handEvaluator;

    public PokerPotService(PokerHandEvaluator handEvaluator) {
        this.handEvaluator = handEvaluator;
    }

    /**
     * Returns any uncalled excess bet back to the single highest contributor.
     */
    public long returnUncalledExcess(PokerTable table) {
        List<Seat> seats = table.getSeats();
        if (seats.size() < 2) return 0L;

        List<Seat> byContrib = new ArrayList<>(seats);
        byContrib.sort((a, b) -> Long.compare(b.getTotalContribution(), a.getTotalContribution()));

        Seat top = byContrib.get(0);
        Seat second = byContrib.get(1);
        long excess = top.getTotalContribution() - second.getTotalContribution();
        if (excess > 0) {
            top.setTotalContribution(second.getTotalContribution());
            top.setStack(top.getStack() + excess);
            table.setPot(Math.max(0L, table.getPot() - excess));
            return excess;
        }
        return 0L;
    }

    public List<PotSlice> calculatePots(List<Seat> seats) {
        TreeSet<Long> levels = new TreeSet<>();
        for (Seat s : seats) {
            if (s.getTotalContribution() > 0) {
                levels.add(s.getTotalContribution());
            }
        }
        if (levels.isEmpty()) return List.of();

        List<PotSlice> pots = new ArrayList<>();
        long prev = 0L;
        for (long level : levels) {
            long slicePerPlayer = level - prev;
            if (slicePerPlayer <= 0) continue;

            long potAmount = 0L;
            List<String> eligible = new ArrayList<>();
            for (Seat s : seats) {
                if (s.getTotalContribution() >= level) {
                    potAmount += slicePerPlayer;
                    if (!s.isFolded() && !s.isSittingOut()) {
                        eligible.add(s.getUserId());
                    }
                } else if (s.getTotalContribution() > prev) {
                    potAmount += (s.getTotalContribution() - prev);
                }
            }
            if (potAmount > 0 && !eligible.isEmpty()) {
                // Merge consecutive pots with identical eligible players
                if (!pots.isEmpty() && new HashSet<>(pots.get(pots.size() - 1).getEligibleUserIds()).equals(new HashSet<>(eligible))) {
                    PotSlice last = pots.get(pots.size() - 1);
                    last.setAmount(last.getAmount() + potAmount);
                } else {
                    pots.add(new PotSlice(potAmount, eligible));
                }
            }
            prev = level;
        }
        return pots;
    }

    public Map<String, WinnerInfo> settlePots(PokerTable table, List<PotSlice> pots, boolean showdown) {
        Map<String, Seat> seatById = new HashMap<>();
        for (Seat s : table.getSeats()) {
            seatById.put(s.getUserId(), s);
        }

        Map<String, WinnerInfo> results = new LinkedHashMap<>();

        for (PotSlice pot : pots) {
            List<Seat> eligibleSeats = pot.getEligibleUserIds().stream()
                .map(seatById::get)
                .filter(Objects::nonNull)
                .filter(s -> !s.isFolded() && !s.isSittingOut())
                .toList();

            if (eligibleSeats.isEmpty()) continue;

            if (!showdown || eligibleSeats.size() == 1) {
                Seat sole = eligibleSeats.get(0);
                addWinnings(results, sole, pot.getAmount(), showdown ? evaluateLabel(sole, table.getCommunityCards()) : "Opponents Folded",
                    showdown ? evaluateBestFive(sole, table.getCommunityCards()) : List.of());
                continue;
            }

            Map<String, PokerHandEvaluator.EvaluatedHand> evalMap = new HashMap<>();
            PokerHandEvaluator.EvaluatedHand bestEval = null;
            for (Seat s : eligibleSeats) {
                List<String> combined = new ArrayList<>(s.getHoleCards());
                combined.addAll(table.getCommunityCards());
                PokerHandEvaluator.EvaluatedHand eval = handEvaluator.evaluateBestHand(combined);
                evalMap.put(s.getUserId(), eval);
                if (bestEval == null || eval.compareTo(bestEval) > 0) {
                    bestEval = eval;
                }
            }

            final PokerHandEvaluator.EvaluatedHand targetBest = bestEval;
            List<Seat> winners = new ArrayList<>(eligibleSeats.stream()
                .filter(s -> evalMap.get(s.getUserId()).compareTo(targetBest) == 0)
                .toList());

            // Sort clockwise from dealer for odd-chip remainder
            int dealerSeat = table.getDealerIndex();
            int totalSeats = Math.max(1, table.getSeats().size());
            winners.sort(Comparator.comparingInt(s -> (s.getSeatIndex() - dealerSeat - 1 + totalSeats * 2) % totalSeats));

            long share = pot.getAmount() / winners.size();
            long rem = pot.getAmount() % winners.size();
            for (int i = 0; i < winners.size(); i++) {
                Seat w = winners.get(i);
                long payout = share + (i < rem ? 1L : 0L);
                PokerHandEvaluator.EvaluatedHand eval = evalMap.get(w.getUserId());
                addWinnings(results, w, payout, eval.label(), eval.bestFiveCards());
            }
        }

        // Apply payouts to seat stacks
        for (WinnerInfo wi : results.values()) {
            Seat s = seatById.get(wi.getUserId());
            if (s != null) {
                s.setStack(s.getStack() + wi.getAmountWon());
            }
        }
        return results;
    }

    private String evaluateLabel(Seat s, List<String> community) {
        if (s.getHoleCards().size() + community.size() < 5) return "Winner";
        List<String> combined = new ArrayList<>(s.getHoleCards());
        combined.addAll(community);
        return handEvaluator.evaluateBestHand(combined).label();
    }

    private List<String> evaluateBestFive(Seat s, List<String> community) {
        if (s.getHoleCards().size() + community.size() < 5) return List.of();
        List<String> combined = new ArrayList<>(s.getHoleCards());
        combined.addAll(community);
        return handEvaluator.evaluateBestHand(combined).bestFiveCards();
    }

    private void addWinnings(Map<String, WinnerInfo> results, Seat seat, long amount, String label, List<String> bestFive) {
        WinnerInfo wi = results.computeIfAbsent(seat.getUserId(), k -> {
            WinnerInfo info = new WinnerInfo();
            info.setUserId(seat.getUserId());
            info.setUsername(seat.getUsername());
            info.setHandLabel(label);
            info.setBestFiveCards(bestFive);
            info.setHoleCards(new ArrayList<>(seat.getHoleCards()));
            return info;
        });
        wi.setAmountWon(wi.getAmountWon() + amount);
    }
}
