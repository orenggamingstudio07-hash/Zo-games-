package com.playverse.threepatti.controller;

import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import com.playverse.threepatti.document.ThreePattiBotConfig;
import com.playverse.threepatti.document.ThreePattiHistory;
import com.playverse.threepatti.document.ThreePattiTable;
import com.playverse.threepatti.service.ThreePattiBotService;
import com.playverse.threepatti.service.ThreePattiService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/three-patti")
public class ThreePattiController {

    private final ThreePattiService threePattiService;
    private final ThreePattiBotService botService;

    public ThreePattiController(ThreePattiService threePattiService, ThreePattiBotService botService) {
        this.threePattiService = threePattiService;
        this.botService = botService;
    }

    public record CreateTableReq(
        String name,
        boolean isPrivate,
        @Min(1) long bootAmount,
        @Min(1) long minBalance,
        String matchmakingMode,
        Boolean botsEnabled,
        Integer targetBotCount,
        String botDifficulty
    ) {}
    public record PracticeReq(int botCount, String difficulty) {}
    public record BetReq(boolean raise, boolean allIn) {}
    public record SideShowRespReq(boolean accept) {}
    public record AdminLimitsReq(Long bootAmount, Long bettingLimit) {}

    @GetMapping("/tables")
    public ResponseEntity<ApiResponse<List<ThreePattiTable>>> listTables() {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.listPublicTables()));
    }

    @PostMapping("/quick-play")
    public ResponseEntity<ApiResponse<ThreePattiTable>> quickPlay(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.quickPlay(principal.getId())));
    }

    @PostMapping("/practice")
    public ResponseEntity<ApiResponse<ThreePattiTable>> practice(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestBody(required = false) PracticeReq req
    ) {
        int bots = req != null ? req.botCount() : 3;
        String diff = req != null ? req.difficulty() : "MEDIUM";
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.practiceWithBots(principal.getId(), bots, diff)));
    }

    @PostMapping("/tables")
    public ResponseEntity<ApiResponse<ThreePattiTable>> createTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody CreateTableReq req
    ) {
        boolean botsOn = req.botsEnabled() != null ? req.botsEnabled() : !req.isPrivate();
        int botCount = req.targetBotCount() != null ? req.targetBotCount() : 0;
        return ResponseEntity.ok(ApiResponse.ok(
            threePattiService.createTable(
                principal.getId(),
                req.name(),
                req.isPrivate(),
                req.bootAmount(),
                req.minBalance(),
                req.matchmakingMode(),
                botsOn,
                botCount,
                req.botDifficulty()
            )
        ));
    }

    @GetMapping("/tables/{tableId}")
    public ResponseEntity<ApiResponse<ThreePattiTable>> getTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.getTable(tableId, principal.getId())));
    }

    @PostMapping("/tables/{tableIdOrCode}/join")
    public ResponseEntity<ApiResponse<ThreePattiTable>> join(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableIdOrCode
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.joinTable(principal.getId(), tableIdOrCode)));
    }

    @PostMapping("/tables/{tableId}/leave")
    public ResponseEntity<ApiResponse<ThreePattiTable>> leave(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.leaveTable(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/start")
    public ResponseEntity<ApiResponse<ThreePattiTable>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.startRound(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/matchmake-start")
    public ResponseEntity<ApiResponse<ThreePattiTable>> matchmakeStart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.matchmakeStart(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/see")
    public ResponseEntity<ApiResponse<ThreePattiTable>> seeCards(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.seeCards(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/bet")
    public ResponseEntity<ApiResponse<ThreePattiTable>> bet(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId,
        @RequestBody BetReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.bet(principal.getId(), tableId, req.raise(), req.allIn())));
    }

    @PostMapping("/tables/{tableId}/pack")
    public ResponseEntity<ApiResponse<ThreePattiTable>> pack(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.pack(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/side-show")
    public ResponseEntity<ApiResponse<ThreePattiTable>> sideShow(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.requestSideShow(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/side-show/respond")
    public ResponseEntity<ApiResponse<ThreePattiTable>> respondSideShow(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId,
        @RequestBody SideShowRespReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.respondSideShow(principal.getId(), tableId, req.accept())));
    }

    @PostMapping("/tables/{tableId}/show")
    public ResponseEntity<ApiResponse<ThreePattiTable>> show(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.show(principal.getId(), tableId)));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ThreePattiHistory>>> history() {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.getHistory()));
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminStats() {
        return ResponseEntity.ok(ApiResponse.ok(threePattiService.adminStats()));
    }

    @PutMapping("/admin/tables/{tableId}/limits")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ThreePattiTable>> adminUpdateLimits(
        @PathVariable String tableId,
        @RequestBody AdminLimitsReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            threePattiService.adminUpdateLimits(tableId, req.bootAmount(), req.bettingLimit())
        ));
    }

    @GetMapping("/admin/bot-config")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ThreePattiBotConfig>> getBotConfig() {
        return ResponseEntity.ok(ApiResponse.ok(botService.getOrCreateConfig()));
    }

    @PutMapping("/admin/bot-config")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ThreePattiBotConfig>> updateBotConfig(@RequestBody ThreePattiBotConfig patch) {
        return ResponseEntity.ok(ApiResponse.ok(botService.updateConfig(patch)));
    }
}
