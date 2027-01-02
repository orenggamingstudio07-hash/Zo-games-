package com.playverse.threepatti.service;

import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.model.Card;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class ThreePattiGameEngine {

    private final SecureRandom random = new SecureRandom();

    public List<Card> createShuffledDeck() {
        List<Card> deck = new ArrayList<>(52);
        for (Card.Suit suit : Card.Suit.values()) {
            for (int rank = 2; rank <= 14; rank++) {
                deck.add(new Card(suit, rank));
            }
        }
        Collections.shuffle(deck, random);
        return deck;
    }

    public int countActivePlayers(ThreePattiTable table) {
        int count = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isPacked()) count++;
        }
        return count;
    }

    public int countActionablePlayers(ThreePattiTable table) {
        int count = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isPacked() && !s.isAllIn()) count++;
        }
        return count;
    }

    public int findNextTurnIndex(ThreePattiTable table, int fromIdx) {
        List<Seat> seats = table.getSeats();
        int n = seats.size();
        if (n == 0) return 0;
        for (int step = 1; step <= n; step++) {
            int idx = (fromIdx + step) % n;
            Seat s = seats.get(idx);
            if (!s.isPacked() && !s.isAllIn()) {
                return idx;
            }
        }
        return fromIdx % n;
    }

    public Seat findPreviousActiveSeat(ThreePattiTable table, int fromIdx) {
        List<Seat> seats = table.getSeats();
        int n = seats.size();
        for (int step = 1; step < n; step++) {
            int idx = (fromIdx - step + n) % n;
            Seat s = seats.get(idx);
            if (!s.isPacked()) {
                return s;
            }
        }
        return null;
    }

    /**
     * Never expose deck or opponents' private cards to a viewer unless round is over (showdown for non-packed seats).
     */
    public ThreePattiTable sanitizeForViewer(ThreePattiTable src, String viewerUserId) {
        ThreePattiTable copy = new ThreePattiTable();
        copy.setId(src.getId());
        copy.setTableCode(src.getTableCode());
        copy.setName(src.getName());
        copy.setPrivate(src.isPrivate());
        copy.setOwnerUserId(src.getOwnerUserId());
        copy.setMinPlayers(src.getMinPlayers());
        copy.setMaxPlayers(src.getMaxPlayers());
        copy.setBootAmount(src.getBootAmount());
        copy.setMinBalance(src.getMinBalance());
        copy.setBettingLimit(src.getBettingLimit());
        copy.setMatchmakingMode(src.getMatchmakingMode());
        copy.setBotsEnabled(src.isBotsEnabled());
        copy.setTargetBotCount(src.getTargetBotCount());
        copy.setBotDifficulty(src.getBotDifficulty());
        copy.setStatus(src.getStatus());
        copy.setDealerIndex(src.getDealerIndex());
        copy.setCurrentTurnIndex(src.getCurrentTurnIndex());
        copy.setCurrentStake(src.getCurrentStake());
        copy.setPot(src.getPot());
        copy.setPots(src.getPots());
        copy.setDeck(List.of()); // NEVER expose deck
        copy.setPendingSideShow(src.getPendingSideShow());
        copy.setRoundNumber(src.getRoundNumber());
        copy.setLastWinners(src.getLastWinners());
        copy.setTurnDeadline(src.getTurnDeadline());

        boolean isRoundOver = "ROUND_OVER".equals(src.getStatus());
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
            sc.setBotStatusMessage(s.getBotStatusMessage());
            sc.setBalance(s.getBalance());
            sc.setSeen(s.isSeen());
            sc.setPacked(s.isPacked());
            sc.setAllIn(s.isAllIn());
            sc.setConnected(s.isConnected());
            sc.setTotalBetInRound(s.getTotalBetInRound());
            sc.setLastAction(s.getLastAction());

            boolean canViewCards = (viewerUserId != null && viewerUserId.equals(s.getUserId()) && s.isSeen())
                || (isRoundOver && !s.isPacked());
            sc.setCards(canViewCards ? new ArrayList<>(s.getCards()) : List.of());
            safeSeats.add(sc);
        }
        copy.setSeats(safeSeats);
        return copy;
    }
}
