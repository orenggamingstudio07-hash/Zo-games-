package com.playverse.controller;

import com.playverse.document.*;
import com.playverse.dto.response.ApiResponse;
import com.playverse.enums.TournamentStatus;
import com.playverse.exception.ApiException;
import com.playverse.repository.*;
import com.playverse.security.UserPrincipal;
import com.playverse.service.AuthService;
import com.playverse.service.GameSessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class HomeAndGameController {

    private final BannerRepository bannerRepo;
    private final GameRepository gameRepo;
    private final GameCategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final TournamentRepository tournamentRepo;
    private final DailyRewardRepository dailyRewardRepo;
    private final AuthService authService;
    private final GameSessionService gameSessionService;

    public HomeAndGameController(
        BannerRepository bannerRepo,
        GameRepository gameRepo,
        GameCategoryRepository categoryRepo,
        UserRepository userRepo,
        TournamentRepository tournamentRepo,
        DailyRewardRepository dailyRewardRepo,
        AuthService authService,
        GameSessionService gameSessionService
    ) {
        this.bannerRepo = bannerRepo;
        this.gameRepo = gameRepo;
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
        this.tournamentRepo = tournamentRepo;
        this.dailyRewardRepo = dailyRewardRepo;
        this.authService = authService;
        this.gameSessionService = gameSessionService;
    }

    @GetMapping("/home")
    public ResponseEntity<ApiResponse<Map<String, Object>>> home() {
        List<Game> allGames = gameRepo.findByEnabledTrueOrderByDisplayOrderAsc();
        List<Game> topGames = allGames.stream().limit(12).toList();
        List<Game> trending = gameRepo.findByTrendingTrueAndEnabledTrueOrderByPlayCountDesc();
        List<Map<String, Object>> socialUsers = userRepo.findTop6ByOrderByOnlineDescLastLoginAtDesc().stream()
            .map(authService::sanitize).toList();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("banners", bannerRepo.findByActiveTrueOrderByDisplayOrderAsc());
        data.put("topGames", topGames);
        data.put("trendingGames", trending);
        data.put("categories", categoryRepo.findByActiveTrueOrderByDisplayOrderAsc());
        data.put("socialUsers", socialUsers);
        data.put("tournaments", tournamentRepo.findByStatusInOrderByStartDateAsc(List.of(TournamentStatus.REGISTRATION_OPEN, TournamentStatus.LIVE)));
        data.put("leaderboard", userRepo.findTop10ByOrderByXpDesc().stream().map(authService::sanitize).toList());
        data.put("dailyRewards", dailyRewardRepo.findAllByOrderByDayNumberAsc());
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/games")
    public ResponseEntity<ApiResponse<List<Game>>> allGames() {
        return ResponseEntity.ok(ApiResponse.ok(gameRepo.findByEnabledTrueOrderByDisplayOrderAsc()));
    }

    @GetMapping("/games/category/{category}")
    public ResponseEntity<ApiResponse<List<Game>>> byCategory(@PathVariable String category) {
        if ("ALL".equalsIgnoreCase(category)) {
            return ResponseEntity.ok(ApiResponse.ok(gameRepo.findByEnabledTrueOrderByDisplayOrderAsc()));
        }
        return ResponseEntity.ok(ApiResponse.ok(gameRepo.findByCategoryIgnoreCaseAndEnabledTrueOrderByDisplayOrderAsc(category)));
    }

    @GetMapping("/games/{slug}")
    public ResponseEntity<ApiResponse<Game>> bySlug(@PathVariable String slug) {
        Game g = gameRepo.findBySlug(slug)
            .or(() -> gameRepo.findByGameCode(slug.toUpperCase()))
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game not found."));
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    @PostMapping("/games/{gameCode}/favorite")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleFavorite(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable String gameCode
    ) {
        if (principal == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication required.");
        }
        String code = gameCode.toUpperCase();
        User u = userRepo.findById(principal.getId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found."));
        Set<String> favs = u.getFavoriteGameCodes() != null ? new LinkedHashSet<>(u.getFavoriteGameCodes()) : new LinkedHashSet<>();
        boolean favorited;
        if (favs.contains(code)) {
            favs.remove(code);
            favorited = false;
        } else {
            favs.add(code);
            favorited = true;
        }
        u.setFavoriteGameCodes(favs);
        userRepo.save(u);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("gameCode", code, "favorited", favorited, "favoriteGameCodes", favs)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Map<String, Object>>> search(@RequestParam String q) {
        String query = q == null ? "" : q.trim();
        List<Game> games = query.isEmpty() ? List.of() : gameRepo.findByNameContainingIgnoreCaseAndEnabledTrue(query);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("games", games)));
    }

    @GetMapping("/leaderboards/{periodOrGameCode}")
    public ResponseEntity<ApiResponse<?>> leaderboard(@PathVariable String periodOrGameCode) {
        if (List.of("all-time", "daily", "weekly", "monthly").contains(periodOrGameCode.toLowerCase())) {
            return ResponseEntity.ok(ApiResponse.ok(
                userRepo.findTop10ByOrderByXpDesc().stream().map(authService::sanitize).toList()
            ));
        }
        return ResponseEntity.ok(ApiResponse.ok(gameSessionService.getGameLeaderboard(periodOrGameCode)));
    }
}
