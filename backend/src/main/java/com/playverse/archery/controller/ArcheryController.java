package com.playverse.archery.controller;

import com.playverse.archery.document.ArcheryLevel;
import com.playverse.archery.service.ArcheryService;
import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/archery")
public class ArcheryController {

    private final ArcheryService archeryService;

    public ArcheryController(ArcheryService archeryService) {
        this.archeryService = archeryService;
    }

    public record StartReq(@Min(1) int levelNumber) {}
    public record CompleteReq(@Min(0) long score, @Min(1) int arrowsUsed, @Min(0) int hits, @Min(0) int bullseyes) {}
    public record FailReq(@Min(0) long score, @Min(0) int arrowsUsed, @Min(0) int hits, @Min(0) int bullseyes) {}
    public record AdminLevelUpdateReq(Integer arrowCount, Long rewardCoins, Double windMin, Double windMax, Boolean active) {}

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> overview(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(archeryService.getOverview(principal.getId())));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(archeryService.startLevel(principal.getId(), req.levelNumber())));
    }

    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<ApiResponse<Map<String, Object>>> complete(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId,
        @Valid @RequestBody CompleteReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            archeryService.completeLevel(principal.getId(), sessionId, req.score(), req.arrowsUsed(), req.hits(), req.bullseyes())
        ));
    }

    @PostMapping("/{sessionId}/fail")
    public ResponseEntity<ApiResponse<Map<String, Object>>> fail(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String sessionId,
        @Valid @RequestBody FailReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            archeryService.failLevel(principal.getId(), sessionId, req.score(), req.arrowsUsed(), req.hits(), req.bullseyes())
        ));
    }

    @GetMapping("/admin/levels")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ArcheryLevel>>> adminLevels() {
        return ResponseEntity.ok(ApiResponse.ok(archeryService.adminGetLevels()));
    }

    @PutMapping("/admin/levels/{levelNumber}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ArcheryLevel>> adminUpdateLevel(
        @PathVariable int levelNumber,
        @RequestBody AdminLevelUpdateReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            archeryService.adminUpdateLevel(levelNumber, req.arrowCount(), req.rewardCoins(), req.windMin(), req.windMax(), req.active())
        ));
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminStats() {
        return ResponseEntity.ok(ApiResponse.ok(archeryService.adminStats()));
    }
}
