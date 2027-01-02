package com.playverse.poker;

import com.playverse.poker.document.PokerTable;
import com.playverse.poker.document.PokerTable.PotSlice;
import com.playverse.poker.document.PokerTable.Seat;
import com.playverse.poker.document.PokerTable.WinnerInfo;
import com.playverse.poker.service.PokerBettingService;
import com.playverse.poker.service.PokerGameEngine;
import com.playverse.poker.service.PokerHandEvaluator;
import com.playverse.poker.service.PokerHandEvaluator.EvaluatedHand;
import com.playverse.poker.service.PokerPotService;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class PokerEngineAndPotTest {

    private final PokerHandEvaluator evaluator = new PokerHandEvaluator();
    private final PokerPotService potService = new PokerPotService(evaluator);
    private final PokerBettingService bettingService = new PokerBettingService();
    private final PokerGameEngine engine = new PokerGameEngine();

    @Test
    void evaluatesAllTenRankingsAndTieBreakers() {
        EvaluatedHand royal = evaluator.evaluateBestHand(List.of("AS", "KS", "QS", "JS", "10S", "2C", "3D"));
        EvaluatedHand sf = evaluator.evaluateBestHand(List.of("9H", "8H", "7H", "6H", "5H", "AS", "KD"));
        EvaluatedHand quads = evaluator.evaluateBestHand(List.of("AH", "AD", "AC", "AS", "KH", "2C", "3D"));
        EvaluatedHand fh = evaluator.evaluateBestHand(List.of("KH", "KD", "KC", "8S", "8H", "2C", "3D"));
        EvaluatedHand flush = evaluator.evaluateBestHand(List.of("AH", "JH", "9H", "6H", "2H", "KC", "QD"));
        EvaluatedHand straight = evaluator.evaluateBestHand(List.of("9S", "8D", "7C", "6H", "5S", "AC", "2D"));
        EvaluatedHand trips = evaluator.evaluateBestHand(List.of("QC", "QH", "QD", "AS", "9C", "4D", "2S"));
        EvaluatedHand twoPair = evaluator.evaluateBestHand(List.of("KC", "KH", "8D", "8S", "AC", "4D", "2S"));
        EvaluatedHand onePair = evaluator.evaluateBestHand(List.of("JC", "JH", "AD", "9S", "4C", "3D", "2S"));
        EvaluatedHand highCard = evaluator.evaluateBestHand(List.of("AS", "KD", "9C", "6H", "3S", "2C", "4D"));

        assertEquals(10, royal.category());
        assertEquals(9, sf.category());
        assertEquals(8, quads.category());
        assertEquals(7, fh.category());
        assertEquals(6, flush.category());
        assertEquals(5, straight.category());
        assertEquals(4, trips.category());
        assertEquals(3, twoPair.category());
        assertEquals(2, onePair.category());
        assertEquals(1, highCard.category());

        assertTrue(royal.compareTo(sf) > 0);
        assertTrue(sf.compareTo(quads) > 0);
        assertTrue(quads.compareTo(fh) > 0);
        assertTrue(fh.compareTo(flush) > 0);
        assertTrue(flush.compareTo(straight) > 0);
        assertTrue(straight.compareTo(trips) > 0);
        assertTrue(trips.compareTo(twoPair) > 0);
        assertTrue(twoPair.compareTo(onePair) > 0);
        assertTrue(onePair.compareTo(highCard) > 0);
    }

    @Test
    void handlesWheelStraightAndRejectsWraparound() {
        EvaluatedHand wheel = evaluator.evaluateFiveCards(List.of("AS", "2D", "3C", "4H", "5S"));
        assertEquals(5, wheel.category());
        assertEquals(List.of(5), wheel.tiebreakers());

        EvaluatedHand wraparound = evaluator.evaluateFiveCards(List.of("QS", "KD", "AC", "2H", "3S"));
        assertEquals(1, wraparound.category()); // High card, NOT straight
    }

    @Test
    void suitsDoNotBreakTies() {
        List<String> a = List.of("AS", "KD", "9C", "6H", "3S", "2C", "4D");
        List<String> b = List.of("AH", "KC", "9D", "6S", "3H", "2D", "4C");
        assertEquals(0, evaluator.compareHands(a, b));
    }

    @Test
    void calculatesMainAndSidePotsAndReturnsUncalledExcess() {
        PokerTable t = new PokerTable();
        t.setDealerIndex(0);
        t.setCommunityCards(List.of("2C", "7D", "9H", "JS", "4C"));

        Seat a = seat(0, "uA", 100L, List.of("AS", "AD"), false); // Trips/Pair A -> 100
        Seat b = seat(1, "uB", 200L, List.of("KS", "KD"), false); // Pair K -> 200
        Seat c = seat(2, "uC", 350L, List.of("QS", "QD"), false); // Pair Q -> 350 (150 uncalled!)
        t.setSeats(List.of(a, b, c));
        t.setPot(650L);

        long returned = potService.returnUncalledExcess(t);
        assertEquals(150L, returned);
        assertEquals(500L, t.getPot());
        assertEquals(150L, c.getStack());

        List<PotSlice> pots = potService.calculatePots(t.getSeats());
        assertEquals(2, pots.size());
        assertEquals(300L, pots.get(0).getAmount()); // 100 * 3
        assertEquals(200L, pots.get(1).getAmount()); // 100 * 2

        Map<String, WinnerInfo> winners = potService.settlePots(t, pots, true);
        assertEquals(300L, winners.get("uA").getAmountWon());
        assertEquals(200L, winners.get("uB").getAmountWon());
        assertNull(winners.get("uC"));
    }

    @Test
    void shortAllInDoesNotReopenBettingForActedPlayers() {
        PokerTable t = new PokerTable();
        t.setBigBlind(20L);
        t.setCurrentBet(100L);
        t.setLastFullRaise(80L);
        t.setMinRaise(80L);

        Seat p1 = seat(0, "u1", 100L, List.of("AS", "KS"), false);
        p1.setStreetBet(100L);
        p1.setActedThisStreet(true);

        Seat p2 = seat(1, "u2", 100L, List.of("QH", "QD"), false);
        p2.setStreetBet(100L);
        p2.setStack(30L); // Short all-in raise of +30 (< 80 lastFullRaise)

        t.setSeats(List.of(p1, p2));
        bettingService.applyAction(t, p2, "ALL_IN", null);

        assertEquals(130L, t.getCurrentBet());
        assertTrue(p1.isActedThisStreet()); // Not reopened because 30 < 80
    }

    @Test
    void sanitizeHidesDeckAndOtherHoleCardsBeforeShowdown() {
        PokerTable t = new PokerTable();
        t.setStatus("PLAYING");
        t.setDeck(List.of("2S", "3S"));
        t.setSeats(List.of(
            seat(0, "u1", 0L, List.of("AS", "KS"), false),
            seat(1, "u2", 0L, List.of("QH", "QD"), false)
        ));

        PokerTable viewU1 = engine.sanitizeForViewer(t, "u1");
        assertTrue(viewU1.getDeck().isEmpty());
        assertEquals(List.of("AS", "KS"), viewU1.getSeats().get(0).getHoleCards());
        assertTrue(viewU1.getSeats().get(1).getHoleCards().isEmpty());
    }

    private Seat seat(int idx, String uid, long contrib, List<String> hole, boolean folded) {
        Seat s = new Seat();
        s.setSeatIndex(idx);
        s.setUserId(uid);
        s.setUsername(uid);
        s.setTotalContribution(contrib);
        s.setHoleCards(hole);
        s.setFolded(folded);
        return s;
    }
}
