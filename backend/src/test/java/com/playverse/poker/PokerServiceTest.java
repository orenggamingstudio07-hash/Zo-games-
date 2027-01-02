package com.playverse.poker;

import com.playverse.document.User;
import com.playverse.document.Wallet;
import com.playverse.poker.document.PokerBotConfig;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.repository.PokerBotConfigRepository;
import com.playverse.poker.repository.PokerHandHistoryRepository;
import com.playverse.poker.repository.PokerTableRepository;
import com.playverse.poker.service.*;
import com.playverse.repository.UserRepository;
import com.playverse.service.WalletService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PokerServiceTest {

    private PokerTableRepository tableRepo;
    private PokerHandHistoryRepository historyRepo;
    private PokerBotConfigRepository configRepo;
    private UserRepository userRepo;
    private WalletService walletService;
    private PokerService pokerService;

    @BeforeEach
    void setup() {
        tableRepo = mock(PokerTableRepository.class);
        historyRepo = mock(PokerHandHistoryRepository.class);
        configRepo = mock(PokerBotConfigRepository.class);
        userRepo = mock(UserRepository.class);
        walletService = mock(WalletService.class);
        SimpMessagingTemplate messaging = mock(SimpMessagingTemplate.class);

        when(configRepo.findById("default")).thenReturn(Optional.of(new PokerBotConfig()));
        when(tableRepo.save(any())).thenAnswer(inv -> {
            PokerTable t = inv.getArgument(0);
            if (t.getId() == null) t.setId("pk-table-1");
            return t;
        });

        PokerHandEvaluator evaluator = new PokerHandEvaluator();
        PokerGameEngine engine = new PokerGameEngine();
        PokerBettingService betting = new PokerBettingService();
        PokerPotService pot = new PokerPotService(evaluator);
        PokerBotService botService = new PokerBotService(configRepo);
        PokerBotStrategy strategy = new PokerBotStrategy(evaluator);

        pokerService = new PokerService(
            tableRepo, historyRepo, userRepo, walletService, engine, betting, pot, messaging, botService, strategy, null
        );
    }

    @Test
    void practiceModeSeatsHumanAndBotsAndStartsHand() {
        User u = new User();
        u.setId("u1");
        u.setUsername("Hero");
        Wallet w = new Wallet();
        w.setUserId("u1");
        w.setDiamondBalance(2000L);

        when(userRepo.findById("u1")).thenReturn(Optional.of(u));
        when(walletService.getOrCreateWallet("u1")).thenReturn(w);
        when(tableRepo.findById("pk-table-1")).thenAnswer(inv -> {
            PokerTable t = new PokerTable();
            t.setId("pk-table-1");
            t.setName("Practice Hold'em");
            t.setSmallBlind(10L);
            t.setBigBlind(20L);
            t.setMinBuyIn(200L);
            t.setMaxBuyIn(2000L);
            t.setMaxPlayers(9);
            PokerTable.Seat h = new PokerTable.Seat();
            h.setSeatIndex(0);
            h.setUserId("u1");
            h.setUsername("Hero");
            h.setPlayerType("HUMAN");
            h.setStack(500L);
            t.getSeats().add(h);
            new PokerBotService(configRepo).fillBotsForTable(t, 3);
            return Optional.of(t);
        });

        PokerTable res = pokerService.practiceWithBots("u1", 3, "MEDIUM", 500L);
        assertEquals("PLAYING", res.getStatus());
        assertEquals(4, res.getSeats().size());
        assertEquals(2, res.getSeats().get(0).getHoleCards().size());
        assertTrue(res.getSeats().get(1).getHoleCards().isEmpty()); // Bots' cards hidden
        assertEquals(30L, res.getPot()); // SB 10 + BB 20
        verify(walletService, times(1)).debitDiamonds(eq("u1"), eq(500L), any(), any(), any(), any());
    }
}
