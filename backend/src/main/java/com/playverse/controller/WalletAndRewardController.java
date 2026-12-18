package com.playverse.controller;

import com.playverse.document.*;
import com.playverse.dto.response.ApiResponse;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.*;
import com.playverse.security.UserPrincipal;
import com.playverse.service.RewardService;
import com.playverse.service.RoomAndMatchService;
import com.playverse.service.WalletService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class WalletAndRewardController {

    private final WalletService walletService;
    private final RewardService rewardService;
    private final RoomAndMatchService roomAndMatchService;
    private final TournamentRepository tournamentRepo;
    private final TournamentEntryRepository entryRepo;
    private final GameMatchRepository matchRepo;
    private final DiamondBundleRepository bundleRepo;

    public WalletAndRewardController(
        WalletService walletService,
        RewardService rewardService,
        RoomAndMatchService roomAndMatchService,
        TournamentRepository tournamentRepo,
        TournamentEntryRepository entryRepo,
        GameMatchRepository matchRepo,
        DiamondBundleRepository bundleRepo
    ) {
        this.walletService = walletService;
        this.rewardService = rewardService;
        this.roomAndMatchService = roomAndMatchService;
        this.tournamentRepo = tournamentRepo;
        this.entryRepo = entryRepo;
        this.matchRepo = matchRepo;
        this.bundleRepo = bundleRepo;
    }

    public record MatchCompleteReq(String gameCode, boolean won, long score, String idempotencyKey) {}
    public record CreateRoomReq(String gameCode, int maxPlayers, boolean isPrivate) {}
    public record JoinRoomReq(String roomCode) {}
    public record ClaimDailyReq(int dayNumber) {}
    public record PurchaseBundleReq(String bundleId, String idempotencyKey) {}

    @GetMapping("/wallet/bundles")
    public ResponseEntity<ApiResponse<List<DiamondBundle>>> bundles() {
        return ResponseEntity.ok(ApiResponse.ok(bundleRepo.findByActiveTrueOrderByDisplayOrderAsc()));
    }

    @PostMapping("/wallet/purchase")
    public ResponseEntity<ApiResponse<Wallet>> purchaseBundle(
        @AuthenticationPrincipal UserPrincipal p,
        @RequestBody PurchaseBundleReq req
    ) {
        DiamondBundle bundle = bundleRepo.findById(req.bundleId())
            .filter(DiamondBundle::isActive)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "BUNDLE_NOT_FOUND", "Diamond bundle not found or inactive."));
        String idemKey = (req.idempotencyKey() != null && !req.idempotencyKey().isBlank())
            ? req.idempotencyKey()
            : "BND-" + p.getId() + "-" + bundle.getId() + "-" + System.currentTimeMillis();
        Wallet w = walletService.creditDiamonds(
            p.getId(),
            bundle.getDiamonds(),
            TransactionType.BUNDLE_CREDIT,
            bundle.getId(),
            idemKey,
            "Purchased " + bundle.getDiamonds() + " Diamonds (₹" + bundle.getPriceInr() + ")"
        );
        return ResponseEntity.ok(ApiResponse.ok("Diamonds added", w));
    }

    @GetMapping("/wallet")
    public ResponseEntity<ApiResponse<Wallet>> wallet(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(walletService.getOrCreateWallet(p.getId())));
    }

    @GetMapping("/wallet/transactions")
    public ResponseEntity<ApiResponse<Page<WalletTransaction>>> txs(
        @AuthenticationPrincipal UserPrincipal p,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(walletService.getTransactions(p.getId(), page, size)));
    }

    @GetMapping("/rewards/daily")
    public ResponseEntity<ApiResponse<Map<String, Object>>> daily(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(rewardService.getDailyRewardsStatus(p.getId())));
    }

    @PostMapping("/rewards/daily/claim")
    public ResponseEntity<ApiResponse<Wallet>> claimDaily(
        @AuthenticationPrincipal UserPrincipal p,
        @RequestBody ClaimDailyReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Reward claimed", rewardService.claimDailyReward(p.getId(), req.dayNumber())));
    }

    @PostMapping("/matches/complete")
    public ResponseEntity<ApiResponse<GameMatch>> completeMatch(
        @AuthenticationPrincipal UserPrincipal p,
        @RequestBody MatchCompleteReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Match recorded",
            roomAndMatchService.recordMatchCompletion(p.getId(), req.gameCode(), req.won(), req.score(), req.idempotencyKey())));
    }

    @GetMapping("/matches/history")
    public ResponseEntity<ApiResponse<List<GameMatch>>> matchHistory(@AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(ApiResponse.ok(matchRepo.findTop20ByPlayerIdsContainingOrderByCompletedAtDesc(p.getId())));
    }

    @PostMapping("/rooms/create")
    public ResponseEntity<ApiResponse<GameRoom>> createRoom(@AuthenticationPrincipal UserPrincipal p, @RequestBody CreateRoomReq req) {
        return ResponseEntity.ok(ApiResponse.ok(roomAndMatchService.createRoom(p.getId(), req.gameCode(), req.maxPlayers(), req.isPrivate())));
    }

    @PostMapping("/rooms/join")
    public ResponseEntity<ApiResponse<GameRoom>> joinRoom(@AuthenticationPrincipal UserPrincipal p, @RequestBody JoinRoomReq req) {
        return ResponseEntity.ok(ApiResponse.ok(roomAndMatchService.joinRoom(p.getId(), req.roomCode())));
    }

    @GetMapping("/tournaments")
    public ResponseEntity<ApiResponse<List<Tournament>>> tournaments() {
        return ResponseEntity.ok(ApiResponse.ok(tournamentRepo.findAll()));
    }

    @PostMapping("/tournaments/{id}/join")
    public ResponseEntity<ApiResponse<TournamentEntry>> joinTournament(@PathVariable String id, @AuthenticationPrincipal UserPrincipal p) {
        var existing = entryRepo.findByTournamentIdAndUserId(id, p.getId());
        if (existing.isPresent()) return ResponseEntity.ok(ApiResponse.ok(existing.get()));
        Tournament t = tournamentRepo.findById(id).orElseThrow();
        t.setRegisteredPlayers(t.getRegisteredPlayers() + 1);
        tournamentRepo.save(t);
        TournamentEntry entry = new TournamentEntry();
        entry.setTournamentId(id);
        entry.setUserId(p.getId());
        entry.setJoinedAt(java.time.Instant.now());
        return ResponseEntity.ok(ApiResponse.ok(entryRepo.save(entry)));
    }
}
