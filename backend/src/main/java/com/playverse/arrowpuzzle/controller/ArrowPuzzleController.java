package com.playverse.arrowpuzzle.controller;

import com.playverse.arrowpuzzle.service.ArrowPuzzleService;
import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/arrow-puzzle")
public class ArrowPuzzleController {

    private final ArrowPuzzleService arrowPuzzleService;

    public ArrowPuzzleController(ArrowPuzzleService arrowPuzzleService) {
        this.arrowPuzzleService = arrowPuzzleService;
    }

    public record StartLevelReq(@Min(1) int levelNumber) {}
    public record MoveReq(@NotBlank String arrowId) {}

    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> levels(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "55") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.getLevelsOverview(principal.getId(), page, size)
        ));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartLevelReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.startGame(principal.getId(), req.levelNumber())
        ));
    }

    @GetMapping("/{gameId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGame(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.getGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/move")
    public ResponseEntity<ApiResponse<Map<String, Object>>> move(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody MoveReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.submitMove(principal.getId(), gameId, req.arrowId())
        ));
    }

    @PostMapping("/{gameId}/restart")
    public ResponseEntity<ApiResponse<Map<String, Object>>> restart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.restartGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/pause")
    public ResponseEntity<ApiResponse<Map<String, Object>>> pause(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.pauseGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/resume")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resume(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.resumeGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/hint")
    public ResponseEntity<ApiResponse<Map<String, Object>>> hint(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            arrowPuzzleService.hint(principal.getId(), gameId)
        ));
    }
}
