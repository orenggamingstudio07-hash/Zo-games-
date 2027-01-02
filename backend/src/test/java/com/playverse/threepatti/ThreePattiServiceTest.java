package com.playverse.threepatti;

import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.enums.TransactionType;
import com.playverse.repository.UserRepository;
import com.playverse.service.WalletService;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.document.ThreePattiTable.PotSlice;
import com.playverse.threepatti.document.ThreePattiTable.Seat;
import com.playverse.threepatti.document.ThreePattiTable.WinnerInfo;
import com.playverse.threepatti.model.Card;
import com.playverse.threepatti.model.Card.Suit;
import com.playverse.threepatti.model.HandRank;
import com.playverse.threepatti.repository.ThreePattiHistoryRepository;
import com.playverse.threepatti.repository.ThreePattiTableRepository;
import com.playverse.threepatti.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ThreePattiServiceTest {

    private ThreePattiHandEvaluator evaluator;
    private ThreePattiPotService potService;
    private ThreePattiBettingService bettingService;
    private ThreePattiGameEngine engine;
    private ThreePattiTableRepository tableRepo;
    private ThreePattiHistoryRepository historyRepo;
    private UserRepository userRepo;
    private WalletService walletService;
    private ThreePattiService service;

    @BeforeEach
    void setUp() {
        evaluator = new ThreePattiHandEvaluator();
        potService = new ThreePattiPotService(evaluator);
        bettingService = new ThreePattiBettingService();
        engine = new ThreePattiGameEngine();
        tableRepo = Mockito.mock(ThreePattiTableRepository.class);
        historyRepo = Mockito.mock(ThreePattiHistoryRepository.class);
        userRepo = Mockito.mock(UserRepository.class);
        walletService = Mockito.mock(WalletService.class);
        service = new ThreePattiService(
            tableRepo, historyRepo, userRepo, walletService, engine, evaluator, bettingService, potService, null
        );
    }

    @Test
    void evaluatesAllSixHandRankingsAndAceSequences() {
        HandRank trail = evaluator.evaluate(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 14), new Card(Suit.CLUBS, 14)));
        HandRank pureAkq = evaluator.evaluate(List.of(new Card(Suit.SPADES, 14), new Card(Suit.SPADES, 13), new Card(Suit.SPADES, 12)));
        HandRank seqAkq = evaluator.evaluate(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 13), new Card(Suit.CLUBS, 12)));
        HandRank seqA23 = evaluator.evaluate(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 2), new Card(Suit.CLUBS, 3)));
        HandRank seqKqj = evaluator.evaluate(List.of(new Card(Suit.SPADES, 13), new Card(Suit.HEARTS, 12), new Card(Suit.CLUBS, 11)));
        HandRank color = evaluator.evaluate(List.of(new Card(Suit.DIAMONDS, 14), new Card(Suit.DIAMONDS, 9), new Card(Suit.DIAMONDS, 4)));
        HandRank pair = evaluator.evaluate(List.of(new Card(Suit.SPADES, 10), new Card(Suit.HEARTS, 10), new Card(Suit.CLUBS, 5)));
        HandRank high = evaluator.evaluate(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 10), new Card(Suit.CLUBS, 6)));

        assertEquals(6, trail.getCategory());
        assertEquals(5, pureAkq.getCategory());
        assertEquals(4, seqAkq.getCategory());
        assertEquals(3, color.getCategory());
        assertEquals(2, pair.getCategory());
        assertEquals(1, high.getCategory());

        assertTrue(trail.compareTo(pureAkq) > 0);
        assertTrue(pureAkq.compareTo(seqAkq) > 0);
        assertTrue(seqAkq.compareTo(seqA23) > 0);
        assertTrue(seqA23.compareTo(seqKqj) > 0);
        assertTrue(seqKqj.compareTo(color) > 0);
        assertTrue(color.compareTo(pair) > 0);
        assertTrue(pair.compareTo(high) > 0);
    }

    @Test
    void tieBreakingWorksCorrectly() {
        HandRank pairKingsHigh = evaluator.evaluate(List.of(new Card(Suit.SPADES, 10), new Card(Suit.HEARTS, 10), new Card(Suit.CLUBS, 13)));
        HandRank pairSevenHigh = evaluator.evaluate(List.of(new Card(Suit.DIAMONDS, 10), new Card(Suit.CLUBS, 10), new Card(Suit.SPADES, 7)));
        assertTrue(pairKingsHigh.compareTo(pairSevenHigh) > 0);
    }

    @Test
    void smartBalanceLimitsUseLowestEligiblePlayer() {
        var limits = bettingService.computeSmartLimits(List.of(8000L, 8000L, 8000L, 8000L, 500L), 10L);
        assertEquals(10L, limits.bootAmount());
        assertEquals(500L, limits.bettingLimit());
    }

    @Test
    void blindAndSeenBettingCalculation() {
        ThreePattiTable t = new ThreePattiTable();
        t.setCurrentStake(10L);
        t.setBettingLimit(500L);

        Seat blindSeat = new Seat();
        blindSeat.setSeen(false);
        blindSeat.setBalance(1000L);

        Seat seenSeat = new Seat();
        seenSeat.setSeen(true);
        seenSeat.setBalance(1000L);

        assertEquals(10L, bettingService.computeRequiredBet(t, blindSeat, false));
        assertEquals(20L, bettingService.computeRequiredBet(t, seenSeat, false));
        assertEquals(40L, bettingService.computeRequiredBet(t, seenSeat, true));
    }

    @Test
    void sidePotCalculationAndSettlement() {
        Seat s1 = new Seat(); // All-in 100, has Trail
        s1.setUserId("u1");
        s1.setUsername("P1");
        s1.setTotalBetInRound(100L);
        s1.setCards(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 14), new Card(Suit.CLUBS, 14)));

        Seat s2 = new Seat(); // Bet 300, has Pair
        s2.setUserId("u2");
        s2.setUsername("P2");
        s2.setTotalBetInRound(300L);
        s2.setCards(List.of(new Card(Suit.SPADES, 9), new Card(Suit.HEARTS, 9), new Card(Suit.CLUBS, 4)));

        Seat s3 = new Seat(); // Bet 300, packed
        s3.setUserId("u3");
        s3.setUsername("P3");
        s3.setTotalBetInRound(300L);
        s3.setPacked(true);
        s3.setCards(List.of(new Card(Suit.SPADES, 2), new Card(Suit.HEARTS, 5), new Card(Suit.CLUBS, 8)));

        List<PotSlice> pots = potService.calculatePots(List.of(s1, s2, s3));
        assertEquals(2, pots.size());
        assertEquals(300L, pots.get(0).getAmount()); // Main pot: 100*3
        assertEquals(400L, pots.get(1).getAmount()); // Side pot: 200*2 (u2 & u3)

        Map<String, WinnerInfo> winners = potService.settlePots(List.of(s1, s2, s3), pots);
        assertEquals(300L, winners.get("u1").getAmountWon());
        assertEquals(400L, winners.get("u2").getAmountWon());
    }

    @Test
    void sanitizeForViewerHidesDeckAndOpponentCards() {
        ThreePattiTable t = new ThreePattiTable();
        t.setId("t1");
        t.setStatus("PLAYING");
        t.setDeck(engine.createShuffledDeck());

        Seat s1 = new Seat();
        s1.setUserId("u1");
        s1.setSeen(true);
        s1.setCards(List.of(new Card(Suit.SPADES, 14), new Card(Suit.HEARTS, 13), new Card(Suit.CLUBS, 12)));

        Seat s2 = new Seat();
        s2.setUserId("u2");
        s2.setSeen(true);
        s2.setCards(List.of(new Card(Suit.DIAMONDS, 7), new Card(Suit.HEARTS, 7), new Card(Suit.CLUBS, 2)));

        t.setSeats(List.of(s1, s2));

        ThreePattiTable viewU1 = engine.sanitizeForViewer(t, "u1");
        assertTrue(viewU1.getDeck().isEmpty());
        assertEquals(3, viewU1.getSeats().get(0).getCards().size());
        assertTrue(viewU1.getSeats().get(1).getCards().isEmpty());
    }

    @Test
    void multiplayerPackSettlesAndPreventsDuplicateSettlement() {
        ThreePattiTable t = new ThreePattiTable();
        t.setId("tbl-1");
        t.setName("Test Table");
        t.setStatus("PLAYING");
        t.setRoundNumber(1);
        t.setCurrentTurnIndex(0);
        t.setPot(20L);

        Seat s1 = new Seat();
        s1.setSeatIndex(0);
        s1.setUserId("u1");
        s1.setUsername("Alice");
        s1.setTotalBetInRound(10L);
        s1.setCards(List.of(new Card(Suit.SPADES, 2), new Card(Suit.HEARTS, 5), new Card(Suit.CLUBS, 7)));

        Seat s2 = new Seat();
        s2.setSeatIndex(1);
        s2.setUserId("u2");
        s2.setUsername("Bob");
        s2.setTotalBetInRound(10L);
        s2.setCards(List.of(new Card(Suit.SPADES, 10), new Card(Suit.HEARTS, 10), new Card(Suit.CLUBS, 10)));

        t.setSeats(List.of(s1, s2));
        when(tableRepo.findById("tbl-1")).thenReturn(Optional.of(t));
        when(tableRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        Wallet bobWallet = new Wallet();
        bobWallet.setUserId("u2");
        bobWallet.setDiamondBalance(120L);
        when(walletService.creditDiamonds(eq("u2"), eq(20L), eq(TransactionType.GAME_REWARD), eq("tbl-1"), eq("tp_win_tbl-1_1_u2"), anyString()))
            .thenReturn(bobWallet);

        ThreePattiTable afterPack = service.pack("u1", "tbl-1");
        assertEquals("ROUND_OVER", afterPack.getStatus());
        assertEquals(1, afterPack.getLastWinners().size());
        assertEquals("u2", afterPack.getLastWinners().get(0).getUserId());
        assertEquals(20L, afterPack.getLastWinners().get(0).getAmountWon());
        verify(walletService, times(1)).creditDiamonds(eq("u2"), eq(20L), any(), any(), any(), any());
    }
}
