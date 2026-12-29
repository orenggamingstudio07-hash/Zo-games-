package com.playverse.blockblast.controller;

import com.playverse.blockblast.service.BlockBlastService;
import com.playverse.dto.response.ApiResponse;
import com.playverse.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/block-blast")
public class BlockBlastController {

    private final BlockBlastService blockBlastService;

    public BlockBlastController(BlockBlastService blockBlastService) {
        this.blockBlastService = blockBlastService;
    }

    public record StartReq(@Min(1) int levelNumber) {}
    public record PlaceReq(@NotBlank String pieceId, @Min(0) @Max(7) int row, @Min(0) @Max(7) int col) {}
    public record CellReq(@Min(0) @Max(7) int row, @Min(0) @Max(7) int col) {}

    @GetMapping("/levels")
    public ResponseEntity<ApiResponse<Map<String, Object>>> levels(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.getLevelsOverview(principal.getId(), page, size)
        ));
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> start(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody StartReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.startGame(principal.getId(), req.levelNumber())
        ));
    }

    @GetMapping("/{gameId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGame(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.getGame(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/place")
    public ResponseEntity<ApiResponse<Map<String, Object>>> place(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody PlaceReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.placeBlock(principal.getId(), gameId, req.pieceId(), req.row(), req.col())
        ));
    }

    @PostMapping("/{gameId}/undo")
    public ResponseEntity<ApiResponse<Map<String, Object>>> undo(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.undo(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/shuffle")
    public ResponseEntity<ApiResponse<Map<String, Object>>> shuffle(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.shuffle(principal.getId(), gameId)
        ));
    }

    @PostMapping("/{gameId}/hammer")
    public ResponseEntity<ApiResponse<Map<String, Object>>> hammer(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody CellReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.hammer(principal.getId(), gameId, req.row(), req.col())
        ));
    }

    @PostMapping("/{gameId}/bomb")
    public ResponseEntity<ApiResponse<Map<String, Object>>> bomb(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId,
        @Valid @RequestBody CellReq req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.bomb(principal.getId(), gameId, req.row(), req.col())
        ));
    }

    @PostMapping("/{gameId}/restart")
    public ResponseEntity<ApiResponse<Map<String, Object>>> restart(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
            blockBlastService.restart(principal.getId(), gameId)
        ));
    }
}
