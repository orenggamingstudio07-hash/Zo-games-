package com.playverse.threepatti;

import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.repository.UserRepository;
import com.playverse.service.WalletService;
import com.playverse.threepatti.document.ThreePattiBotConfig;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.model.Card;
import com.playverse.threepatti.model.Card.Suit;
import com.playverse.threepatti.repository.ThreePattiBotConfigRepository;
import com.playverse.threepatti.repository.ThreePattiHistoryRepository;
import com.playverse.threepatti.repository.ThreePattiTableRepository;
import com.playverse.threepatti.service.*;
import com.playverse.threepatti.service.ThreePattiBotDecisionEngine.BotAction;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ThreePattiBotTest {

    private ThreePattiBotConfigRepository configRepo;
    private ThreePattiBotService botService;
    private ThreePattiHandEvaluator handEvaluator;
    private ThreePattiBettingService bettingService;
    private ThreePattiBotDecisionEngine decisionEngine;
    private ThreePattiTableRepository tableRepo;
    private ThreePattiHistoryRepository historyRepo;
    private UserRepository userRepo;
    private WalletService walletService;
    private ThreePattiGameEngine gameEngine;
    private ThreePattiPotService potService;
    private ThreePattiService service;

    @BeforeEach
    void setUp() {
        configRepo = Mockito.mock(ThreePattiBotConfigRepository.class);
        when(configRepo.findById("DEFAULT")).thenReturn(Optional.of(new ThreePattiBotConfig()));
        when(configRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        botService = new ThreePattiBotService(configRepo);
        handEvaluator = new ThreePattiHandEvaluator();
        bettingService = new ThreePattiBettingService();
        decisionEngine = new ThreePattiBotDecisionEngine(handEvaluator, bettingService);
        tableRepo = Mockito.mock(ThreePattiTableRepository.class);
        historyRepo = Mockito.mock(ThreePattiHistoryRepository.class);
        userRepo = Mockito.mock(UserRepository.class);
        walletService = Mockito.mock(WalletService.class);
        gameEngine = new ThreePattiGameEngine();
        potService = new ThreePattiPotService(handEvaluator);

        service = new ThreePattiService(
            tableRepo, historyRepo, userRepo, walletService, gameEngine, handEvaluator, bettingService, potService, null
        );
        service.setBotDependencies(botService, decisionEngine, null);
    }

    @Test
    void allocatesBotsForPracticeAndRespectsHumanOnlyMode() {
        ThreePattiTable practice = new ThreePattiTable();
        practice.setMatchmakingMode("PRACTICE");
        practice.setBotsEnabled(true);
        botService.fillBotsForTable(practice, 5);
        assertEquals(5, practice.getSeats().size());
        assertTrue(practice.getSeats().stream().allMatch(s -> "BOT".equals(s.getPlayerType())));

        ThreePattiTable humanOnly = new ThreePattiTable();
        humanOnly.setMatchmakingMode("HUMAN_ONLY");
        humanOnly.setBotsEnabled(false);
        botService.fillBotsForTable(humanOnly, 4);
        assertEquals(0, humanOnly.getSeats().size());
    }

    @Test
    void handStrengthNormalizedAcrossCategories() {
        double trail = decisionEngine.normalizeHandStrength(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 14), new Card(Suit.CLUBS, 14)));
        double pair = decisionEngine.normalizeHandStrength(List.of(new Card(Suit.SPADES, 8), new Card(Suit.HEARTS, 8), new Card(Suit.CLUBS, 3)));
        double weak = decisionEngine.normalizeHandStrength(List.of(new Card(Suit.SPADES, 2), new Card(Suit.HEARTS, 5), new Card(Suit.CLUBS, 9)));
        assertTrue(trail > 0.9);
        assertTrue(pair > weak);
        assertTrue(weak < 0.25);
    }

    @Test
    void easyMediumHardBotDecisionsAndInsufficientBalanceAllIn() {
        ThreePattiTable t = new ThreePattiTable();
        t.setCurrentStake(20L);
        t.setBettingLimit(500L);
        t.setPot(80L);

        Seat easyWeak = new Seat();
        easyWeak.setSeatIndex(0);
        easyWeak.setPlayerType("BOT");
        easyWeak.setBotDifficulty("EASY");
        easyWeak.setBotPersonality("CONSERVATIVE");
        easyWeak.setSeen(true);
        easyWeak.setBalance(1000L);
        easyWeak.setCards(List.of(new Card(Suit.SPADES, 2), new Card(Suit.HEARTS, 4), new Card(Suit.CLUBS, 7)));

        Seat hardStrong = new Seat();
        hardStrong.setSeatIndex(1);
        hardStrong.setPlayerType("BOT");
        hardStrong.setBotDifficulty("HARD");
        hardStrong.setBotPersonality("AGGRESSIVE");
        hardStrong.setSeen(true);
        hardStrong.setBalance(1000L);
        hardStrong.setCards(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 14), new Card(Suit.CLUBS, 14)));

        Seat lowBalBot = new Seat();
        lowBalBot.setSeatIndex(2);
        lowBalBot.setPlayerType("BOT");
        lowBalBot.setBotDifficulty("HARD");
        lowBalBot.setBotPersonality("RISK_TAKER");
        lowBalBot.setSeen(true);
        lowBalBot.setBalance(10L); // < 40 required Seen Chaal
        lowBalBot.setCards(List.of(new Card(Suit.SPADES, 13), new Card(Suit.HEARTS, 13), new Card(Suit.CLUBS, 13)));

        t.setSeats(List.of(easyWeak, hardStrong, lowBalBot));

        BotAction weakAct = decisionEngine.decideTurnAction(t, easyWeak, new Random(1L));
        BotAction strongAct = decisionEngine.decideTurnAction(t, hardStrong, new Random(1L));
        BotAction lowBalAct = decisionEngine.decideTurnAction(t, lowBalBot, new Random(1L));

        assertEquals(BotAction.PACK, weakAct);
        assertEquals(BotAction.RAISE, strongAct);
        assertEquals(BotAction.ALL_IN, lowBalAct);
    }

    @Test
    void botActionDelayRespectsDifficultyBounds() {
        ThreePattiBotConfig cfg = new ThreePattiBotConfig();
        long easyDelay = botService.resolveActionDelayMs("EASY", cfg);
        long hardDelay = botService.resolveActionDelayMs("HARD", cfg);
        assertTrue(easyDelay >= 1000 && easyDelay <= 3500);
        assertTrue(hardDelay >= 2000 && hardDelay <= 5000);
    }

    @Test
    void humanVsBotsFullRoundAndDuplicateTurnGuard() {
        User u = new User();
        u.setId("u1");
        u.setUsername("Prajwal");
        when(userRepo.findById("u1")).thenReturn(Optional.of(u));

        Wallet w = new Wallet();
        w.setUserId("u1");
        w.setDiamondBalance(500L);
        when(walletService.getOrCreateWallet("u1")).thenReturn(w);
        when(walletService.debitDiamonds(eq("u1"), anyLong(), any(), any(), any(), any())).thenAnswer(inv -> {
            long amt = inv.getArgument(1);
            w.setDiamondBalance(w.getDiamondBalance() - amt);
            return w;
        });

        Map<String, ThreePattiTable> store = new HashMap<>();
        when(tableRepo.save(any())).thenAnswer(inv -> {
            ThreePattiTable tbl = inv.getArgument(0);
            if (tbl.getId() == null) tbl.setId("tbl-bot-1");
            store.put(tbl.getId(), tbl);
            return tbl;
        });
        when(tableRepo.findById("tbl-bot-1")).thenAnswer(inv -> Optional.ofNullable(store.get("tbl-bot-1")));

        ThreePattiTable tbl = service.practiceWithBots("u1", 3, "MEDIUM");
        assertEquals(4, tbl.getSeats().size()); // 1 Human + 3 Bots
        assertEquals("PLAYING", tbl.getStatus());

        // Verify bot balances were NOT debited through WalletService
        verify(walletService, times(1)).debitDiamonds(eq("u1"), eq(10L), any(), any(), any(), any());
        verify(walletService, never()).debitDiamonds(startsWith("bot-"), anyLong(), any(), any(), any(), any());

        // Duplicate / mismatched turn guard on executeBotTurn
        service.executeBotTurn("tbl-bot-1", "bot-1", 99, 0); // wrong round -> no-op
        assertEquals(1, tbl.getRoundNumber());
    }

    @Test
    void sideShowDecisionUsesOwnHandStrength() {
        Seat strongBot = new Seat();
        strongBot.setBotDifficulty("HARD");
        strongBot.setCards(List.of(new Card(Suit.SPADES, 12), new Card(Suit.HEARTS, 12), new Card(Suit.CLUBS, 12)));
        assertTrue(decisionEngine.decideSideShowResponse(strongBot));

        Seat weakBot = new Seat();
        weakBot.setBotDifficulty("HARD");
        weakBot.setCards(List.of(new Card(Suit.SPADES, 2), new Card(Suit.HEARTS, 4), new Card(Suit.CLUBS, 9)));
        assertFalse(decisionEngine.decideSideShowResponse(weakBot));
    }
}
