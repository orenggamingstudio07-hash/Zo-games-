package com.playverse.poker.service;

import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.poker.document.PokerBotConfig;
import com.playverse.poker.document.PokerHandHistory;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.PotSlice;
import com.playverse.poker.document.PokerTable.Seat;
import com.playverse.poker.document.PokerTable.WinnerInfo;
import com.playverse.poker.repository.PokerHandHistoryRepository;
import com.playverse.poker.repository.PokerTableRepository;
import com.playverse.repository.UserRepository;
import com.playverse.service.WalletService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PokerService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final PokerTableRepository tableRepo;
    private final PokerHandHistoryRepository historyRepo;
    private final UserRepository userRepo;
    private final WalletService walletService;
    private final PokerGameEngine engine;
    private final PokerBettingService bettingService;
    private final PokerPotService potService;
    private final SimpMessagingTemplate messaging;
    private final PokerBotService botService;
    private final PokerBotStrategy botStrategy;
    private final PokerBotScheduler botScheduler;

    private final ConcurrentHashMap<String, Object> tableLocks = new ConcurrentHashMap<>();

    @Autowired
    public PokerService(
        PokerTableRepository tableRepo,
        PokerHandHistoryRepository historyRepo,
        UserRepository userRepo,
        WalletService walletService,
        PokerGameEngine engine,
        PokerBettingService bettingService,
        PokerPotService potService,
        SimpMessagingTemplate messaging,
        PokerBotService botService,
        PokerBotStrategy botStrategy,
        PokerBotScheduler botScheduler
    ) {
        this.tableRepo = tableRepo;
        this.historyRepo = historyRepo;
        this.userRepo = userRepo;
        this.walletService = walletService;
        this.engine = engine;
        this.bettingService = bettingService;
        this.potService = potService;
        this.messaging = messaging;
        this.botService = botService;
        this.botStrategy = botStrategy;
        this.botScheduler = botScheduler;
    }

    private Object lockFor(String tableId) {
        return tableLocks.computeIfAbsent(tableId, k -> new Object());
    }

    public List<PokerTable> listPublicTables() {
        return tableRepo.findByIsPrivateFalseOrderByCreatedAtDesc().stream()
            .map(t -> engine.sanitizeForViewer(t, null))
            .toList();
    }

    public PokerTable getTable(String tableId, String viewerUserId) {
        PokerTable t = loadTable(tableId);
        return engine.sanitizeForViewer(t, viewerUserId);
    }

    public PokerTable createTable(
        String userId,
        String name,
        boolean isPrivate,
        long smallBlind,
        long bigBlind,
        long minBuyIn,
        long maxBuyIn,
        long buyIn,
        int maxPlayers,
        String matchmakingMode,
        boolean botsEnabled,
        int targetBotCount,
        String botDifficulty
    ) {
        PokerBotConfig cfg = botService != null ? botService.getOrCreateConfig() : null;
        if (cfg != null && !cfg.isPokerEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "POKER_DISABLED", "Poker is currently disabled by admin.");
        }

        long safeSb = Math.max(1L, smallBlind);
        long safeBb = Math.max(safeSb, bigBlind);
        long safeMinBuy = Math.max(safeBb * 5L, minBuyIn);
        long safeMaxBuy = Math.max(safeMinBuy, maxBuyIn);
        int safeMaxPlayers = Math.max(2, Math.min(9, maxPlayers));
        long actualBuyIn = Math.max(safeMinBuy, Math.min(safeMaxBuy, buyIn > 0 ? buyIn : safeMinBuy));

        User user = loadUser(userId);
        Wallet wallet = walletService.getOrCreateWallet(userId);
        if (wallet.getDiamondBalance() < actualBuyIn) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Need at least " + actualBuyIn + " virtual chips to buy in.");
        }

        PokerTable t = new PokerTable();
        t.setTableCode(generateCode());
        t.setName(name != null && !name.isBlank() ? name.trim() : user.getUsername() + "'s Poker Table");
        t.setPrivate(isPrivate);
        t.setOwnerUserId(userId);
        t.setSmallBlind(safeSb);
        t.setBigBlind(safeBb);
        t.setMinBuyIn(safeMinBuy);
        t.setMaxBuyIn(safeMaxBuy);
        t.setMaxPlayers(safeMaxPlayers);
        t.setMatchmakingMode(matchmakingMode != null ? matchmakingMode : (isPrivate ? "HUMAN_ONLY" : "HUMAN_PLUS_BOTS"));
        t.setBotsEnabled(botsEnabled);
        t.setTargetBotCount(Math.max(0, Math.min(safeMaxPlayers - 1, targetBotCount)));
        t.setBotDifficulty(botDifficulty != null ? botDifficulty.toUpperCase() : "MEDIUM");
        t.setTurnTimerSeconds(cfg != null ? cfg.getTurnTimerSeconds() : 30);
        t.setStatus("WAITING");

        walletService.debitDiamonds(
            userId, actualBuyIn, TransactionType.GAME_REWARD, "poker_buyin",
            "pk_buyin_" + t.getTableCode() + "_" + userId + "_" + UUID.randomUUID(),
            "Poker Table Buy-In (" + t.getName() + ")"
        );

        Seat seat = buildHumanSeat(0, user, actualBuyIn);
        t.setSeats(new ArrayList<>(List.of(seat)));
        if (botService != null && t.isBotsEnabled() && !"HUMAN_ONLY".equals(t.getMatchmakingMode()) && targetBotCount > 0) {
            botService.fillBotsForTable(t, targetBotCount);
        }
        t = tableRepo.save(t);
        broadcastTable(t);
        return engine.sanitizeForViewer(t, userId);
    }

    public PokerTable quickPlay(String userId, Long requestedBuyIn) {
        List<PokerTable> publicTables = tableRepo.findByIsPrivateFalseOrderByCreatedAtDesc();
        Wallet wallet = walletService.getOrCreateWallet(userId);
        for (PokerTable t : publicTables) {
            boolean alreadySeated = t.getSeats().stream().anyMatch(s -> s.getUserId().equals(userId));
            if (alreadySeated) {
                return engine.sanitizeForViewer(t, userId);
            }
            if (t.getSeats().size() < t.getMaxPlayers()
                && "WAITING".equals(t.getStatus())
                && wallet.getDiamondBalance() >= t.getMinBuyIn()) {
                return joinTable(userId, t.getId(), requestedBuyIn);
            }
        }
        PokerBotConfig cfg = botService != null ? botService.getOrCreateConfig() : new PokerBotConfig();
        long sb = cfg.getDefaultSmallBlind();
        long bb = cfg.getDefaultBigBlind();
        long minBuy = cfg.getDefaultMinBuyIn();
        long maxBuy = cfg.getDefaultMaxBuyIn();
        long buyIn = requestedBuyIn != null ? requestedBuyIn : Math.min(wallet.getDiamondBalance(), Math.max(minBuy, bb * 20L));
        return createTable(userId, "Quick Hold'em", false, sb, bb, minBuy, maxBuy, buyIn,
            cfg.getDefaultMaxPlayers(), "HUMAN_PLUS_BOTS", true, 0, cfg.getDefaultDifficulty());
    }

    public PokerTable practiceWithBots(String userId, int botCount, String difficulty, Long requestedBuyIn) {
        int safeBots = Math.max(1, Math.min(8, botCount));
        PokerBotConfig cfg = botService != null ? botService.getOrCreateConfig() : new PokerBotConfig();
        long sb = cfg.getDefaultSmallBlind();
        long bb = cfg.getDefaultBigBlind();
        long minBuy = cfg.getDefaultMinBuyIn();
        long maxBuy = cfg.getDefaultMaxBuyIn();
        long buyIn = requestedBuyIn != null ? requestedBuyIn : Math.max(minBuy, bb * 25L);
        PokerTable table = createTable(
            userId, "Practice Hold'em (" + safeBots + " AI)", true, sb, bb, minBuy, maxBuy, buyIn,
            9, "PRACTICE", true, safeBots, difficulty != null ? difficulty : cfg.getDefaultDifficulty()
        );
        return startHand(userId, table.getId());
    }

    public PokerTable matchmakeStart(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            if ("PLAYING".equals(t.getStatus())) {
                return engine.sanitizeForViewer(t, userId);
            }
            if (t.getSeats().size() < 4 && botService != null && !"HUMAN_ONLY".equals(t.getMatchmakingMode())) {
                botService.fillBotsForTable(t, 4 - t.getSeats().size());
                t.setUpdatedAt(Instant.now());
                tableRepo.save(t);
            }
        }
        return startHand(userId, tableId);
    }

    public PokerTable joinTable(String userId, String tableIdOrCode, Long requestedBuyIn) {
        PokerTable found = tableRepo.findById(tableIdOrCode)
            .or(() -> tableRepo.findByTableCode(tableIdOrCode.toUpperCase()))
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TABLE_NOT_FOUND", "Poker table not found."));

        synchronized (lockFor(found.getId())) {
            PokerTable t = loadTable(found.getId());
            Optional<Seat> existing = t.getSeats().stream().filter(s -> s.getUserId().equals(userId)).findFirst();
            if (existing.isPresent()) {
                existing.get().setConnected(true);
                t = tableRepo.save(t);
                broadcastTable(t);
                return engine.sanitizeForViewer(t, userId);
            }

            if (t.getSeats().size() >= t.getMaxPlayers()) {
                if (!"PLAYING".equals(t.getStatus())) {
                    Optional<Seat> botSeat = t.getSeats().stream().filter(s -> "BOT".equals(s.getPlayerType())).findFirst();
                    if (botSeat.isPresent()) {
                        t.getSeats().remove(botSeat.get());
                        reindexSeats(t);
                    } else {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "TABLE_FULL", "Table is full.");
                    }
                } else {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "TABLE_FULL", "Table is full.");
                }
            }

            long actualBuyIn = requestedBuyIn != null ? requestedBuyIn : t.getMinBuyIn();
            if (actualBuyIn < t.getMinBuyIn() || actualBuyIn > t.getMaxBuyIn()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_BUYIN",
                    "Buy-in must be between " + t.getMinBuyIn() + " and " + t.getMaxBuyIn() + ".");
            }

            Wallet wallet = walletService.getOrCreateWallet(userId);
            if (wallet.getDiamondBalance() < actualBuyIn) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Need at least " + actualBuyIn + " virtual chips to buy in.");
            }

            walletService.debitDiamonds(
                userId, actualBuyIn, TransactionType.GAME_REWARD, t.getId(),
                "pk_buyin_" + t.getId() + "_" + userId + "_" + UUID.randomUUID(),
                "Poker Table Buy-In (" + t.getName() + ")"
            );

            User user = loadUser(userId);
            Seat seat = buildHumanSeat(t.getSeats().size(), user, actualBuyIn);
            if ("PLAYING".equals(t.getStatus())) {
                seat.setFolded(true);
                seat.setLastAction("WAITING");
            }
            t.getSeats().add(seat);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public PokerTable leaveTable(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            int idx = findSeatIndex(t, userId);
            if (idx < 0) return engine.sanitizeForViewer(t, userId);

            Seat leaving = t.getSeats().get(idx);
            if ("PLAYING".equals(t.getStatus()) && !leaving.isFolded()) {
                leaving.setFolded(true);
                leaving.setLastAction("FOLD");
                leaving.setConnected(false);
                if (t.getCurrentTurnIndex() == idx) {
                    advanceAfterAction(t);
                } else {
                    checkFoldWin(t);
                }
            }

            long cashout = leaving.getStack();
            if ("HUMAN".equals(leaving.getPlayerType()) && cashout > 0) {
                walletService.creditDiamonds(
                    userId, cashout, TransactionType.GAME_REWARD, t.getId(),
                    "pk_cashout_" + t.getId() + "_" + userId + "_" + UUID.randomUUID(),
                    "Poker Table Cash-Out (" + t.getName() + ")"
                );
            }

            t.getSeats().remove(leaving);
            reindexSeats(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public PokerTable rebuy(String userId, String tableId, long amount) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            if ("PLAYING".equals(t.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "HAND_ACTIVE", "Cannot rebuy during an active hand.");
            }
            Seat seat = findSeatOrThrow(t, userId);
            long newStack = seat.getStack() + amount;
            if (amount <= 0 || newStack > t.getMaxBuyIn()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REBUY", "Rebuy cannot exceed max buy-in (" + t.getMaxBuyIn() + ").");
            }
            Wallet wallet = walletService.getOrCreateWallet(userId);
            if (wallet.getDiamondBalance() < amount) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INSUFFICIENT_CHIPS", "Insufficient virtual chips for rebuy.");
            }
            walletService.debitDiamonds(
                userId, amount, TransactionType.GAME_REWARD, t.getId(),
                "pk_rebuy_" + t.getId() + "_" + userId + "_" + UUID.randomUUID(),
                "Poker Rebuy (" + t.getName() + ")"
            );
            seat.setStack(newStack);
            seat.setSittingOut(false);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public PokerTable startHand(String userId, String tableId) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            if ("PLAYING".equals(t.getStatus())) {
                return engine.sanitizeForViewer(t, userId);
            }
            // Refill busted bots between hands
            for (Seat s : t.getSeats()) {
                if ("BOT".equals(s.getPlayerType()) && s.getStack() < t.getBigBlind()) {
                    s.setStack(Math.max(t.getMinBuyIn(), t.getBigBlind() * 50L));
                }
                s.setSittingOut(s.getStack() <= 0);
            }
            if (engine.countEligiblePlayers(t) < 2) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "NOT_ENOUGH_PLAYERS", "At least 2 funded players are required.");
            }

            t.setHandNumber(t.getHandNumber() + 1);
            t.setStatus("PLAYING");
            t.setStreet("PRE_FLOP");
            t.setPot(0L);
            t.setPots(new ArrayList<>());
            t.setCommunityCards(new ArrayList<>());
            t.setActionLog(new ArrayList<>());
            t.setLastWinners(new ArrayList<>());

            List<String> deck = engine.createShuffledDeck();
            int dealIdx = 0;
            for (Seat s : t.getSeats()) {
                s.setStreetBet(0L);
                s.setTotalContribution(0L);
                s.setFolded(s.isSittingOut());
                s.setAllIn(false);
                s.setActedThisStreet(false);
                s.setLastAction(null);
                s.setStatusMessage("");
                if (!s.isSittingOut()) {
                    s.setHoleCards(new ArrayList<>(List.of(deck.get(dealIdx++), deck.get(dealIdx++))));
                } else {
                    s.setHoleCards(new ArrayList<>());
                }
            }
            t.setDeck(new ArrayList<>(deck.subList(dealIdx, deck.size())));

            int eligibleCount = engine.countEligiblePlayers(t);
            int dealerIdx = t.getHandNumber() == 1 ? engine.findNextEligibleIndex(t, -1) : engine.findNextEligibleIndex(t, t.getDealerIndex());
            t.setDealerIndex(dealerIdx);

            int sbIdx;
            int bbIdx;
            if (eligibleCount == 2) {
                // Heads-up: Dealer posts Small Blind, other posts Big Blind
                sbIdx = dealerIdx;
                bbIdx = engine.findNextEligibleIndex(t, sbIdx);
            } else {
                sbIdx = engine.findNextEligibleIndex(t, dealerIdx);
                bbIdx = engine.findNextEligibleIndex(t, sbIdx);
            }
            t.setSmallBlindIndex(sbIdx);
            t.setBigBlindIndex(bbIdx);

            Seat sbSeat = t.getSeats().get(sbIdx);
            long sbPaid = Math.min(t.getSmallBlind(), sbSeat.getStack());
            bettingService.commitChips(t, sbSeat, sbPaid);
            if (sbSeat.getStack() == 0) sbSeat.setAllIn(true);
            sbSeat.setLastAction("SB");

            Seat bbSeat = t.getSeats().get(bbIdx);
            long bbPaid = Math.min(t.getBigBlind(), bbSeat.getStack());
            bettingService.commitChips(t, bbSeat, bbPaid);
            if (bbSeat.getStack() == 0) bbSeat.setAllIn(true);
            bbSeat.setLastAction("BB");

            t.setCurrentBet(Math.max(sbPaid, bbPaid));
            t.setLastFullRaise(t.getBigBlind());
            t.setMinRaise(t.getBigBlind());
            t.setPots(potService.calculatePots(t.getSeats()));

            // Pre-flop first action: left of BB (or SB in heads-up)
            int firstTurn = eligibleCount == 2 ? sbIdx : engine.findNextActionableIndex(t, bbIdx);
            if (engine.countActionablePlayers(t) <= 1) {
                runOutToShowdown(t);
            } else {
                t.setCurrentTurnIndex(firstTurn);
                t.setTurnDeadline(Instant.now().plusSeconds(t.getTurnTimerSeconds()));
                markThinkingBot(t);
            }

            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public PokerTable playerAction(String userId, String tableId, String action, Long amount) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            if (!"PLAYING".equals(t.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "HAND_NOT_ACTIVE", "No active hand in progress.");
            }
            Seat seat = t.getSeats().get(t.getCurrentTurnIndex());
            if (!seat.getUserId().equals(userId)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "NOT_YOUR_TURN", "Wait for your turn.");
            }
            if (seat.isFolded() || seat.isAllIn()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "CANNOT_ACT", "You cannot act in this hand.");
            }

            bettingService.applyAction(t, seat, action, amount);
            seat.setStatusMessage("");
            t.setPots(potService.calculatePots(t.getSeats()));
            advanceAfterAction(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
            return engine.sanitizeForViewer(t, userId);
        }
    }

    public void executeBotTurn(String tableId, String botUserId, int expectedHand, String expectedStreet, int expectedTurnIdx) {
        if (botStrategy == null) return;
        synchronized (lockFor(tableId)) {
            PokerTable t = tableRepo.findById(tableId).orElse(null);
            if (t == null || !"PLAYING".equals(t.getStatus())) return;
            if (t.getHandNumber() != expectedHand || !expectedStreet.equals(t.getStreet()) || t.getCurrentTurnIndex() != expectedTurnIdx) {
                return;
            }
            Seat bot = t.getSeats().get(t.getCurrentTurnIndex());
            if (!bot.getUserId().equals(botUserId) || !"BOT".equals(bot.getPlayerType()) || bot.isFolded() || bot.isAllIn()) {
                return;
            }

            PokerBotStrategy.BotDecision decision = botStrategy.decide(t, bot);
            try {
                bettingService.applyAction(t, bot, decision.action(), decision.amount());
            } catch (ApiException ex) {
                long toCall = Math.max(0L, t.getCurrentBet() - bot.getStreetBet());
                bettingService.applyAction(t, bot, toCall == 0 ? "CHECK" : "FOLD", null);
            }
            bot.setStatusMessage("");
            t.setPots(potService.calculatePots(t.getSeats()));
            advanceAfterAction(t);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            scheduleBotIfNeeded(t);
        }
    }

    private void advanceAfterAction(PokerTable t) {
        if (checkFoldWin(t)) return;

        if (bettingService.isStreetComplete(t)) {
            if ("RIVER".equals(t.getStreet()) || engine.countActionablePlayers(t) <= 1) {
                runOutToShowdown(t);
                return;
            }
            advanceToNextStreet(t);
        } else {
            t.setCurrentTurnIndex(engine.findNextActionableIndex(t, t.getCurrentTurnIndex()));
            t.setTurnDeadline(Instant.now().plusSeconds(t.getTurnTimerSeconds()));
            markThinkingBot(t);
        }
    }

    private boolean checkFoldWin(PokerTable t) {
        if (engine.countNonFoldedPlayers(t) <= 1) {
            settleHand(t, false);
            return true;
        }
        return false;
    }

    private void advanceToNextStreet(PokerTable t) {
        String nextStreet = switch (t.getStreet()) {
            case "PRE_FLOP" -> "FLOP";
            case "FLOP" -> "TURN";
            case "TURN" -> "RIVER";
            default -> "SHOWDOWN";
        };
        if ("SHOWDOWN".equals(nextStreet)) {
            settleHand(t, true);
            return;
        }

        engine.dealCommunityForStreet(t, nextStreet);
        t.setCurrentBet(0L);
        t.setLastFullRaise(t.getBigBlind());
        t.setMinRaise(t.getBigBlind());
        for (Seat s : t.getSeats()) {
            s.setStreetBet(0L);
            s.setActedThisStreet(false);
        }
        t.setCurrentTurnIndex(engine.findNextActionableIndex(t, t.getDealerIndex()));
        t.setTurnDeadline(Instant.now().plusSeconds(t.getTurnTimerSeconds()));
        markThinkingBot(t);
    }

    private void runOutToShowdown(PokerTable t) {
        while (!"RIVER".equals(t.getStreet()) && !"SHOWDOWN".equals(t.getStreet())) {
            String next = switch (t.getStreet()) {
                case "PRE_FLOP" -> "FLOP";
                case "FLOP" -> "TURN";
                case "TURN" -> "RIVER";
                default -> "SHOWDOWN";
            };
            if ("SHOWDOWN".equals(next)) break;
            engine.dealCommunityForStreet(t, next);
        }
        settleHand(t, true);
    }

    private void settleHand(PokerTable t, boolean showdown) {
        if (t.getSettledHandNumber() == t.getHandNumber()) return;
        t.setSettledHandNumber(t.getHandNumber());
        t.setStatus("ROUND_OVER");
        t.setStreet(showdown ? "SHOWDOWN" : "FOLD_WIN");

        potService.returnUncalledExcess(t);
        List<PotSlice> pots = potService.calculatePots(t.getSeats());
        t.setPots(pots);
        Map<String, WinnerInfo> payouts = potService.settlePots(t, pots, showdown);
        t.setLastWinners(new ArrayList<>(payouts.values()));

        PokerHandHistory hist = new PokerHandHistory();
        hist.setTableId(t.getId());
        hist.setTableName(t.getName());
        hist.setHandNumber(t.getHandNumber());
        hist.setPotTotal(t.getPot());
        hist.setCommunityCards(new ArrayList<>(t.getCommunityCards()));
        hist.setWinners(new ArrayList<>(payouts.values()));

        List<PokerHandHistory.Participant> parts = new ArrayList<>();
        for (Seat s : t.getSeats()) {
            PokerHandHistory.Participant p = new PokerHandHistory.Participant();
            p.setUserId(s.getUserId());
            p.setUsername(s.getUsername());
            p.setPlayerType(s.getPlayerType());
            p.setContributed(s.getTotalContribution());
            WinnerInfo wi = payouts.get(s.getUserId());
            p.setWon(wi != null ? wi.getAmountWon() : 0L);
            p.setFolded(s.isFolded());
            parts.add(p);
        }
        hist.setParticipants(parts);
        historyRepo.save(hist);
    }

    private void markThinkingBot(PokerTable t) {
        if (!"PLAYING".equals(t.getStatus()) || t.getSeats().isEmpty()) return;
        Seat current = t.getSeats().get(t.getCurrentTurnIndex());
        if ("BOT".equals(current.getPlayerType()) && !current.isFolded() && !current.isAllIn()) {
            current.setStatusMessage("Thinking...");
        }
    }

    private void scheduleBotIfNeeded(PokerTable t) {
        if (botScheduler != null && "PLAYING".equals(t.getStatus())) {
            botScheduler.scheduleNextIfBot(t);
        }
    }

    public List<PokerHandHistory> getHistory(String tableId) {
        if (tableId != null && !tableId.isBlank()) {
            return historyRepo.findTop30ByTableIdOrderByCreatedAtDesc(tableId);
        }
        return historyRepo.findTop30ByOrderByCreatedAtDesc();
    }

    public List<PokerHandHistory> getPlayerHistory(String playerId) {
        return historyRepo.findTop50ByParticipantsUserIdOrderByCreatedAtDesc(playerId);
    }

    public Map<String, Object> getPlayerStatistics(String playerId) {
        List<PokerHandHistory> list = historyRepo.findTop50ByParticipantsUserIdOrderByCreatedAtDesc(playerId);
        int handsPlayed = list.size();
        int handsWon = 0;
        long totalWon = 0L;
        long totalContributed = 0L;
        for (PokerHandHistory h : list) {
            for (PokerHandHistory.Participant p : h.getParticipants()) {
                if (playerId.equals(p.getUserId())) {
                    totalContributed += p.getContributed();
                    totalWon += p.getWon();
                    if (p.getWon() > 0) handsWon++;
                }
            }
        }
        return Map.of(
            "playerId", playerId,
            "handsPlayed", handsPlayed,
            "handsWon", handsWon,
            "winRate", handsPlayed > 0 ? Math.round((handsWon * 100.0) / handsPlayed) : 0,
            "totalWon", totalWon,
            "totalContributed", totalContributed
        );
    }

    public Map<String, Object> adminStats() {
        List<PokerTable> tables = tableRepo.findAll();
        long activeHands = tables.stream().filter(t -> "PLAYING".equals(t.getStatus())).count();
        long totalPlayers = tables.stream().mapToLong(t -> t.getSeats().size()).sum();
        return Map.of(
            "totalTables", tables.size(),
            "activeHands", activeHands,
            "totalSeatedPlayers", totalPlayers,
            "tables", tables.stream().map(t -> engine.sanitizeForViewer(t, null)).toList(),
            "recentHands", historyRepo.findTop30ByOrderByCreatedAtDesc()
        );
    }

    public PokerTable adminUpdateTableConfig(String tableId, long smallBlind, long bigBlind, long minBuyIn, long maxBuyIn) {
        synchronized (lockFor(tableId)) {
            PokerTable t = loadTable(tableId);
            long sb = Math.max(1L, smallBlind);
            long bb = Math.max(sb, bigBlind);
            t.setSmallBlind(sb);
            t.setBigBlind(bb);
            if (minBuyIn > 0) t.setMinBuyIn(minBuyIn);
            if (maxBuyIn >= t.getMinBuyIn()) t.setMaxBuyIn(maxBuyIn);
            t.setUpdatedAt(Instant.now());
            t = tableRepo.save(t);
            broadcastTable(t);
            return engine.sanitizeForViewer(t, null);
        }
    }

    private void broadcastTable(PokerTable t) {
        if (messaging == null) return;
        messaging.convertAndSend("/topic/poker/" + t.getId(), engine.sanitizeForViewer(t, null));
        for (Seat s : t.getSeats()) {
            if ("HUMAN".equals(s.getPlayerType())) {
                messaging.convertAndSendToUser(s.getUserId(), "/queue/poker", engine.sanitizeForViewer(t, s.getUserId()));
            }
        }
    }

    private Seat buildHumanSeat(int idx, User user, long stack) {
        Seat s = new Seat();
        s.setSeatIndex(idx);
        s.setUserId(user.getId());
        s.setUsername(user.getUsername());
        s.setAvatar(user.getUsername() != null && !user.getUsername().isEmpty()
            ? user.getUsername().substring(0, 1).toUpperCase()
            : "P");
        s.setPlayerType("HUMAN");
        s.setStack(stack);
        s.setConnected(true);
        return s;
    }

    private void reindexSeats(PokerTable t) {
        for (int i = 0; i < t.getSeats().size(); i++) {
            t.getSeats().get(i).setSeatIndex(i);
        }
    }

    private int findSeatIndex(PokerTable t, String userId) {
        for (int i = 0; i < t.getSeats().size(); i++) {
            if (t.getSeats().get(i).getUserId().equals(userId)) return i;
        }
        return -1;
    }

    private Seat findSeatOrThrow(PokerTable t, String userId) {
        int idx = findSeatIndex(t, userId);
        if (idx < 0) throw new ApiException(HttpStatus.NOT_FOUND, "NOT_SEATED", "You are not seated at this table.");
        return t.getSeats().get(idx);
    }

    private PokerTable loadTable(String tableId) {
        return tableRepo.findById(tableId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "TABLE_NOT_FOUND", "Poker table not found."));
    }

    private User loadUser(String userId) {
        return userRepo.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found."));
    }

    private String generateCode() {
        StringBuilder sb = new StringBuilder(6);
        for (int i = 0; i < 6; i++) {
            sb.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
        }
        return sb.toString();
    }
}
