package com.knifehit;

import com.knifehit.entity.GameSession;
import com.knifehit.entity.Level;
import com.knifehit.entity.PlayerProgress;
import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.*;
import com.knifehit.service.GameService;
import com.knifehit.service.LivesService;
import com.knifehit.service.RewardService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GameServiceTest {

    @Mock private GameSessionRepository sessionRepository;
    @Mock private LevelRepository levelRepository;
    @Mock private WorldRepository worldRepository;
    @Mock private PlayerProgressRepository progressRepository;
    @Mock private GameHistoryRepository historyRepository;
    @Mock private UserRepository userRepository;
    @Mock private LivesService livesService;
    @Mock private RewardService rewardService;

    @InjectMocks private GameService gameService;

    @Test
    void outOfLivesPreventsStart() {
        User u = new User();
        u.setId("u1");
        u.setLives(0);
        when(userRepository.findById("u1")).thenReturn(Optional.of(u));

        assertThrows(ApiException.class, () -> gameService.startGame("u1", 1));
    }

    @Test
    void completeLevelUnlocksNextLevelAndAwardsCoins() {
        GameSession s = new GameSession();
        s.setId("s1");
        s.setUserId("u1");
        s.setLevelNumber(1);
        s.setWorldNumber(1);
        s.setStatus("IN_PROGRESS");

        Level lvl = new Level();
        lvl.setLevelNumber(1);
        lvl.setTotalKnives(6);
        lvl.setRewardCoins(30L);
        lvl.setApplePositions(List.of(0.5));

        PlayerProgress prog = new PlayerProgress();
        prog.setUserId("u1");
        prog.setHighestUnlockedLevel(1);

        User u = new User();
        u.setId("u1");
        u.setCoins(280L);
        u.setLives(3);

        when(sessionRepository.findById("s1")).thenReturn(Optional.of(s));
        when(levelRepository.findByLevelNumber(1)).thenReturn(Optional.of(lvl));
        when(progressRepository.findByUserId("u1")).thenReturn(Optional.of(prog));
        when(rewardService.addCoins(eq("u1"), eq(30L), eq("LEVEL_REWARD"), anyString(), anyString())).thenReturn(u);

        var res = gameService.completeLevel("u1", "s1", 400L, 1);
        assertEquals(2, res.get("nextLevel"));
        assertEquals(280L, res.get("coins"));
    }

    @Test
    void failLevelDeductsOneLife() {
        GameSession s = new GameSession();
        s.setId("s1");
        s.setUserId("u1");
        s.setLevelNumber(1);
        s.setStatus("IN_PROGRESS");

        Level lvl = new Level();
        lvl.setLevelNumber(1);
        lvl.setTotalKnives(6);

        when(sessionRepository.findById("s1")).thenReturn(Optional.of(s));
        when(levelRepository.findByLevelNumber(1)).thenReturn(Optional.of(lvl));
        when(livesService.deductLife("u1")).thenReturn(2);

        var res = gameService.failLevel("u1", "s1", 100L, 0);
        assertEquals(2, res.get("lives"));
    }
}
