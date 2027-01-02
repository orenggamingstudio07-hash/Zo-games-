package com.playverse.threepatti.service;

import com.playverse.threepatti.document.ThreePattiBotConfig;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.model.ThreePattiBotProfile;
import com.playverse.threepatti.model.ThreePattiBotProfile.Difficulty;
import com.playverse.threepatti.repository.ThreePattiBotConfigRepository;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ThreePattiBotService {

    private final ThreePattiBotConfigRepository configRepo;

    public ThreePattiBotService(ThreePattiBotConfigRepository configRepo) {
        this.configRepo = configRepo;
    }

    public ThreePattiBotConfig getOrCreateConfig() {
        return configRepo.findById("DEFAULT").orElseGet(() -> configRepo.save(new ThreePattiBotConfig()));
    }

    public ThreePattiBotConfig updateConfig(ThreePattiBotConfig patch) {
        ThreePattiBotConfig cfg = getOrCreateConfig();
        if (patch.getDefaultDifficulty() != null) cfg.setDefaultDifficulty(patch.getDefaultDifficulty());
        if (patch.getDefaultMatchmakingMode() != null) cfg.setDefaultMatchmakingMode(patch.getDefaultMatchmakingMode());
        cfg.setBotsEnabled(patch.isBotsEnabled());
        cfg.setAllowedBotCount(Math.max(0, Math.min(5, patch.getAllowedBotCount())));
        cfg.setMinHumanPlayers(Math.max(0, Math.min(6, patch.getMinHumanPlayers())));
        cfg.setMinDelayMs(Math.max(500, patch.getMinDelayMs()));
        cfg.setMaxDelayMs(Math.max(cfg.getMinDelayMs(), patch.getMaxDelayMs()));
        cfg.setBotStartingBalance(Math.max(100L, patch.getBotStartingBalance()));
        return configRepo.save(cfg);
    }

    /**
     * Fills empty seats with AI bots according to table matchmaking mode (only before a round starts).
     */
    public void fillBotsForTable(ThreePattiTable table, int requestedBotCount) {
        if ("PLAYING".equals(table.getStatus())) return;
        ThreePattiBotConfig cfg = getOrCreateConfig();
        if (!cfg.isBotsEnabled() || !table.isBotsEnabled() || "HUMAN_ONLY".equals(table.getMatchmakingMode())) {
            return;
        }

        int existingBots = (int) table.getSeats().stream().filter(s -> "BOT".equals(s.getPlayerType())).count();
        int openSeats = Math.max(0, table.getMaxPlayers() - table.getSeats().size());
        int maxAllowedBots = Math.min(cfg.getAllowedBotCount(), openSeats + existingBots);
        int desiredBots = requestedBotCount > 0
            ? Math.min(requestedBotCount, maxAllowedBots)
            : maxAllowedBots;

        int toAdd = Math.max(0, desiredBots - existingBots);
        if (toAdd <= 0) return;

        Difficulty diff = parseDifficulty(table.getBotDifficulty() != null ? table.getBotDifficulty() : cfg.getDefaultDifficulty());
        List<ThreePattiBotProfile> roster = ThreePattiBotProfile.defaultRoster(diff);
        Set<String> usedIds = new HashSet<>();
        for (Seat s : table.getSeats()) {
            usedIds.add(s.getUserId());
        }

        for (ThreePattiBotProfile profile : roster) {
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
            botSeat.setBotStatusMessage("");
            botSeat.setBalance(cfg.getBotStartingBalance());
            table.getSeats().add(botSeat);
            usedIds.add(profile.getBotId());
            toAdd--;
        }
    }

    public long resolveActionDelayMs(String difficultyStr, ThreePattiBotConfig cfg) {
        int min = cfg != null ? cfg.getMinDelayMs() : 1200;
        int max = cfg != null ? cfg.getMaxDelayMs() : 3500;
        if ("EASY".equalsIgnoreCase(difficultyStr)) {
            min = Math.max(1000, min);
            max = Math.min(3000, Math.max(min + 500, max));
        } else if ("HARD".equalsIgnoreCase(difficultyStr)) {
            min = Math.max(2000, min);
            max = Math.max(min + 1000, 4500);
        } else {
            min = Math.max(1500, min);
            max = Math.max(min + 1000, 3800);
        }
        return min + (long) (Math.random() * (max - min + 1));
    }

    private Difficulty parseDifficulty(String d) {
        try {
            return Difficulty.valueOf(d.toUpperCase());
        } catch (Exception e) {
            return Difficulty.MEDIUM;
        }
    }
}
