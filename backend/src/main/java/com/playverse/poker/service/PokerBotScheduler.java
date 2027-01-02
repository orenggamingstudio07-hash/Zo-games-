package com.playverse.poker.service;

import com.playverse.poker.document.PokerBotConfig;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.Seat;
import jakarta.annotation.PreDestroy;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class PokerBotScheduler {

    private final ScheduledExecutorService executor = Executors.newScheduledThreadPool(2);
    private final ConcurrentHashMap<String, Boolean> scheduledKeys = new ConcurrentHashMap<>();
    private final PokerBotService botService;
    private final PokerService pokerService;

    public PokerBotScheduler(PokerBotService botService, @Lazy PokerService pokerService) {
        this.botService = botService;
        this.pokerService = pokerService;
    }

    public void scheduleNextIfBot(PokerTable table) {
        if (table == null || !"PLAYING".equals(table.getStatus())) return;
        if (table.getSeats().isEmpty() || table.getCurrentTurnIndex() >= table.getSeats().size()) return;

        Seat current = table.getSeats().get(table.getCurrentTurnIndex());
        if (!"BOT".equals(current.getPlayerType()) || current.isFolded() || current.isAllIn() || current.isSittingOut()) {
            return;
        }

        String turnKey = table.getId() + ":" + table.getHandNumber() + ":" + table.getStreet() + ":"
            + table.getCurrentTurnIndex() + ":" + current.getUserId();
        if (scheduledKeys.putIfAbsent(turnKey, Boolean.TRUE) != null) {
            return;
        }

        PokerBotConfig cfg = botService.getOrCreateConfig();
        long delay = botService.resolveActionDelayMs(current.getBotDifficulty(), cfg);
        int hand = table.getHandNumber();
        String street = table.getStreet();
        int turnIdx = table.getCurrentTurnIndex();
        String botUserId = current.getUserId();

        executor.schedule(() -> {
            try {
                pokerService.executeBotTurn(table.getId(), botUserId, hand, street, turnIdx);
            } finally {
                scheduledKeys.remove(turnKey);
            }
        }, delay, TimeUnit.MILLISECONDS);
    }

    @PreDestroy
    public void shutdown() {
        executor.shutdownNow();
    }
}
