package com.playverse.knifehit.controller;

import com.playverse.dto.response.ApiResponse;
import com.playverse.knifehit.service.KnifeHitService;
import com.playverse.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/knife-hit")
public class KnifeHitController {

    private final KnifeHitService knifeHitService;

    public KnifeHitController(KnifeHitService knifeHitService) {
        this.knifeHitService = knifeHitService;
    }

    public record StartReq(@Min(1) int levelNumber) {}
    public record ResultReq(@Min(0) long score, @Min(0) int applesCollected) {}

    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> levels(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "100") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.getLevelsOverview(principal.getId(), page, size)
        ));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.startGame(principal.getId(), req.levelNumber())
        ));
    }

    @PostMapping("/{gameId}/complete")
    public ResponseEntity<ApiResponse<Map<String, Object>>> complete(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody ResultReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.completeLevel(principal.getId(), gameId, req.score(), req.applesCollected())
        ));
    }

    @PostMapping("/{gameId}/fail")
    public ResponseEntity<ApiResponse<Map<String, Object>>> fail(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody ResultReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.failLevel(principal.getId(), gameId, req.score(), req.applesCollected())
        ));
    }

    @PostMapping("/{gameId}/restart")
    public ResponseEntity<ApiResponse<Map<String, Object>>> restart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.restartGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/lives/refill")
    public ResponseEntity<ApiResponse<Map<String, Object>>> refillLives(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            knifeHitService.refillLives(principal.getId())
        ));
    }
}
