package com.playverse.poker.service;

import com.playverse.poker.document.PokerBotConfig;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.Seat;
import com.playverse.poker.model.PokerBotProfile;
import com.playverse.poker.model.PokerBotProfile.Difficulty;
import com.playverse.poker.repository.PokerBotConfigRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PokerBotService {

    private final PokerBotConfigRepository configRepo;

    public PokerBotService(PokerBotConfigRepository configRepo) {
        this.configRepo = configRepo;
    }

    public PokerBotConfig getOrCreateConfig() {
        return configRepo.findById("default").orElseGet(() -> configRepo.save(new PokerBotConfig()));
    }

    public PokerBotConfig updateConfig(PokerBotConfig patch) {
        PokerBotConfig cfg = getOrCreateConfig();
        cfg.setPokerEnabled(patch.isPokerEnabled());
        cfg.setBotsEnabled(patch.isBotsEnabled());
        if (patch.getDefaultDifficulty() != null) cfg.setDefaultDifficulty(patch.getDefaultDifficulty().toUpperCase());
        if (patch.getDefaultSmallBlind() > 0) cfg.setDefaultSmallBlind(patch.getDefaultSmallBlind());
        if (patch.getDefaultBigBlind() >= cfg.getDefaultSmallBlind()) cfg.setDefaultBigBlind(patch.getDefaultBigBlind());
        if (patch.getDefaultMinBuyIn() > 0) cfg.setDefaultMinBuyIn(patch.getDefaultMinBuyIn());
        if (patch.getDefaultMaxBuyIn() >= cfg.getDefaultMinBuyIn()) cfg.setDefaultMaxBuyIn(patch.getDefaultMaxBuyIn());
        if (patch.getDefaultMaxPlayers() >= 2 && patch.getDefaultMaxPlayers() <= 9) {
            cfg.setDefaultMaxPlayers(patch.getDefaultMaxPlayers());
        }
        if (patch.getTurnTimerSeconds() >= 10) cfg.setTurnTimerSeconds(patch.getTurnTimerSeconds());
        if (patch.getMinDelayMs() >= 500) cfg.setMinDelayMs(patch.getMinDelayMs());
        if (patch.getMaxDelayMs() >= cfg.getMinDelayMs()) cfg.setMaxDelayMs(patch.getMaxDelayMs());
        if (patch.getBotStartingStack() >= 100) cfg.setBotStartingStack(patch.getBotStartingStack());
        cfg.setUpdatedAt(Instant.now());
        return configRepo.save(cfg);
    }

    public void fillBotsForTable(PokerTable table, int requestedBots) {
        PokerBotConfig cfg = getOrCreateConfig();
        if (!cfg.isBotsEnabled()) return;

        int available = Math.max(0, table.getMaxPlayers() - table.getSeats().size());
        int toAdd = Math.min(available, Math.max(0, requestedBots));
        if (toAdd == 0) return;

        Difficulty diff = parseDifficulty(table.getBotDifficulty() != null ? table.getBotDifficulty() : cfg.getDefaultDifficulty());
        List<PokerBotProfile> roster = PokerBotProfile.defaultRoster(diff);
        Set<String> usedIds = new HashSet<>();
        for (Seat s : table.getSeats()) {
            usedIds.add(s.getUserId());
        }

        long botStack = Math.max(table.getMinBuyIn(), Math.min(table.getMaxBuyIn(), cfg.getBotStartingStack()));

        for (PokerBotProfile profile : roster) {
            if (toAdd <= 0) break;
            if (usedIds.contains(profile.getBotId())) continue;

            Seat botSeat = new Seat();
            botSeat.setSeatIndex(table.getSeats().size());
            botSeat.setUserId(profile.getBotId());
            botSeat.setUsername(profile.getDisplayName());
            botSeat.setAvatar(profile.getAvatar());
            botSeat.setPlayerType("BOT");
            botSeat.setBotDifficulty(profile.getDifficulty().name());
            botSeat.setBotPersonality(profile.getPersonality().name());
            botSeat.setStatusMessage("");
            botSeat.setStack(botStack);
            table.getSeats().add(botSeat);
            usedIds.add(profile.getBotId());
            toAdd--;
        }
    }

    public long resolveActionDelayMs(String difficultyStr, PokerBotConfig cfg) {
        Difficulty d = parseDifficulty(difficultyStr);
        int baseMin = switch (d) {
            case EASY -> 1000;
            case MEDIUM -> 2000;
            case HARD -> 2000;
        };
        int baseMax = switch (d) {
            case EASY -> 3000;
            case MEDIUM -> 4000;
            case HARD -> 5000;
        };
        int min = cfg != null ? Math.max(baseMin, cfg.getMinDelayMs()) : baseMin;
        int max = cfg != null ? Math.max(min + 300, Math.min(baseMax, cfg.getMaxDelayMs())) : baseMax;
        return ThreadLocalRandom.current().nextLong(min, max + 1L);
    }

    private Difficulty parseDifficulty(String s) {
        if (s == null) return Difficulty.MEDIUM;
        try { return Difficulty.valueOf(s.toUpperCase()); } catch (Exception e) { return Difficulty.MEDIUM; }
    }
}
