package com.playverse.security;

import com.playverse.admin.AdminController;
import com.playverse.config.SecurityConfig;
import com.playverse.controller.GameSessionController;
import com.playverse.document.GameSession;
import com.playverse.document.User;
import com.playverse.enums.Role;
import com.playverse.repository.UserRepository;
import com.playverse.service.GameSessionService;
import com.playverse.service.UnityGameConfigService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {GameSessionController.class, AdminController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@ActiveProfiles("test")
class SecurityConfigTest {

    @Autowired MockMvc mockMvc;

    @MockitoBean GameSessionService sessionService;
    @MockitoBean UnityGameConfigService unityConfigService;
    @MockitoBean JwtService jwtService;
    @MockitoBean UserRepository userRepo;

    // Dependencies of AdminController
    @MockitoBean com.playverse.repository.GameRepository gameRepo;
    @MockitoBean com.playverse.repository.BannerRepository bannerRepo;
    @MockitoBean com.playverse.repository.TournamentRepository tournamentRepo;
    @MockitoBean com.playverse.repository.GameMatchRepository matchRepo;
    @MockitoBean com.playverse.service.WalletService walletService;
    @MockitoBean com.playverse.repository.AdminAuditLogRepository auditRepo;
    @MockitoBean com.playverse.repository.PlatformSettingRepository settingRepo;
    @MockitoBean com.playverse.service.AuthService authService;
    @MockitoBean com.playverse.service.UnityUploadService unityUploadService;
    @MockitoBean com.playverse.repository.DiamondBundleRepository diamondBundleRepo;

    @Test
    void unauthenticatedStartSessionReturns401Json() throws Exception {
        mockMvc.perform(post("/api/v1/game-sessions/start")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"gameCode\":\"MONSTER_SURVIVAL\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.data.code").value("UNAUTHORIZED"));
    }

    @Test
    void authenticatedRegularPlayerCanStartSession() throws Exception {
        User user = new User();
        user.setId("u1");
        user.setPlayerId("PV100001");
        user.setUsername("player1");
        user.setRole(Role.USER);
        user.setStatus("ACTIVE");
        UserPrincipal principal = new UserPrincipal(user);

        GameSession session = new GameSession();
        session.setSessionId("PVS-TEST123");
        session.setGameCode("MONSTER_SURVIVAL");
        session.setStatus("CREATED");

        when(sessionService.startSession("u1", "MONSTER_SURVIVAL")).thenReturn(session);

        mockMvc.perform(post("/api/v1/game-sessions/start")
                .with(SecurityMockMvcRequestPostProcessors.user(principal))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"gameCode\":\"MONSTER_SURVIVAL\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.sessionId").value("PVS-TEST123"));
    }

    @Test
    void regularPlayerAccessingAdminRouteReturns403Json() throws Exception {
        User user = new User();
        user.setId("u1");
        user.setPlayerId("PV100001");
        user.setUsername("player1");
        user.setRole(Role.USER);
        user.setStatus("ACTIVE");
        UserPrincipal principal = new UserPrincipal(user);

        mockMvc.perform(get("/api/v1/admin/games")
                .with(SecurityMockMvcRequestPostProcessors.user(principal)))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.success").value(false))
            .andExpect(jsonPath("$.data.code").value("FORBIDDEN"));
    }

    @Test
    void publicUnityConfigIsAccessible() throws Exception {
        when(unityConfigService.getUnityConfig(anyString())).thenReturn(Map.of("gameCode", "MONSTER_SURVIVAL"));
        mockMvc.perform(get("/api/v1/unity/games/MONSTER_SURVIVAL/config"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.gameCode").value("MONSTER_SURVIVAL"));
    }
}
