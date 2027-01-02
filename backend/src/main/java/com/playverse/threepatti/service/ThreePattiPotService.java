package com.playverse.threepatti.service;

import com.playverse.threepatti.document.ThreePattiTable.PotSlice;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.document.ThreePattiTable.WinnerInfo;
import com.playverse.threepatti.model.HandRank;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class ThreePattiPotService {

    private final ThreePattiHandEvaluator handEvaluator;

    public ThreePattiPotService(ThreePattiHandEvaluator handEvaluator) {
        this.handEvaluator = handEvaluator;
    }

    /**
     * Builds Main Pot and Side Pots from all seats' totalBetInRound.
     * Packed players contribute chips to pots, but only non-packed players are eligible to win.
     */
    public List<PotSlice> calculatePots(List<Seat> seats) {
        Map<String, Long> remaining = new LinkedHashMap<>();
        Set<String> activeIds = new HashSet<>();
        for (Seat s : seats) {
            if (s.getTotalBetInRound() > 0) {
                remaining.put(s.getUserId(), s.getTotalBetInRound());
            }
            if (!s.isPacked() && s.getCards() != null && s.getCards().size() == 3) {
                activeIds.add(s.getUserId());
            }
        }

        List<PotSlice> slices = new ArrayList<>();
        while (true) {
            long minNonZero = Long.MAX_VALUE;
            for (long v : remaining.values()) {
                if (v > 0 && v < minNonZero) {
                    minNonZero = v;
                }
            }
            if (minNonZero == Long.MAX_VALUE) break;

            long sliceAmount = 0L;
            List<String> eligible = new ArrayList<>();
            for (Map.Entry<String, Long> e : remaining.entrySet()) {
                if (e.getValue() > 0) {
                    sliceAmount += minNonZero;
                    e.setValue(e.getValue() - minNonZero);
                    if (activeIds.contains(e.getKey())) {
                        eligible.add(e.getKey());
                    }
                }
            }
            if (sliceAmount > 0) {
                if (!slices.isEmpty() && slices.get(slices.size() - 1).getEligibleUserIds().equals(eligible)) {
                    PotSlice prev = slices.get(slices.size() - 1);
                    prev.setAmount(prev.getAmount() + sliceAmount);
                } else {
                    slices.add(new PotSlice(sliceAmount, eligible));
                }
            }
        }
        return slices;
    }

    /**
     * Settles each pot slice to the highest-ranking eligible player(s).
     */
    public Map<String, WinnerInfo> settlePots(List<Seat> seats, List<PotSlice> pots) {
        Map<String, Seat> seatByUser = new HashMap<>();
        for (Seat s : seats) {
            seatByUser.put(s.getUserId(), s);
        }

        Map<String, WinnerInfo> payouts = new LinkedHashMap<>();
        for (PotSlice pot : pots) {
            List<String> eligible = pot.getEligibleUserIds();
            if (eligible == null || eligible.isEmpty()) continue;

            HandRank bestRank = null;
            List<Seat> potWinners = new ArrayList<>();
            for (String uid : eligible) {
                Seat s = seatByUser.get(uid);
                if (s == null || s.getCards() == null || s.getCards().size() != 3) continue;
                HandRank rank = handEvaluator.evaluate(s.getCards());
                if (bestRank == null || rank.compareTo(bestRank) > 0) {
                    bestRank = rank;
                    potWinners.clear();
                    potWinners.add(s);
                } else if (rank.compareTo(bestRank) == 0) {
                    potWinners.add(s);
                }
            }

            if (potWinners.isEmpty()) continue;
            long share = pot.getAmount() / potWinners.size();
            long remainder = pot.getAmount() % potWinners.size();

            for (int i = 0; i < potWinners.size(); i++) {
                Seat w = potWinners.get(i);
                long won = share + (i == 0 ? remainder : 0);
                WinnerInfo info = payouts.computeIfAbsent(w.getUserId(), k -> {
                    WinnerInfo wi = new WinnerInfo();
                    wi.setUserId(w.getUserId());
                    wi.setUsername(w.getUsername());
                    wi.setHandLabel(handEvaluator.evaluate(w.getCards()).getLabel());
                    wi.setCards(w.getCards());
                    wi.setAmountWon(0L);
                    return wi;
                });
                info.setAmountWon(info.getAmountWon() + won);
            }
        }
        return payouts;
    }
}
