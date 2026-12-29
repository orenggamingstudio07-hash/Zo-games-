package com.playverse.spiralbounce.controller;

import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import com.playverse.spiralbounce.service.SpiralBounceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/spiral-bounce")
public class SpiralBounceController {

    private final SpiralBounceService spiralBounceService;

    public SpiralBounceController(SpiralBounceService spiralBounceService) {
        this.spiralBounceService = spiralBounceService;
    }

    public record StartReq(@Min(1) int levelNumber) {}
    public record ResultReq(@Min(0) long score, @Min(0) int floorsCompleted, @Min(0) int highestCombo) {}

    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> levels(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "100") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            spiralBounceService.getLevelsOverview(principal.getId(), page, size)
        ));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            spiralBounceService.startGame(principal.getId(), req.levelNumber())
        ));
    }

    @PostMapping("/{gameId}/complete")
    public ResponseEntity<ApiResponse<Map<String, Object>>> complete(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody ResultReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            spiralBounceService.completeLevel(principal.getId(), gameId, req.score(), req.floorsCompleted(), req.highestCombo())
        ));
    }

    @PostMapping("/{gameId}/game-over")
    public ResponseEntity<ApiResponse<Map<String, Object>>> gameOver(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody ResultReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            spiralBounceService.recordGameOver(principal.getId(), gameId, req.score(), req.floorsCompleted(), req.highestCombo())
        ));
    }
}
