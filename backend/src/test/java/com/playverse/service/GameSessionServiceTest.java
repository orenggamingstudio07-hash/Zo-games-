package com.playverse.service;

import com.playverse.document.Game;
import com.playverse.document.GameSession;
import com.playverse.exception.ApiException;
import com.playverse.repository.GameMatchRepository;
import com.playverse.repository.GameRepository;
import com.playverse.repository.GameSessionRepository;
import com.playverse.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GameSessionServiceTest {

    @Mock GameSessionRepository sessionRepo;
    @Mock GameRepository gameRepo;
    @Mock GameMatchRepository matchRepo;
    @Mock UserRepository userRepo;
    @Mock WalletService walletService;

    private GameSessionService sessionService;

    @BeforeEach
    void setUp() {
        UnityGameConfigService configService = new UnityGameConfigService(gameRepo, "");
        GameValidationService validationService = new GameValidationService();
        GameResultService resultService = new GameResultService(sessionRepo, matchRepo, gameRepo, userRepo, walletService);
        sessionService = new GameSessionService(sessionRepo, gameRepo, userRepo, configService, validationService, resultService);
    }

    @Test
    void startAndFinishPracticeUnitySessionExcludesDiamondsAndRejectsDuplicateFinish() {
        Game monster = new Game();
        monster.setGameCode("MONSTER_SURVIVAL");
        monster.setName("Monster Survival");
        monster.setSlug("monster-survival");
        monster.setEnabled(true);
        monster.setEngineImplemented(true);
        monster.setPracticeModeOnly(true);
        monster.setVersion("1.0.0");

        when(gameRepo.findByGameCode("MONSTER_SURVIVAL")).thenReturn(Optional.of(monster));
        when(sessionRepo.findByStatusInAndLastHeartbeatAtBefore(any(), any())).thenReturn(List.of());
        when(sessionRepo.save(any(GameSession.class))).thenAnswer(inv -> inv.getArgument(0));
        when(gameRepo.save(any(Game.class))).thenAnswer(inv -> inv.getArgument(0));
        when(matchRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(userRepo.findById("user-1")).thenReturn(Optional.empty());

        GameSession created = sessionService.startSession("user-1", "MONSTER_SURVIVAL");
        assertNotNull(created.getSessionId());
        assertEquals("CREATED", created.getStatus());

        when(sessionRepo.findBySessionId(created.getSessionId())).thenReturn(Optional.of(created));
        when(sessionRepo.findByIdempotencyKey("idem-1")).thenReturn(Optional.empty());
        when(sessionRepo.findTop50ByUserIdAndGameCodeOrderByCreatedAtDesc("user-1", "MONSTER_SURVIVAL"))
            .thenReturn(List.of(created));
        when(sessionRepo.findTop20ByGameCodeAndStatusAndValidationStatusOrderByValidatedScoreDesc(
            "MONSTER_SURVIVAL", "COMPLETED", "VERIFIED"
        )).thenReturn(List.of());

        Map<String, Object> result = sessionService.finishSession(
            "user-1", created.getSessionId(), 1250L, 3, 95L, "WIN", "idem-1"
        );

        assertEquals(1250L, result.get("score"));
        assertEquals(0L, result.get("rewardedDiamonds"));
        assertEquals("PRACTICE_UNVERIFIED", result.get("validationStatus"));
        verifyNoInteractions(walletService);

        assertThrows(ApiException.class, () ->
            sessionService.finishSession("user-1", created.getSessionId(), 1250L, 3, 95L, "WIN", "idem-2")
        );
    }

    @Test
    void rejectsExpiredSession() {
        GameSession expired = new GameSession();
        expired.setSessionId("PVS-EXPIRED");
        expired.setUserId("user-1");
        expired.setGameCode("MONSTER_SURVIVAL");
        expired.setStatus("PLAYING");
        expired.setExpiresAt(Instant.now().minusSeconds(60));

        when(sessionRepo.findBySessionId("PVS-EXPIRED")).thenReturn(Optional.of(expired));

        ApiException ex = assertThrows(ApiException.class, () ->
            sessionService.heartbeat("user-1", "PVS-EXPIRED", "PLAYING", 100L, 1)
        );
        assertEquals("SESSION_EXPIRED", ex.getCode());
    }
}
