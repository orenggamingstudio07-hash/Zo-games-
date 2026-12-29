package com.playverse.liquidsort.controller;

import com.playverse.dto.response.ApiResponse;
import com.playverse.liquidsort.service.LiquidSortService;
import com.playverse.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/liquid-sort")
public class LiquidSortController {

    private final LiquidSortService liquidSortService;

    public LiquidSortController(LiquidSortService liquidSortService) {
        this.liquidSortService = liquidSortService;
    }

    public record StartLevelReq(@Min(1) int levelNumber) {}
    public record PourReq(@Min(0) int fromBottle, @Min(0) int toBottle) {}

    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> levels(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.getLevelsOverview(principal.getId(), page, size)));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartLevelReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.startOrResumeGame(principal.getId(), req.levelNumber())));
    }

    @GetMapping("/{gameId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGame(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.getGame(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/pour")
    public ResponseEntity<ApiResponse<Map<String, Object>>> pour(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody PourReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            liquidSortService.pour(principal.getId(), gameId, req.fromBottle(), req.toBottle())
        ));
    }

    @PostMapping("/{gameId}/undo")
    public ResponseEntity<ApiResponse<Map<String, Object>>> undo(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.undo(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/restart")
    public ResponseEntity<ApiResponse<Map<String, Object>>> restart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.restart(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/hint")
    public ResponseEntity<ApiResponse<Map<String, Object>>> hint(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.hint(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/add-bottle")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addBottle(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.addBottle(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/shuffle")
    public ResponseEntity<ApiResponse<Map<String, Object>>> shuffle(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.shuffle(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/pause")
    public ResponseEntity<ApiResponse<Map<String, Object>>> pause(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.pause(principal.getId(), gameId)));
    }

    @PostMapping("/{gameId}/resume")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resume(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(liquidSortService.resume(principal.getId(), gameId)));
    }
}
