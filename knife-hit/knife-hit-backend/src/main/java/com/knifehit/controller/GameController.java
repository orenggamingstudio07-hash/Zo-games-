package com.knifehit.controller;

import com.knifehit.entity.GameSession;
import com.knifehit.service.GameService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    public record StartRequest(@Min(1) int levelNumber) {}
    public record ThrowRequest(boolean hitApple) {}
    public record ResultRequest(@Min(0) long score, @Min(0) int applesCollected) {}

    @PostMapping("/start")
    public Map<String, Object> start(Authentication auth, @Valid @RequestBody StartRequest req) {
        return gameService.startGame(auth.getName(), req.levelNumber());
    }

    @GetMapping("/{gameId}")
    public GameSession get(Authentication auth, @PathVariable String gameId) {
        return gameService.getSession(auth.getName(), gameId);
    }

    @PostMapping("/{gameId}/throw")
    public GameSession recordThrow(Authentication auth, @PathVariable String gameId, @RequestBody ThrowRequest req) {
        return gameService.recordThrow(auth.getName(), gameId, req.hitApple());
    }

    @PostMapping("/{gameId}/complete")
    public Map<String, Object> complete(Authentication auth, @PathVariable String gameId, @Valid @RequestBody ResultRequest req) {
        return gameService.completeLevel(auth.getName(), gameId, req.score(), req.applesCollected());
    }

    @PostMapping("/{gameId}/fail")
    public Map<String, Object> fail(Authentication auth, @PathVariable String gameId, @Valid @RequestBody ResultRequest req) {
        return gameService.failLevel(auth.getName(), gameId, req.score(), req.applesCollected());
    }

    @PostMapping("/{gameId}/restart")
    public Map<String, Object> restart(Authentication auth, @PathVariable String gameId) {
        return gameService.restartGame(auth.getName(), gameId);
    }
}
