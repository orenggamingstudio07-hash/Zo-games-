package com.playverse.poker.service;

import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.Seat;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class PokerGameEngine {

    private static final String[] SUITS = {"S", "H", "D", "C"};
    private static final String[] RANKS = {"2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"};
    private final SecureRandom secureRandom = new SecureRandom();

    public List<String> createShuffledDeck() {
        List<String> deck = new ArrayList<>(52);
        for (String suit : SUITS) {
            for (String rank : RANKS) {
                deck.add(rank + suit);
            }
        }
        Collections.shuffle(deck, secureRandom);
        return deck;
    }

    public int countEligiblePlayers(PokerTable table) {
        int count = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isSittingOut() && s.getStack() > 0) count++;
        }
        return count;
    }

    public int countNonFoldedPlayers(PokerTable table) {
        int count = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isFolded() && !s.isSittingOut()) count++;
        }
        return count;
    }

    public int countActionablePlayers(PokerTable table) {
        int count = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isFolded() && !s.isSittingOut() && !s.isAllIn()) count++;
        }
        return count;
    }

    public int findNextEligibleIndex(PokerTable table, int fromIndex) {
        List<Seat> seats = table.getSeats();
        if (seats.isEmpty()) return 0;
        int n = seats.size();
        for (int offset = 1; offset <= n; offset++) {
            int idx = (fromIndex + offset) % n;
            Seat s = seats.get(idx);
            if (!s.isSittingOut() && s.getStack() > 0) {
                return idx;
            }
        }
        return 0;
    }

    public int findNextActionableIndex(PokerTable table, int fromIndex) {
        List<Seat> seats = table.getSeats();
        if (seats.isEmpty()) return 0;
        int n = seats.size();
        for (int offset = 1; offset <= n; offset++) {
            int idx = (fromIndex + offset) % n;
            Seat s = seats.get(idx);
            if (!s.isFolded() && !s.isSittingOut() && !s.isAllIn()) {
                return idx;
            }
        }
        return 0;
    }

    public void dealCommunityForStreet(PokerTable table, String nextStreet) {
        List<String> deck = table.getDeck();
        if (deck.isEmpty()) return;
        // Burn 1 card before revealing community cards
        deck.remove(0);
        switch (nextStreet) {
            case "FLOP" -> {
                for (int i = 0; i < 3 && !deck.isEmpty(); i++) {
                    table.getCommunityCards().add(deck.remove(0));
                }
            }
            case "TURN", "RIVER" -> {
                if (!deck.isEmpty()) {
                    table.getCommunityCards().add(deck.remove(0));
                }
            }
            default -> {}
        }
        table.setStreet(nextStreet);
    }

    public PokerTable sanitizeForViewer(PokerTable src, String viewerUserId) {
        PokerTable copy = new PokerTable();
        copy.setId(src.getId());
        copy.setTableCode(src.getTableCode());
        copy.setName(src.getName());
        copy.setPrivate(src.isPrivate());
        copy.setOwnerUserId(src.getOwnerUserId());
        copy.setSmallBlind(src.getSmallBlind());
        copy.setBigBlind(src.getBigBlind());
        copy.setMinBuyIn(src.getMinBuyIn());
        copy.setMaxBuyIn(src.getMaxBuyIn());
        copy.setMaxPlayers(src.getMaxPlayers());
        copy.setMinPlayers(src.getMinPlayers());
        copy.setTurnTimerSeconds(src.getTurnTimerSeconds());
        copy.setMatchmakingMode(src.getMatchmakingMode());
        copy.setBotsEnabled(src.isBotsEnabled());
        copy.setTargetBotCount(src.getTargetBotCount());
        copy.setBotDifficulty(src.getBotDifficulty());
        copy.setStatus(src.getStatus());
        copy.setStreet(src.getStreet());
        copy.setHandNumber(src.getHandNumber());
        copy.setDealerIndex(src.getDealerIndex());
        copy.setSmallBlindIndex(src.getSmallBlindIndex());
        copy.setBigBlindIndex(src.getBigBlindIndex());
        copy.setCurrentTurnIndex(src.getCurrentTurnIndex());
        copy.setCurrentBet(src.getCurrentBet());
        copy.setLastFullRaise(src.getLastFullRaise());
        copy.setMinRaise(src.getMinRaise());
        copy.setPot(src.getPot());
        copy.setPots(new ArrayList<>(src.getPots()));
        copy.setCommunityCards(new ArrayList<>(src.getCommunityCards()));
        copy.setDeck(List.of()); // Never expose deck
        copy.setActionLog(new ArrayList<>(src.getActionLog()));
        copy.setLastWinners(new ArrayList<>(src.getLastWinners()));
        copy.setTurnDeadline(src.getTurnDeadline());
        copy.setSettledHandNumber(src.getSettledHandNumber());
        copy.setCreatedAt(src.getCreatedAt());
        copy.setUpdatedAt(src.getUpdatedAt());

        boolean showdownReveal = "ROUND_OVER".equals(src.getStatus()) && "SHOWDOWN".equals(src.getStreet());
        List<Seat> safeSeats = new ArrayList<>();
        for (Seat s : src.getSeats()) {
            Seat sc = new Seat();
            sc.setSeatIndex(s.getSeatIndex());
            sc.setUserId(s.getUserId());
            sc.setUsername(s.getUsername());
            sc.setAvatar(s.getAvatar());
            sc.setPlayerType(s.getPlayerType());
            sc.setBotDifficulty(s.getBotDifficulty());
            sc.setBotPersonality(s.getBotPersonality());
            sc.setStatusMessage(s.getStatusMessage());
            sc.setStack(s.getStack());
            sc.setStreetBet(s.getStreetBet());
            sc.setTotalContribution(s.getTotalContribution());
            sc.setFolded(s.isFolded());
            sc.setAllIn(s.isAllIn());
            sc.setSittingOut(s.isSittingOut());
            sc.setActedThisStreet(s.isActedThisStreet());
            sc.setConnected(s.isConnected());
            sc.setLastAction(s.getLastAction());

            boolean revealHole = (viewerUserId != null && viewerUserId.equals(s.getUserId()))
                || (showdownReveal && !s.isFolded());
            sc.setHoleCards(revealHole ? new ArrayList<>(s.getHoleCards()) : List.of());
            safeSeats.add(sc);
        }
        copy.setSeats(safeSeats);
        return copy;
    }
}
