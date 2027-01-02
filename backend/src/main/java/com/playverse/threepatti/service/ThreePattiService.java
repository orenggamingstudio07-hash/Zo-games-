package com.playverse.threepatti.service;

import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.UserRepository;
import com.playverse.service.WalletService;
import com.playverse.threepatti.document.ThreePattiHistory;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.PotSlice;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.document.ThreePattiTable.SideShowRequest;
import com.playverse.threepatti.document.ThreePattiTable.WinnerInfo;
import com.playverse.threepatti.model.Card;
import com.playverse.threepatti.repository.ThreePattiHistoryRepository;
import com.playverse.threepatti.repository.ThreePattiTableRepository;
import com.playverse.threepatti.service.ThreePattiBotDecisionEngine.BotAction;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ThreePattiService {

    private final ThreePattiTableRepository tableRepo;
    private final ThreePattiHistoryRepository historyRepo;
    private final UserRepository userRepo;
    private final WalletService walletService;
    private final ThreePattiGameEngine engine;
    private final ThreePattiHandEvaluator handEvaluator;
    private final ThreePattiBettingService bettingService;
    private final ThreePattiPotService potService;
    private final SimpMessagingTemplate messagingTemplate;

    private ThreePattiBotService botService;
    private ThreePattiBotDecisionEngine botDecisionEngine;
    private ThreePattiBotScheduler botScheduler;

    private final ConcurrentHashMap<String, Object> tableLocks = new ConcurrentHashMap<>();
    private final Random botRng = new Random();

    public ThreePattiService(
        ThreePattiTableRepository tableRepo,
        ThreePattiHistoryRepository historyRepo,
        UserRepository userRepo,
        WalletService walletService,
        ThreePattiGameEngine engine,
        ThreePattiHandEvaluator handEvaluator,
        ThreePattiBettingService bettingService,
        ThreePattiPotService potService,
        SimpMessagingTemplate messagingTemplate
    ) {
        this.tableRepo = tableRepo;
        this.historyRepo = historyRepo;
        this.userRepo = userRepo;
        this.walletService = walletService;
        this.engine = engine;
        this.handEvaluator = handEvaluator;
        this.bettingService = bettingService;
        this.potService = potService;
        this.messagingTemplate = messagingTemplate;
    }

    @Autowired(required = false)
    public void setBotDependencies(
        ThreePattiBotService botService,
        ThreePattiBotDecisionEngine botDecisionEngine,
        ThreePattiBotScheduler botScheduler
    ) {
        this.botService = botService;
        this.botDecisionEngine = botDecisionEngine;
        this.botScheduler = botScheduler;
    }

    private Object lockFor(String tableId) {
        return tableLocks.computeIfAbsent(tableId, k -> new Object());
    }

    public List<ThreePattiTable> listPublicTables() {
        return tableRepo.findByIsPrivateFalseOrderByCreatedAtDesc().stream()
            .map(t -> engine.sanitizeForViewer(t, null))
            .toList();
    }

    public ThreePattiTable getTable(String tableId, String viewerUserId) {
        ThreePattiTable t = loadTable(tableId);
        return engine.sanitizeForViewer(t, viewerUserId);
    }

    public ThreePattiTable createTable(String userId, String name, boolean isPrivate, long bootAmount, long minBalance) {
        return createTable(userId, name, isPrivate, bootAmount, minBalance, isPrivate ? "HUMAN_ONLY" : "HUMAN_PLUS_BOTS", !isPrivate, 0, "MEDIUM");
    }

    public ThreePattiTable createTable(
        String userId,
        String name,
        boolean isPrivate,
        long bootAmount,
        long minBalance,
        String matchmakingMode,
        boolean botsEnabled,
        int targetBotCount,
        String botDifficulty
    ) {
        User user = loadUser(userId);
        Wallet wallet = walletService.getOrCreateWallet(userId);
        long safeBoot = Math.max(1L, bootAmount);
        long safeMinBal = Math.max(safeBoot * 2L, minBalance);
        if (wallet.getDiamondBalance() < safeMinBal) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Need at least " + safeMinBal + " virtual chips to create this table.");
        }

        ThreePattiTable t = new ThreePattiTable();
        t.setTableCode(generateCode());
        t.setName(name != null && !name.isBlank() ? name.trim() : user.getUsername() + "'s Table");
        t.setPrivate(isPrivate);
        t.setOwnerUserId(userId);
        t.setBootAmount(safeBoot);
        t.setMinBalance(safeMinBal);
        t.setCurrentStake(safeBoot);
        t.setMatchmakingMode(matchmakingMode != null ? matchmakingMode : (isPrivate ? "HUMAN_ONLY" : "HUMAN_PLUS_BOTS"));
        t.setBotsEnabled(botsEnabled);
        t.setTargetBotCount(Math.max(0, Math.min(5, targetBotCount)));
        t.setBotDifficulty(botDifficulty != null ? botDifficulty : "MEDIUM");
        t.setStatus("WAITING");

        Seat seat = buildSeat(0, user, wallet.getDiamondBalance());
        t.setSeats(new ArrayList<>(List.of(seat)));
        if (botService != null && t.isBotsEnabled() && !"HUMAN_ONLY".equals(t.getMatchmakingMode()) && targetBotCount > 0) {
            botService.fillBotsForTable(t, targetBotCount);
        }
        recomputeSmartLimits(t);
        t = tableRepo.save(t);
        broadcastTable(t);
        return engine.sanitizeForViewer(t, userId);
    }

    public ThreePattiTable practiceWithBots(String userId, int botCount, String difficulty) {
        int safeBots = Math.max(1, Math.min(5, botCount));
        ThreePattiTable table = createTable(
            userId,
            "Practice vs AI (" + safeBots + " Bots)",
            true,
            10L,
            20L,
            "PRACTICE",
            true,
            safeBots,
            difficulty != null ? difficulty : "MEDIUM"
        );
        return startRound(userId, table.getId());
    }

    public ThreePattiTable quickPlay(String userId) {
        List<ThreePattiTable> publicTables = tableRepo.findByIsPrivateFalseOrderByCreatedAtDesc();
        Wallet wallet = walletService.getOrCreateWallet(userId);
        for (ThreePattiTable t : publicTables) {
            boolean alreadySeated = t.getSeats().stream().anyMatch(s -> s.getUserId().equals(userId));
            if (alreadySeated && "WAITING".equals(t.getStatus())) {
                return engine.sanitizeForViewer(t, userId);
            }
            if (!alreadySeated
                && t.getSeats().size() < t.getMaxPlayers()
                && "WAITING".equals(t.getStatus())
                && wallet.getDiamondBalance() >= t.getMinBalance()) {
                return joinTable(userId, t.getId());
            }
        }
        return createTable(userId, "Quick Match", false, 10L, 20L, "HUMAN_PLUS_BOTS", true, 0, "MEDIUM");
    }

    public ThreePattiTable matchmakeStart(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            if ("PLAYING".equals(t.getStatus())) {
                return engine.sanitizeForViewer(t, userId);
            }
            if (t.getSeats().size() < 4 && botService != null && !"HUMAN_ONLY".equals(t.getMatchmakingMode())) {
                botService.fillBotsForTable(t, 4 - t.getSeats().size());
                recomputeSmartLimits(t);
                t.setUpdatedAt(Instant.now());
                tableRepo.save(t);
            }
        }
        return startRound(userId, tableId);
    }

    public ThreePattiTable joinTable(String userId, String tableIdOrCode) {
        ThreePattiTable found = tableRepo.findById(tableIdOrCode)
            .or(() -> tableRepo.findByTableCode(tableIdOrCode.toUpperCase()))
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TABLE_NOT_FOUND", "Table not found."));

        synchronized (lockFor(found.getId())) {
            ThreePattiTable t = loadTable(found.getId());
            Optional<Seat> existing = t.getSeats().stream().filter(s -> s.getUserId().equals(userId)).findFirst();
            if (existing.isPresent()) {
                existing.get().setConnected(true);
                t = tableRepo.save(t);
                broadcastTable(t);
                return engine.sanitizeForViewer(t, userId);
            }
            if (t.getSeats().size() >= t.getMaxPlayers()) {
                // If a bot occupies a seat and a human wants to join before round starts, replace a bot seat
                if (!"PLAYING".equals(t.getStatus())) {
                    Optional<Seat> botSeat = t.getSeats().stream().filter(s -> "BOT".equals(s.getPlayerType())).findFirst();
                    if (botSeat.isPresent()) {
                        t.getSeats().remove(botSeat.get());
                        reindexSeats(t);
                    } else {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "TABLE_FULL", "Table is full (max 6 players).");
                    }
                } else {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "TABLE_FULL", "Table is full (max 6 players).");
                }
            }
            Wallet wallet = walletService.getOrCreateWallet(userId);
            if (wallet.getDiamondBalance() < t.getMinBalance()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Minimum " + t.getMinBalance() + " chips required.");
            }
            User user = loadUser(userId);
            Seat seat = buildSeat(t.getSeats().size(), user, wallet.getDiamondBalance());
            if ("PLAYING".equals(t.getStatus())) {
                seat.setPacked(true);
                seat.setLastAction("WAITING");
            }
            t.getSeats().add(seat);
            recomputeSmartLimits(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable leaveTable(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            int idx = findSeatIndex(t, userId);
            if (idx < 0) return engine.sanitizeForViewer(t, userId);

            if ("PLAYING".equals(t.getStatus()) && !t.getSeats().get(idx).isPacked()) {
                t.getSeats().get(idx).setPacked(true);
                t.getSeats().get(idx).setLastAction("PACK");
                t.getSeats().get(idx).setConnected(false);
                checkAndSettleIfSingleSurvivor(t);
            } else {
                t.getSeats().remove(idx);
                reindexSeats(t);
                recomputeSmartLimits(t);
            }
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable startRound(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            if ("PLAYING".equals(t.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "ROUND_IN_PROGRESS", "A round is already in progress.");
            }
            if (botService != null && t.isBotsEnabled() && "HUMAN_PLUS_BOTS".equals(t.getMatchmakingMode()) && t.getSeats().size() < t.getMinPlayers()) {
                botService.fillBotsForTable(t, Math.max(1, t.getTargetBotCount()));
            }
            if (t.getSeats().size() < t.getMinPlayers()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "NOT_ENOUGH_PLAYERS", "At least 2 players required to start.");
            }
            findSeatOrThrow(t, userId);

            recomputeSmartLimits(t);
            List<Card> deck = engine.createShuffledDeck();
            t.setDeck(deck);
            t.setRoundNumber(t.getRoundNumber() + 1);
            t.setStatus("PLAYING");
            t.setPot(0L);
            t.setPots(new ArrayList<>());
            t.setPendingSideShow(null);
            t.setLastWinners(new ArrayList<>());
            t.setCurrentStake(t.getBootAmount());

            int dealIdx = 0;
            for (Seat s : t.getSeats()) {
                long boot = debitSeatChips(
                    s, t.getBootAmount(), t.getId(),
                    "tp_boot_" + t.getId() + "_" + t.getRoundNumber() + "_" + s.getUserId(),
                    "Three Patti Boot (Round #" + t.getRoundNumber() + ")",
                    true
                );
                s.setCards(new ArrayList<>(deck.subList(dealIdx, dealIdx + 3)));
                dealIdx += 3;
                s.setSeen(false);
                s.setPacked(boot < t.getBootAmount());
                s.setAllIn(s.getBalance() == 0 && !s.isPacked());
                s.setTotalBetInRound(boot);
                s.setLastAction(s.isPacked() ? "PACK" : "BOOT");
                s.setBotStatusMessage("");
                t.setPot(t.getPot() + boot);
            }
            t.setDeck(new ArrayList<>(deck.subList(dealIdx, deck.size())));
            t.setDealerIndex(t.getRoundNumber() % t.getSeats().size());
            t.setCurrentTurnIndex(engine.findNextTurnIndex(t, t.getDealerIndex()));
            t.setPots(potService.calculatePots(t.getSeats()));
            t.setTurnDeadline(Instant.now().plusSeconds(30));
            markThinkingBot(t);
            t.setUpdatedAt(Instant.now());

            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable seeCards(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            Seat seat = findSeatOrThrow(t, userId);
            if (seat.isPacked()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "PLAYER_PACKED", "Packed player cannot see cards.");
            }
            seat.setSeen(true);
            seat.setLastAction("SEEN");
            if ("BOT".equals(seat.getPlayerType())) {
                seat.setBotStatusMessage("");
            }
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable bet(String userId, String tableId, boolean raise, boolean allIn) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            Seat seat = ensurePlayersTurn(t, userId);

            long amount;
            if (allIn) {
                amount = seat.getBalance();
                if (amount <= 0) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "ZERO_BALANCE", "No chips left for All-In.");
                }
                seat.setAllIn(true);
                seat.setLastAction("ALL_IN");
            } else {
                amount = bettingService.computeRequiredBet(t, seat, raise);
                if (raise) {
                    long newBase = seat.isSeen() ? amount / 2L : amount;
                    t.setCurrentStake(Math.max(t.getCurrentStake(), newBase));
                }
                seat.setLastAction(seat.isSeen() ? (raise ? "RAISE" : "CHAAL") : "BLIND");
            }

            if ("BOT".equals(seat.getPlayerType())) {
                seat.setBotStatusMessage("");
            }

            debitSeatChips(
                seat, amount, t.getId(),
                "tp_bet_" + t.getId() + "_" + t.getRoundNumber() + "_" + userId + "_" + UUID.randomUUID(),
                "Three Patti " + seat.getLastAction(),
                false
            );
            seat.setTotalBetInRound(seat.getTotalBetInRound() + amount);
            if (seat.getBalance() == 0) seat.setAllIn(true);

            t.setPot(t.getPot() + amount);
            t.setPots(potService.calculatePots(t.getSeats()));
            advanceOrShowdown(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable pack(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            Seat seat = ensurePlayersTurn(t, userId);
            seat.setPacked(true);
            seat.setLastAction("PACK");
            if ("BOT".equals(seat.getPlayerType())) {
                seat.setBotStatusMessage("");
            }
            t.setPots(potService.calculatePots(t.getSeats()));
            if (!checkAndSettleIfSingleSurvivor(t)) {
                advanceOrShowdown(t);
            }
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable requestSideShow(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            Seat seat = ensurePlayersTurn(t, userId);
            if (engine.countActivePlayers(t) < 3) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "USE_SHOW", "Only 2 active players left; use Show instead.");
            }
            Seat target = engine.findPreviousActiveSeat(t, seat.getSeatIndex());
            if (target == null || !target.isSeen()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "SIDESHOW_UNAVAILABLE", "Previous active player must be Seen for Side Show.");
            }

            long cost = bettingService.computeSideShowCost(t, seat);
            if (cost > 0) {
                debitSeatChips(
                    seat, cost, t.getId(),
                    "tp_ss_" + t.getId() + "_" + t.getRoundNumber() + "_" + userId + "_" + UUID.randomUUID(),
                    "Three Patti Side Show",
                    false
                );
                seat.setTotalBetInRound(seat.getTotalBetInRound() + cost);
                t.setPot(t.getPot() + cost);
                t.setPots(potService.calculatePots(t.getSeats()));
            }

            SideShowRequest req = new SideShowRequest();
            req.setFromUserId(seat.getUserId());
            req.setToUserId(target.getUserId());
            req.setFromUsername(seat.getUsername());
            req.setToUsername(target.getUsername());
            req.setStatus("PENDING");
            t.setPendingSideShow(req);
            seat.setLastAction("SIDE_SHOW");
            if ("BOT".equals(seat.getPlayerType())) {
                seat.setBotStatusMessage("");
            }
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable respondSideShow(String userId, String tableId, boolean accept) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            SideShowRequest ss = t.getPendingSideShow();
            if (ss == null || !"PENDING".equals(ss.getStatus()) || !ss.getToUserId().equals(userId)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "NO_PENDING_SIDESHOW", "No pending Side Show for you.");
            }

            if (accept) {
                ss.setStatus("ACCEPTED");
                Seat challenger = findSeatOrThrow(t, ss.getFromUserId());
                Seat defender = findSeatOrThrow(t, ss.getToUserId());
                int cmp = handEvaluator.compareHands(challenger.getCards(), defender.getCards());
                if (cmp > 0) {
                    defender.setPacked(true);
                    defender.setLastAction("SS_LOST");
                } else {
                    challenger.setPacked(true);
                    challenger.setLastAction("SS_LOST");
                }
                t.setPots(potService.calculatePots(t.getSeats()));
            } else {
                ss.setStatus("REJECTED");
            }
            t.setPendingSideShow(null);
            if (!checkAndSettleIfSingleSurvivor(t)) {
                advanceOrShowdown(t);
            }
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public ThreePattiTable show(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            ensurePlaying(t);
            Seat seat = ensurePlayersTurn(t, userId);
            if (engine.countActivePlayers(t) != 2) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "SHOW_NOT_ALLOWED", "Show is only allowed when 2 active players remain.");
            }
            long cost = bettingService.computeRequiredBet(t, seat, false);
            if (cost > 0 && seat.getBalance() >= cost) {
                debitSeatChips(
                    seat, cost, t.getId(),
                    "tp_show_" + t.getId() + "_" + t.getRoundNumber() + "_" + userId + "_" + UUID.randomUUID(),
                    "Three Patti Show",
                    false
                );
                seat.setTotalBetInRound(seat.getTotalBetInRound() + cost);
                t.setPot(t.getPot() + cost);
            }
            seat.setLastAction("SHOW");
            if ("BOT".equals(seat.getPlayerType())) {
                seat.setBotStatusMessage("");
            }
            settleRound(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public void executeBotTurn(String tableId, String botUserId, int expectedRound, int expectedTurnIndex) {
        if (botDecisionEngine == null) return;
        ThreePattiTable t;
        Seat botSeat;
        BotAction action;

        synchronized (lockFor(tableId)) {
            t = tableRepo.findById(tableId).orElse(null);
            if (t == null || !"PLAYING".equals(t.getStatus())) return;
            if (t.getRoundNumber() != expectedRound || t.getCurrentTurnIndex() != expectedTurnIndex) return;
            if (t.getPendingSideShow() != null && "PENDING".equals(t.getPendingSideShow().getStatus())) return;
            if (expectedTurnIndex >= t.getSeats().size()) return;
            botSeat = t.getSeats().get(expectedTurnIndex);
            if (!botSeat.getUserId().equals(botUserId) || !"BOT".equals(botSeat.getPlayerType()) || botSeat.isPacked() || botSeat.isAllIn()) {
                return;
            }
            action = botDecisionEngine.decideTurnAction(t, botSeat, botRng);
        }

        switch (action) {
            case SEE -> {
                seeCards(botUserId, tableId);
                // After seeing cards on its turn, bot immediately evaluates next move
                synchronized (lockFor(tableId)) {
                    ThreePattiTable refreshed = loadTable(tableId);
                    if ("PLAYING".equals(refreshed.getStatus()) && refreshed.getCurrentTurnIndex() == expectedTurnIndex) {
                        Seat refreshedBot = refreshed.getSeats().get(expectedTurnIndex);
                        BotAction followUp = botDecisionEngine.decideTurnAction(refreshed, refreshedBot, botRng);
                        if (followUp == BotAction.SEE) followUp = BotAction.CHAAL;
                        dispatchBotAction(tableId, botUserId, followUp);
                    }
                }
            }
            default -> dispatchBotAction(tableId, botUserId, action);
        }
    }

    public void executeBotSideShowResponse(String tableId, String botUserId, int expectedRound) {
        if (botDecisionEngine == null) return;
        boolean accept;
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = tableRepo.findById(tableId).orElse(null);
            if (t == null || !"PLAYING".equals(t.getStatus()) || t.getRoundNumber() != expectedRound) return;
            SideShowRequest ss = t.getPendingSideShow();
            if (ss == null || !"PENDING".equals(ss.getStatus()) || !ss.getToUserId().equals(botUserId)) return;
            Seat botSeat = findSeatOrThrow(t, botUserId);
            accept = botDecisionEngine.decideSideShowResponse(botSeat);
        }
        respondSideShow(botUserId, tableId, accept);
    }

    private void dispatchBotAction(String tableId, String botUserId, BotAction action) {
        switch (action) {
            case BLIND, CHAAL -> bet(botUserId, tableId, false, false);
            case RAISE -> bet(botUserId, tableId, true, false);
            case ALL_IN -> bet(botUserId, tableId, false, true);
            case PACK -> pack(botUserId, tableId);
            case SIDE_SHOW -> {
                try {
                    requestSideShow(botUserId, tableId);
                } catch (ApiException ex) {
                    bet(botUserId, tableId, false, false);
                }
            }
            case SHOW -> {
                try {
                    show(botUserId, tableId);
                } catch (ApiException ex) {
                    bet(botUserId, tableId, false, false);
                }
            }
            case SEE -> bet(botUserId, tableId, false, false);
        }
    }

    public List<ThreePattiHistory> getHistory() {
        return historyRepo.findTop20ByOrderByEndedAtDesc();
    }

    public Map<String, Object> adminStats() {
        List<ThreePattiTable> tables = tableRepo.findAll();
        List<ThreePattiHistory> hist = historyRepo.findTop20ByOrderByEndedAtDesc();
        long activeTables = tables.size();
        long activeGames = tables.stream().filter(t -> "PLAYING".equals(t.getStatus())).count();
        long totalRounds = hist.size();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("activeTables", activeTables);
        res.put("activeGames", activeGames);
        res.put("recentRounds", totalRounds);
        res.put("tables", tables.stream().map(t -> engine.sanitizeForViewer(t, null)).toList());
        res.put("history", hist);
        return res;
    }

    public ThreePattiTable adminUpdateLimits(String tableId, Long bootAmount, Long bettingLimit) {
        synchronized (lockFor(tableId)) {
            ThreePattiTable t = loadTable(tableId);
            if (bootAmount != null && bootAmount >= 1) t.setBootAmount(bootAmount);
            if (bettingLimit != null && bettingLimit >= 1) t.setBettingLimit(bettingLimit);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, null);
        }
    }

    private long debitSeatChips(Seat seat, long requestedAmount, String tableId, String idempotencyKey, String description, boolean allowPartial) {
        if ("BOT".equals(seat.getPlayerType())) {
            long actual = allowPartial ? Math.min(requestedAmount, seat.getBalance()) : requestedAmount;
            if (actual > seat.getBalance()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Bot has insufficient chips.");
            }
            seat.setBalance(seat.getBalance() - actual);
            return actual;
        }
        Wallet w = walletService.getOrCreateWallet(seat.getUserId());
        long actual = allowPartial ? Math.min(requestedAmount, w.getDiamondBalance()) : requestedAmount;
        if (actual > 0) {
            w = walletService.debitDiamonds(
                seat.getUserId(), actual, TransactionType.GAME_REWARD, tableId, idempotencyKey, description
            );
        }
        seat.setBalance(w.getDiamondBalance());
        return actual;
    }

    private void advanceOrShowdown(ThreePattiTable t) {
        if (engine.countActionablePlayers(t) <= 1 && engine.countActivePlayers(t) >= 2) {
            settleRound(t);
            return;
        }
        t.setCurrentTurnIndex(engine.findNextTurnIndex(t, t.getCurrentTurnIndex()));
        t.setTurnDeadline(Instant.now().plusSeconds(30));
        markThinkingBot(t);
    }

    private void markThinkingBot(ThreePattiTable t) {
        if (!"PLAYING".equals(t.getStatus()) || t.getSeats().isEmpty()) return;
        Seat current = t.getSeats().get(t.getCurrentTurnIndex());
        if ("BOT".equals(current.getPlayerType()) && !current.isPacked() && !current.isAllIn()) {
            current.setBotStatusMessage("Thinking...");
        }
    }

    private void scheduleBotIfNeeded(ThreePattiTable t) {
        if (botScheduler != null && "PLAYING".equals(t.getStatus())) {
            botScheduler.scheduleNextIfBot(t);
        }
    }

    private boolean checkAndSettleIfSingleSurvivor(ThreePattiTable t) {
        if (engine.countActivePlayers(t) <= 1) {
            settleRound(t);
            return true;
        }
        return false;
    }

    private void settleRound(ThreePattiTable t) {
        if (t.getSettledRoundNumber() == t.getRoundNumber()) return;
        t.setSettledRoundNumber(t.getRoundNumber());
        t.setStatus("ROUND_OVER");

        List<PotSlice> pots = potService.calculatePots(t.getSeats());
        t.setPots(pots);
        Map<String, WinnerInfo> payouts = potService.settlePots(t.getSeats(), pots);

        for (WinnerInfo wi : payouts.values()) {
            if (wi.getAmountWon() > 0) {
                Seat winnerSeat = t.getSeats().stream()
                    .filter(s -> s.getUserId().equals(wi.getUserId()))
                    .findFirst()
                    .orElse(null);

                if (winnerSeat != null && "BOT".equals(winnerSeat.getPlayerType())) {
                    winnerSeat.setBalance(winnerSeat.getBalance() + wi.getAmountWon());
                } else {
                    Wallet w = walletService.creditDiamonds(
                        wi.getUserId(),
                        wi.getAmountWon(),
                        TransactionType.GAME_REWARD,
                        t.getId(),
                        "tp_win_" + t.getId() + "_" + t.getRoundNumber() + "_" + wi.getUserId(),
                        "Three Patti Pot Win (Round #" + t.getRoundNumber() + ")"
                    );
                    if (winnerSeat != null) {
                        winnerSeat.setBalance(w.getDiamondBalance());
                    }
                }
            }
        }
        t.setLastWinners(new ArrayList<>(payouts.values()));

        ThreePattiHistory hist = new ThreePattiHistory();
        hist.setTableId(t.getId());
        hist.setTableName(t.getName());
        hist.setRoundNumber(t.getRoundNumber());
        hist.setPotTotal(t.getPot());
        hist.setPlayerCount(t.getSeats().size());
        hist.setWinners(t.getLastWinners());
        historyRepo.save(hist);
    }

    private void recomputeSmartLimits(ThreePattiTable t) {
        List<Long> balances = t.getSeats().stream().map(Seat::getBalance).toList();
        var limits = bettingService.computeSmartLimits(balances, t.getBootAmount());
        t.setBootAmount(limits.bootAmount());
        t.setBettingLimit(limits.bettingLimit());
    }

    private void broadcastTable(ThreePattiTable t) {
        if (messagingTemplate == null) return;
        messagingTemplate.convertAndSend("/topic/three-patti/" + t.getId(), engine.sanitizeForViewer(t, null));
        for (Seat s : t.getSeats()) {
            if ("HUMAN".equals(s.getPlayerType())) {
                messagingTemplate.convertAndSendToUser(
                    s.getUserId(),
                    "/queue/three-patti",
                    engine.sanitizeForViewer(t, s.getUserId())
                );
            }
        }
    }

    private Seat buildSeat(int idx, User user, long balance) {
        Seat s = new Seat();
        s.setSeatIndex(idx);
        s.setUserId(user.getId());
        s.setUsername(user.getUsername());
        s.setAvatar(user.getAvatar());
        s.setPlayerType("HUMAN");
        s.setBalance(balance);
        return s;
    }

    private void reindexSeats(ThreePattiTable t) {
        for (int i = 0; i < t.getSeats().size(); i++) {
            t.getSeats().get(i).setSeatIndex(i);
        }
    }

    private int findSeatIndex(ThreePattiTable t, String userId) {
        for (int i = 0; i < t.getSeats().size(); i++) {
            if (t.getSeats().get(i).getUserId().equals(userId)) return i;
        }
        return -1;
    }

    private Seat findSeatOrThrow(ThreePattiTable t, String userId) {
        int idx = findSeatIndex(t, userId);
        if (idx < 0) throw new ApiException(HttpStatus.FORBIDDEN, "NOT_SEATED", "You are not seated at this table.");
        return t.getSeats().get(idx);
    }

    private Seat ensurePlayersTurn(ThreePattiTable t, String userId) {
        if (t.getSeats().isEmpty() || t.getCurrentTurnIndex() >= t.getSeats().size()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_TURN", "Invalid turn state.");
        }
        Seat current = t.getSeats().get(t.getCurrentTurnIndex());
        if (!current.getUserId().equals(userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NOT_YOUR_TURN", "Wait for your turn.");
        }
        if (t.getPendingSideShow() != null && "PENDING".equals(t.getPendingSideShow().getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SIDESHOW_PENDING", "Resolve pending Side Show first.");
        }
        return current;
    }

    private void ensurePlaying(ThreePattiTable t) {
        if (!"PLAYING".equals(t.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ROUND_NOT_ACTIVE", "Round is not active.");
        }
    }

    private ThreePattiTable loadTable(String tableId) {
        return tableRepo.findById(tableId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TABLE_NOT_FOUND", "Table not found."));
    }

    private User loadUser(String userId) {
        return userRepo.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found."));
    }

    private String generateCode() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
    }
}
