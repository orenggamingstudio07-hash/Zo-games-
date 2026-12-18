package com.playverse.controller;

import com.playverse.document.GameSession;
import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import com.playverse.service.GameSessionService;
import com.playverse.service.UnityGameConfigService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class GameSessionController {

    private final GameSessionService sessionService;
    private final UnityGameConfigService unityConfigService;

    public GameSessionController(GameSessionService sessionService, UnityGameConfigService unityConfigService) {
        this.sessionService = sessionService;
        this.unityConfigService = unityConfigService;
    }

    public record StartSessionReq(String gameCode) {}
    public record HeartbeatReq(String status, Long score, Integer level) {}
    public record FinishSessionReq(
        long score,
        int level,
        long durationSeconds,
        String result,
        String idempotencyKey
    ) {}
    public record ExitSessionReq(Long score, Integer level) {}

    @GetMapping({"/unity/games/{gameCode}/config", "/games/{gameCode}/config"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUnityConfig(@PathVariable String gameCode) {
        return ResponseEntity.ok(ApiResponse.ok(unityConfigService.getUnityConfig(gameCode)));
    }

    @PostMapping("/game-sessions/start")
    public ResponseEntity<ApiResponse<GameSession>> startSession(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestBody StartSessionReq req
    ) {
        GameSession session = sessionService.startSession(principal.getId(), req.gameCode());
        return ResponseEntity.ok(ApiResponse.ok(session));
    }

    @PostMapping("/game-sessions/{sessionId}/heartbeat")
    public ResponseEntity<ApiResponse<GameSession>> heartbeat(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId,
        @RequestBody(required = false) HeartbeatReq req
    ) {
        HeartbeatReq body = req != null ? req : new HeartbeatReq("PLAYING", null, null);
        GameSession session = sessionService.heartbeat(principal.getId(), sessionId, body.status(), body.score(), body.level());
        return ResponseEntity.ok(ApiResponse.ok(session));
    }

    @PostMapping("/game-sessions/{sessionId}/finish")
    public ResponseEntity<ApiResponse<Map<String, Object>>> finishSession(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId,
        @RequestBody FinishSessionReq req,
        @RequestHeader(value = "X-Idempotency-Key", required = false) String headerIdemKey
    ) {
        String idemKey = (headerIdemKey != null && !headerIdemKey.isBlank()) ? headerIdemKey : req.idempotencyKey();
        Map<String, Object> result = sessionService.finishSession(
            principal.getId(),
            sessionId,
            req.score(),
            req.level(),
            req.durationSeconds(),
            req.result(),
            idemKey
        );
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping("/game-sessions/{sessionId}/exit")
    public ResponseEntity<ApiResponse<GameSession>> exitSession(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId,
        @RequestBody(required = false) ExitSessionReq req
    ) {
        ExitSessionReq body = req != null ? req : new ExitSessionReq(null, null);
        return ResponseEntity.ok(ApiResponse.ok(sessionService.exitSession(principal.getId(), sessionId, body.score(), body.level())));
    }

    @GetMapping("/game-sessions/history")
    public ResponseEntity<ApiResponse<List<GameSession>>> history(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String gameCode
    ) {
        return ResponseEntity.ok(ApiResponse.ok(sessionService.getHistory(principal.getId(), gameCode)));
    }

    @GetMapping("/game-sessions/{sessionId}")
    public ResponseEntity<ApiResponse<GameSession>> getSession(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(sessionService.getSession(principal.getId(), sessionId)));
    }
}
