package com.playverse.poker.controller;

import com.playverse.dto.response.ApiResponse;
import com.playverse.poker.document.PokerBotConfig;
import com.playverse.poker.document.PokerHandHistory;
import com.playverse.poker.document.PokerTable;
import com.playverse.poker.service.PokerBotService;
import com.playverse.poker.service.PokerService;
import com.playverse.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/poker")
public class PokerController {

    private final PokerService pokerService;
    private final PokerBotService botService;

    public PokerController(PokerService pokerService, PokerBotService botService) {
        this.pokerService = pokerService;
        this.botService = botService;
    }

    public record CreateTableReq(
        String name,
        boolean isPrivate,
        long smallBlind,
        long bigBlind,
        long minBuyIn,
        long maxBuyIn,
        long buyIn,
        Integer maxPlayers,
        String matchmakingMode,
        Boolean botsEnabled,
        Integer targetBotCount,
        String botDifficulty
    ) {}

    public record JoinReq(Long buyIn) {}
    public record QuickPlayReq(Long buyIn) {}
    public record PracticeReq(Integer botCount, String difficulty, Long buyIn) {}
    public record RebuyReq(long amount) {}
    public record ActionReq(String action, Long amount) {}
    public record AdminTableConfigReq(long smallBlind, long bigBlind, long minBuyIn, long maxBuyIn) {}

    @GetMapping("/tables")
    public ResponseEntity<ApiResponse<List<PokerTable>>> listTables() {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.listPublicTables()));
    }

    @PostMapping("/tables")
    public ResponseEntity<ApiResponse<PokerTable>> createTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestBody CreateTableReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.createTable(
            principal.getId(),
            req.name(),
            req.isPrivate(),
            req.smallBlind() > 0 ? req.smallBlind() : 10L,
            req.bigBlind() > 0 ? req.bigBlind() : 20L,
            req.minBuyIn() > 0 ? req.minBuyIn() : 200L,
            req.maxBuyIn() > 0 ? req.maxBuyIn() : 2000L,
            req.buyIn() > 0 ? req.buyIn() : 400L,
            req.maxPlayers() != null ? req.maxPlayers() : 9,
            req.matchmakingMode(),
            req.botsEnabled() != null ? req.botsEnabled() : !req.isPrivate(),
            req.targetBotCount() != null ? req.targetBotCount() : 0,
            req.botDifficulty()
        )));
    }

    @PostMapping("/quick-play")
    public ResponseEntity<ApiResponse<PokerTable>> quickPlay(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestBody(required = false) QuickPlayReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            pokerService.quickPlay(principal.getId(), req != null ? req.buyIn() : null)
        ));
    }

    @PostMapping("/practice")
    public ResponseEntity<ApiResponse<PokerTable>> practice(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestBody(required = false) PracticeReq req
    ) {
        int bots = req != null && req.botCount() != null ? req.botCount() : 5;
        String diff = req != null && req.difficulty() != null ? req.difficulty() : "MEDIUM";
        Long buyIn = req != null ? req.buyIn() : null;
        return ResponseEntity.ok(ApiResponse.ok(
            pokerService.practiceWithBots(principal.getId(), bots, diff, buyIn)
        ));
    }

    @GetMapping("/tables/{tableId}")
    public ResponseEntity<ApiResponse<PokerTable>> getTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getTable(tableId, principal.getId())));
    }

    @PostMapping("/tables/{tableIdOrCode}/join")
    public ResponseEntity<ApiResponse<PokerTable>> joinTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableIdOrCode,
        @RequestBody(required = false) JoinReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            pokerService.joinTable(principal.getId(), tableIdOrCode, req != null ? req.buyIn() : null)
        ));
    }

    @PostMapping("/tables/{tableId}/leave")
    public ResponseEntity<ApiResponse<PokerTable>> leaveTable(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.leaveTable(principal.getId(), tableId)));
    }

    @PostMapping("/tables/{tableId}/rebuy")
    public ResponseEntity<ApiResponse<PokerTable>> rebuy(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId,
        @RequestBody RebuyReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.rebuy(principal.getId(), tableId, req.amount())));
    }

    @PostMapping("/tables/{tableId}/matchmake-start")
    public ResponseEntity<ApiResponse<PokerTable>> matchmakeStart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String tableId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.matchmakeStart(principal.getId(), tableId)));
    }

    @GetMapping("/game/{gameId}")
    public ResponseEntity<ApiResponse<PokerTable>> getGame(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getTable(gameId, principal.getId())));
    }

    @PostMapping("/game/{gameId}/start")
    public ResponseEntity<ApiResponse<PokerTable>> startGame(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.startHand(principal.getId(), gameId)));
    }

    @PostMapping("/game/{gameId}/ready")
    public ResponseEntity<ApiResponse<PokerTable>> readyNextHand(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.startHand(principal.getId(), gameId)));
    }

    @PostMapping("/game/{gameId}/action")
    public ResponseEntity<ApiResponse<PokerTable>> action(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @RequestBody ActionReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.playerAction(principal.getId(), gameId, req.action(), req.amount())));
    }

    @GetMapping("/game/{gameId}/history")
    public ResponseEntity<ApiResponse<List<PokerHandHistory>>> gameHistory(@PathVariable String gameId) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getHistory(gameId)));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<PokerHandHistory>>> allHistory() {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getHistory(null)));
    }

    @GetMapping("/player/{playerId}/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> playerStats(@PathVariable String playerId) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getPlayerStatistics(playerId)));
    }

    @GetMapping("/player/{playerId}/history")
    public ResponseEntity<ApiResponse<List<PokerHandHistory>>> playerHistory(@PathVariable String playerId) {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.getPlayerHistory(playerId)));
    }

    @GetMapping("/admin/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminStats() {
        return ResponseEntity.ok(ApiResponse.ok(pokerService.adminStats()));
    }

    @GetMapping("/admin/config")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PokerBotConfig>> getAdminConfig() {
        return ResponseEntity.ok(ApiResponse.ok(botService.getOrCreateConfig()));
    }

    @PutMapping("/admin/config")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PokerBotConfig>> updateAdminConfig(@RequestBody PokerBotConfig patch) {
        return ResponseEntity.ok(ApiResponse.ok(botService.updateConfig(patch)));
    }

    @PutMapping("/admin/tables/{tableId}/config")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PokerTable>> updateTableConfig(
        @PathVariable String tableId,
        @RequestBody AdminTableConfigReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            pokerService.adminUpdateTableConfig(tableId, req.smallBlind(), req.bigBlind(), req.minBuyIn(), req.maxBuyIn())
        ));
    }
}
