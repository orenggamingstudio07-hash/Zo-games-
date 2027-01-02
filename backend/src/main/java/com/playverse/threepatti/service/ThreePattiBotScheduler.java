package com.playverse.threepatti.service;

import com.playverse.threepatti.document.ThreePattiBotConfig;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;

import jakarta.annotation.PreDestroy;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class ThreePattiBotScheduler {

    private final ScheduledExecutorService executor = Executors.newScheduledThreadPool(2);
    private final ConcurrentHashMap<String, Boolean> scheduledKeys = new ConcurrentHashMap<>();
    private final ThreePattiBotService botService;
    private final ThreePattiService threePattiService;

    public ThreePattiBotScheduler(
        ThreePattiBotService botService,
        @Lazy ThreePattiService threePattiService
    ) {
        this.botService = botService;
        this.threePattiService = threePattiService;
    }

    public void scheduleNextIfBot(ThreePattiTable table) {
        if (table == null || !"PLAYING".equals(table.getStatus())) return;

        // Check pending Side Show targeted at a Bot
        if (table.getPendingSideShow() != null && "PENDING".equals(table.getPendingSideShow().getStatus())) {
            String targetId = table.getPendingSideShow().getToUserId();
            Seat targetSeat = table.getSeats().stream().filter(s -> s.getUserId().equals(targetId)).findFirst().orElse(null);
            if (targetSeat != null && "BOT".equals(targetSeat.getPlayerType())) {
                String ssKey = table.getId() + ":SS:" + table.getRoundNumber() + ":" + targetId;
                if (scheduledKeys.putIfAbsent(ssKey, Boolean.TRUE) == null) {
                    long delay = botService.resolveActionDelayMs(targetSeat.getBotDifficulty(), botService.getOrCreateConfig());
                    executor.schedule(() -> {
                        try {
                            threePattiService.executeBotSideShowResponse(table.getId(), targetId, table.getRoundNumber());
                        } finally {
                            scheduledKeys.remove(ssKey);
                        }
                    }, delay, TimeUnit.MILLISECONDS);
                }
            }
            return;
        }

        if (table.getSeats().isEmpty() || table.getCurrentTurnIndex() >= table.getSeats().size()) return;
        Seat current = table.getSeats().get(table.getCurrentTurnIndex());
        if (!"BOT".equals(current.getPlayerType()) || current.isPacked() || current.isAllIn()) return;

        String turnKey = table.getId() + ":" + table.getRoundNumber() + ":" + table.getCurrentTurnIndex() + ":" + current.getUserId();
        if (scheduledKeys.putIfAbsent(turnKey, Boolean.TRUE) != null) {
            return; // Prevent duplicate bot turn scheduling
        }

        ThreePattiBotConfig cfg = botService.getOrCreateConfig();
        long delay = botService.resolveActionDelayMs(current.getBotDifficulty(), cfg);
        int round = table.getRoundNumber();
        int turnIdx = table.getCurrentTurnIndex();
        String botUserId = current.getUserId();

        executor.schedule(() -> {
            try {
                threePattiService.executeBotTurn(table.getId(), botUserId, round, turnIdx);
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
