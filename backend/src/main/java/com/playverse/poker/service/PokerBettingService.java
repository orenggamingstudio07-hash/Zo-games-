package com.playverse.poker.service;

import com.playverse.exception.ApiException;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.Seat;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class PokerBettingService {

    public void applyAction(PokerTable table, Seat seat, String actionRaw, Long requestedAmount) {
        String action = actionRaw != null ? actionRaw.trim().toUpperCase() : "";
        switch (action) {
            case "FOLD" -> handleFold(table, seat);
            case "CHECK" -> handleCheck(table, seat);
            case "CALL" -> handleCall(table, seat);
            case "BET" -> handleBet(table, seat, requestedAmount);
            case "RAISE" -> handleRaise(table, seat, requestedAmount);
            case "ALL_IN" -> handleAllIn(table, seat);
            default -> throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_ACTION", "Unsupported Poker action: " + action);
        }
    }

    private void handleFold(PokerTable table, Seat seat) {
        seat.setFolded(true);
        seat.setActedThisStreet(true);
        seat.setLastAction("FOLD");
        appendLog(table, seat.getUsername() + " folded");
    }

    private void handleCheck(PokerTable table, Seat seat) {
        if (seat.getStreetBet() < table.getCurrentBet()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CANNOT_CHECK", "Cannot check when facing a bet. Call, raise, or fold.");
        }
        seat.setActedThisStreet(true);
        seat.setLastAction("CHECK");
        appendLog(table, seat.getUsername() + " checked");
    }

    private void handleCall(PokerTable table, Seat seat) {
        long toCall = table.getCurrentBet() - seat.getStreetBet();
        if (toCall <= 0) {
            handleCheck(table, seat);
            return;
        }
        long paid = Math.min(toCall, seat.getStack());
        commitChips(table, seat, paid);
        seat.setActedThisStreet(true);
        if (seat.getStack() == 0) {
            seat.setAllIn(true);
            seat.setLastAction("ALL_IN");
            appendLog(table, seat.getUsername() + " called All-In (" + paid + ")");
        } else {
            seat.setLastAction("CALL");
            appendLog(table, seat.getUsername() + " called " + paid);
        }
    }

    private void handleBet(PokerTable table, Seat seat, Long requestedAmount) {
        if (table.getCurrentBet() > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BET_NOT_ALLOWED", "A bet already exists on this street. Use RAISE or CALL.");
        }
        long minBet = Math.min(table.getBigBlind(), seat.getStack());
        long amount = requestedAmount != null ? requestedAmount : minBet;
        if (amount < minBet && amount < seat.getStack()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "BET_TOO_SMALL", "Minimum bet is " + table.getBigBlind() + ".");
        }
        long paid = Math.min(amount, seat.getStack());
        if (paid <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ZERO_STACK", "No chips available to bet.");
        }

        commitChips(table, seat, paid);
        table.setCurrentBet(seat.getStreetBet());
        long raiseSize = Math.max(table.getBigBlind(), paid);
        table.setLastFullRaise(raiseSize);
        table.setMinRaise(raiseSize);
        reopenBetting(table, seat);
        seat.setActedThisStreet(true);
        if (seat.getStack() == 0) {
            seat.setAllIn(true);
            seat.setLastAction("ALL_IN");
            appendLog(table, seat.getUsername() + " bet All-In (" + paid + ")");
        } else {
            seat.setLastAction("BET");
            appendLog(table, seat.getUsername() + " bet " + paid);
        }
    }

    private void handleRaise(PokerTable table, Seat seat, Long requestedTotalStreetBet) {
        if (table.getCurrentBet() == 0) {
            handleBet(table, seat, requestedTotalStreetBet);
            return;
        }
        long minTotal = table.getCurrentBet() + Math.max(table.getBigBlind(), table.getMinRaise());
        long maxTotal = seat.getStreetBet() + seat.getStack();
        long targetTotal = requestedTotalStreetBet != null ? requestedTotalStreetBet : minTotal;

        if (targetTotal > maxTotal) {
            targetTotal = maxTotal;
        }
        if (targetTotal <= table.getCurrentBet()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "RAISE_TOO_SMALL", "Raise must exceed current bet (" + table.getCurrentBet() + ").");
        }
        if (targetTotal < minTotal && targetTotal < maxTotal) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MIN_RAISE_NOT_MET", "Minimum raise total is " + minTotal + ".");
        }

        long paid = targetTotal - seat.getStreetBet();
        long raiseDelta = targetTotal - table.getCurrentBet();
        commitChips(table, seat, paid);
        table.setCurrentBet(targetTotal);

        if (raiseDelta >= table.getLastFullRaise()) {
            table.setLastFullRaise(raiseDelta);
            table.setMinRaise(raiseDelta);
            reopenBetting(table, seat);
        }
        seat.setActedThisStreet(true);
        if (seat.getStack() == 0) {
            seat.setAllIn(true);
            seat.setLastAction("ALL_IN");
            appendLog(table, seat.getUsername() + " raised All-In to " + targetTotal);
        } else {
            seat.setLastAction("RAISE");
            appendLog(table, seat.getUsername() + " raised to " + targetTotal);
        }
    }

    private void handleAllIn(PokerTable table, Seat seat) {
        long paid = seat.getStack();
        if (paid <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ZERO_STACK", "No chips left for All-In.");
        }
        long newTotal = seat.getStreetBet() + paid;
        commitChips(table, seat, paid);
        seat.setAllIn(true);
        seat.setActedThisStreet(true);
        seat.setLastAction("ALL_IN");

        if (newTotal > table.getCurrentBet()) {
            long raiseDelta = newTotal - table.getCurrentBet();
            table.setCurrentBet(newTotal);
            // Short all-in does NOT reopen betting for players who already acted
            if (raiseDelta >= table.getLastFullRaise()) {
                table.setLastFullRaise(raiseDelta);
                table.setMinRaise(raiseDelta);
                reopenBetting(table, seat);
            }
        }
        appendLog(table, seat.getUsername() + " went All-In (" + newTotal + ")");
    }

    public void commitChips(PokerTable table, Seat seat, long amount) {
        seat.setStack(seat.getStack() - amount);
        seat.setStreetBet(seat.getStreetBet() + amount);
        seat.setTotalContribution(seat.getTotalContribution() + amount);
        table.setPot(table.getPot() + amount);
    }

    private void reopenBetting(PokerTable table, Seat raiser) {
        for (Seat s : table.getSeats()) {
            if (!s.getUserId().equals(raiser.getUserId()) && !s.isFolded() && !s.isAllIn() && !s.isSittingOut()) {
                s.setActedThisStreet(false);
            }
        }
    }

    public boolean isStreetComplete(PokerTable table) {
        int active = 0;
        for (Seat s : table.getSeats()) {
            if (!s.isFolded() && !s.isSittingOut()) {
                active++;
                if (!s.isAllIn()) {
                    if (!s.isActedThisStreet() || s.getStreetBet() < table.getCurrentBet()) {
                        return false;
                    }
                }
            }
        }
        return active >= 1;
    }

    private void appendLog(PokerTable table, String msg) {
        table.getActionLog().add(msg);
        if (table.getActionLog().size() > 25) {
            table.getActionLog().remove(0);
        }
    }
}
