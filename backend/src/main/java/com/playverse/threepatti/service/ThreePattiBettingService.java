package com.playverse.threepatti.service;

import com.playverse.exception.ApiException;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ThreePattiBettingService {

    public record SmartTableLimits(long bootAmount, long bettingLimit) {}

    /**
     * Computes a fair common betting limit from the lowest eligible player's balance.
     * Example: [8000, 8000, 8000, 8000, 500] -> boot=10, bettingLimit=500.
     */
    public SmartTableLimits computeSmartLimits(List<Long> balances, long requestedBoot) {
        long boot = Math.max(1L, requestedBoot);
        if (balances == null || balances.isEmpty()) {
            return new SmartTableLimits(boot, Math.max(boot * 50L, 500L));
        }
        long lowestEligible = balances.stream()
            .filter(b -> b >= boot)
            .mapToLong(Long::longValue)
            .min()
            .orElse(boot * 10L);
        long bettingLimit = Math.max(boot * 2L, lowestEligible);
        return new SmartTableLimits(boot, bettingLimit);
    }

    public long computeRequiredBet(ThreePattiTable table, Seat seat, boolean raise) {
        long baseStake = table.getCurrentStake();
        long bet = seat.isSeen() ? baseStake * 2L : baseStake;
        if (raise) {
            bet *= 2L;
        }
        if (table.getBettingLimit() > 0 && bet > table.getBettingLimit()) {
            bet = table.getBettingLimit();
        }
        if (bet > seat.getBalance()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Not enough chips; use All-In.");
        }
        return bet;
    }

    public long computeSideShowCost(ThreePattiTable table, Seat seat) {
        if (!seat.isSeen()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MUST_SEE_CARDS", "See your cards before requesting a Side Show.");
        }
        long cost = table.getCurrentStake() * 2L;
        if (table.getBettingLimit() > 0 && cost > table.getBettingLimit()) {
            cost = table.getBettingLimit();
        }
        return Math.min(cost, seat.getBalance());
    }
}
