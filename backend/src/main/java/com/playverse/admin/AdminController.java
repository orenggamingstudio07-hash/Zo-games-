package com.playverse.admin;

import com.playverse.document.*;
import com.playverse.dto.response.ApiResponse;
import com.playverse.enums.TransactionType;
import com.playverse.repository.*;
import com.playverse.security.UserPrincipal;
import com.playverse.service.AuthService;
import com.playverse.service.UnityUploadService;
import com.playverse.service.WalletService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final GameRepository gameRepo;
    private final BannerRepository bannerRepo;
    private final TournamentRepository tournamentRepo;
    private final GameMatchRepository matchRepo;
    private final WalletService walletService;
    private final AdminAuditLogRepository auditRepo;
    private final PlatformSettingRepository settingRepo;
    private final AuthService authService;
    private final UnityUploadService unityUploadService;
    private final DiamondBundleRepository bundleRepo;

    public AdminController(
        UserRepository userRepo,
        GameRepository gameRepo,
        BannerRepository bannerRepo,
        TournamentRepository tournamentRepo,
        GameMatchRepository matchRepo,
        WalletService walletService,
        AdminAuditLogRepository auditRepo,
        PlatformSettingRepository settingRepo,
        AuthService authService,
        UnityUploadService unityUploadService,
        DiamondBundleRepository bundleRepo
    ) {
        this.userRepo = userRepo;
        this.gameRepo = gameRepo;
        this.bannerRepo = bannerRepo;
        this.tournamentRepo = tournamentRepo;
        this.matchRepo = matchRepo;
        this.walletService = walletService;
        this.auditRepo = auditRepo;
        this.settingRepo = settingRepo;
        this.authService = authService;
        this.unityUploadService = unityUploadService;
        this.bundleRepo = bundleRepo;
    }

    public record WalletAdjustReq(String type, long amount, String reason) {}

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalUsers", userRepo.count());
        m.put("totalGames", gameRepo.count());
        m.put("completedMatches", matchRepo.count());
        m.put("totalTournaments", tournamentRepo.count());
        m.put("activeBanners", bannerRepo.findByActiveTrueOrderByDisplayOrderAsc().size());
        return ResponseEntity.ok(ApiResponse.ok(m));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> users() {
        return ResponseEntity.ok(ApiResponse.ok(userRepo.findAll().stream().map(authService::sanitize).toList()));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateStatus(
        @PathVariable String id,
        @RequestParam String status,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        User u = userRepo.findById(id).orElseThrow();
        String old = u.getStatus();
        u.setStatus(status.toUpperCase());
        userRepo.save(u);
        logAudit(admin.getId(), "UPDATE_USER_STATUS", "User", id, old, u.getStatus());
        return ResponseEntity.ok(ApiResponse.ok(authService.sanitize(u)));
    }

    @GetMapping("/games")
    public ResponseEntity<ApiResponse<List<Game>>> games() {
        return ResponseEntity.ok(ApiResponse.ok(gameRepo.findAll()));
    }

    @PatchMapping("/games/{id}/toggle")
    public ResponseEntity<ApiResponse<Game>> toggleGame(
        @PathVariable String id,
        @RequestParam boolean enabled,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        Game g = gameRepo.findById(id).orElseThrow();
        boolean old = g.isEnabled();
        g.setEnabled(enabled);
        g = gameRepo.save(g);
        logAudit(admin.getId(), "TOGGLE_GAME", "Game", id, String.valueOf(old), String.valueOf(enabled));
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    public record UpdateGameReq(
        String name,
        String category,
        String orientation,
        String aspectRatio,
        String instructions,
        String description,
        String version,
        String status,
        Boolean enabled,
        Boolean featured,
        Boolean practiceModeOnly
    ) {}

    public record RollbackReq(String version) {}

    @PostMapping(value = "/games/unity", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Game>> createUnityGame(
        @RequestParam String name,
        @RequestParam String gameCode,
        @RequestParam(required = false) String slug,
        @RequestParam(defaultValue = "SURVIVAL") String category,
        @RequestParam(defaultValue = "PORTRAIT") String orientation,
        @RequestParam(defaultValue = "9:16") String aspectRatio,
        @RequestParam(defaultValue = "") String instructions,
        @RequestParam(defaultValue = "") String description,
        @RequestParam(defaultValue = "1.0.0") String version,
        @RequestParam(defaultValue = "UNITY_WEBGL") String engine,
        @RequestParam(defaultValue = "UNITY_2019") String unityLoaderType,
        @RequestParam(defaultValue = "2019.4.41f2") String unityVersion,
        @RequestParam(required = false) String gameUrl,
        @RequestParam(defaultValue = "true") boolean enabled,
        @RequestParam(defaultValue = "false") boolean featured,
        @RequestParam(defaultValue = "true") boolean practiceModeOnly,
        @RequestParam(required = false) MultipartFile thumbnail,
        @RequestParam(required = false) MultipartFile banner,
        @RequestParam(value = "buildZip", required = false) MultipartFile buildZip,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        String code = gameCode.trim().toUpperCase().replaceAll("[^A-Z0-9_]", "_");
        String resolvedSlug = (slug != null && !slug.isBlank())
            ? slug.trim().toLowerCase().replaceAll("[^a-z0-9-]", "-")
            : code.toLowerCase().replace('_', '-');
        if (gameRepo.findByGameCode(code).isPresent()) {
            throw new com.playverse.exception.ApiException(org.springframework.http.HttpStatus.CONFLICT, "GAME_EXISTS", "Game code already exists.");
        }

        String resolvedEngine = engine.trim().toUpperCase();
        String resolvedGameUrl;
        String resolvedLoaderType = "HTML5".equals(resolvedEngine) ? "HTML5" : unityLoaderType;
        if (buildZip != null && !buildZip.isEmpty()) {
            UnityUploadService.ExtractedBuild extracted = unityUploadService.extractBuild(resolvedSlug, version, resolvedEngine, buildZip);
            resolvedGameUrl = extracted.gameUrl();
            resolvedLoaderType = extracted.unityLoaderType();
        } else if (gameUrl != null && !gameUrl.isBlank()) {
            resolvedGameUrl = gameUrl.trim();
        } else {
            throw new com.playverse.exception.ApiException(org.springframework.http.HttpStatus.BAD_REQUEST, "MISSING_BUILD", "Provide either a game build ZIP or an external Game URL.");
        }

        String thumbUrl = unityUploadService.saveAsset(resolvedSlug, "thumb", thumbnail);
        String bannerUrl = unityUploadService.saveAsset(resolvedSlug, "banner", banner);

        Game g = new Game();
        g.setGameCode(code);
        g.setName(name.trim());
        g.setSlug(resolvedSlug);
        g.setCategory(category.toUpperCase());
        g.setOrientation(orientation.toUpperCase());
        g.setAspectRatio(aspectRatio);
        g.setInstructions(instructions);
        g.setDescription(description.isBlank() ? "Play " + name.trim() + " on PlayVerse." : description);
        g.setThumbnail(thumbUrl);
        g.setBanner(bannerUrl);
        g.setEngine(resolvedEngine);
        g.setGameUrl(resolvedGameUrl);
        g.setUnityLoaderType(resolvedLoaderType);
        g.setUnityVersion(unityVersion);
        g.setVersion(version);
        g.setStatus(enabled ? "ACTIVE" : "DISABLED");
        g.setEnabled(enabled);
        g.setFeatured(featured);
        g.setPracticeModeOnly(practiceModeOnly);
        g.setRewardsEnabled(!practiceModeOnly);
        g.setLeaderboardEnabled(!practiceModeOnly);
        g.setEngineImplemented(true);
        g.setMultiplayer(false);
        g.setBadge("NEW");
        g.setSupportedModes(List.of("PRACTICE"));
        g.setCreatedAt(Instant.now());
        g.setUpdatedAt(Instant.now());
        g = gameRepo.save(g);

        logAudit(admin.getId(), "CREATE_UNITY_GAME", "Game", g.getId(), "", code + " v" + version);
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    @PutMapping("/games/{id}")
    public ResponseEntity<ApiResponse<Game>> updateGame(
        @PathVariable String id,
        @RequestBody UpdateGameReq req,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        Game g = gameRepo.findById(id).orElseThrow();
        if (req.name() != null && !req.name().isBlank()) g.setName(req.name().trim());
        if (req.category() != null && !req.category().isBlank()) g.setCategory(req.category().toUpperCase());
        if (req.orientation() != null && !req.orientation().isBlank()) g.setOrientation(req.orientation().toUpperCase());
        if (req.aspectRatio() != null && !req.aspectRatio().isBlank()) g.setAspectRatio(req.aspectRatio());
        if (req.instructions() != null) g.setInstructions(req.instructions());
        if (req.description() != null) g.setDescription(req.description());
        if (req.version() != null && !req.version().isBlank()) g.setVersion(req.version());
        if (req.status() != null && !req.status().isBlank()) g.setStatus(req.status().toUpperCase());
        if (req.enabled() != null) g.setEnabled(req.enabled());
        if (req.featured() != null) g.setFeatured(req.featured());
        if (req.practiceModeOnly() != null) g.setPracticeModeOnly(req.practiceModeOnly());
        g.setUpdatedAt(Instant.now());
        g = gameRepo.save(g);
        logAudit(admin.getId(), "UPDATE_GAME", "Game", id, "", g.getGameCode());
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    @PostMapping(value = "/games/{id}/upload-build", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Game>> uploadUnityBuild(
        @PathVariable String id,
        @RequestParam String version,
        @RequestParam(required = false) String engine,
        @RequestParam("buildZip") MultipartFile buildZip,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        Game g = gameRepo.findById(id).orElseThrow();
        String targetEngine = (engine != null && !engine.isBlank())
            ? engine.trim().toUpperCase()
            : (g.getEngine() != null ? g.getEngine() : "UNITY_WEBGL");
        UnityUploadService.ExtractedBuild extracted = unityUploadService.extractBuild(g.getSlug(), version, targetEngine, buildZip);

        if (g.getGameUrl() != null && !g.getGameUrl().isBlank()) {
            Game.BuildVersion prev = new Game.BuildVersion();
            prev.setVersion(g.getVersion());
            prev.setGameUrl(g.getGameUrl());
            prev.setUnityLoaderType(g.getUnityLoaderType());
            prev.setUploadedAt(g.getUpdatedAt() != null ? g.getUpdatedAt() : Instant.now());
            prev.setUploadedBy(admin.getId());
            if (g.getBuildHistory() == null) g.setBuildHistory(new ArrayList<>());
            g.getBuildHistory().add(prev);
        }

        String oldVer = g.getVersion();
        g.setVersion(version);
        g.setGameUrl(extracted.gameUrl());
        g.setUnityLoaderType(extracted.unityLoaderType());
        g.setEngine(targetEngine);
        g.setEngineImplemented(true);
        g.setUpdatedAt(Instant.now());
        g = gameRepo.save(g);

        logAudit(admin.getId(), "UPLOAD_UNITY_BUILD", "Game", id, oldVer, version);
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    @PostMapping("/games/{id}/rollback")
    public ResponseEntity<ApiResponse<Game>> rollbackUnityBuild(
        @PathVariable String id,
        @RequestBody RollbackReq req,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        Game g = gameRepo.findById(id).orElseThrow();
        List<Game.BuildVersion> history = g.getBuildHistory() != null ? g.getBuildHistory() : List.of();
        Game.BuildVersion target = history.stream()
            .filter(b -> b.getVersion() != null && b.getVersion().equals(req.version()))
            .findFirst()
            .orElseThrow(() -> new com.playverse.exception.ApiException(org.springframework.http.HttpStatus.NOT_FOUND, "VERSION_NOT_FOUND", "Target version not found in build history."));

        String oldVer = g.getVersion();
        g.setVersion(target.getVersion());
        g.setGameUrl(target.getGameUrl());
        g.setUnityLoaderType(target.getUnityLoaderType());
        g.setUpdatedAt(Instant.now());
        g = gameRepo.save(g);

        logAudit(admin.getId(), "ROLLBACK_UNITY_BUILD", "Game", id, oldVer, target.getVersion());
        return ResponseEntity.ok(ApiResponse.ok(g));
    }

    @GetMapping("/banners")
    public ResponseEntity<ApiResponse<List<Banner>>> banners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerRepo.findAll()));
    }

    @PostMapping("/wallets/{userId}/adjust")
    public ResponseEntity<ApiResponse<Wallet>> adjustWallet(
        @PathVariable String userId,
        @RequestBody WalletAdjustReq req,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        String key = "ADM-" + UUID.randomUUID();
        Wallet w = "CREDIT".equalsIgnoreCase(req.type())
            ? walletService.creditDiamonds(userId, req.amount(), TransactionType.ADMIN_ADJUSTMENT, key, key, req.reason())
            : walletService.debitDiamonds(userId, req.amount(), TransactionType.ADMIN_ADJUSTMENT, key, key, req.reason());
        logAudit(admin.getId(), "WALLET_" + req.type(), "Wallet", userId, "", req.amount() + " (" + req.reason() + ")");
        return ResponseEntity.ok(ApiResponse.ok(w));
    }

    @GetMapping("/diamond-bundles")
    public ResponseEntity<ApiResponse<List<DiamondBundle>>> diamondBundles() {
        return ResponseEntity.ok(ApiResponse.ok(bundleRepo.findAllByOrderByDisplayOrderAsc()));
    }

    @PostMapping("/diamond-bundles")
    public ResponseEntity<ApiResponse<DiamondBundle>> createDiamondBundle(
        @RequestBody DiamondBundle req,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        req.setId(null);
        if (req.getIconType() == null || req.getIconType().isBlank()) req.setIconType("BAG");
        DiamondBundle saved = bundleRepo.save(req);
        logAudit(admin.getId(), "CREATE_DIAMOND_BUNDLE", "DiamondBundle", saved.getId(), "", saved.getDiamonds() + " -> ₹" + saved.getPriceInr());
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/diamond-bundles/{id}")
    public ResponseEntity<ApiResponse<DiamondBundle>> updateDiamondBundle(
        @PathVariable String id,
        @RequestBody DiamondBundle req,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        DiamondBundle b = bundleRepo.findById(id).orElseThrow();
        String old = b.getDiamonds() + " -> ₹" + b.getPriceInr();
        b.setDiamonds(req.getDiamonds());
        b.setPriceInr(req.getPriceInr());
        b.setBadge(req.getBadge());
        if (req.getIconType() != null && !req.getIconType().isBlank()) b.setIconType(req.getIconType());
        b.setActive(req.isActive());
        b.setDisplayOrder(req.getDisplayOrder());
        b = bundleRepo.save(b);
        logAudit(admin.getId(), "UPDATE_DIAMOND_BUNDLE", "DiamondBundle", id, old, b.getDiamonds() + " -> ₹" + b.getPriceInr());
        return ResponseEntity.ok(ApiResponse.ok(b));
    }

    @DeleteMapping("/diamond-bundles/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteDiamondBundle(
        @PathVariable String id,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        bundleRepo.deleteById(id);
        logAudit(admin.getId(), "DELETE_DIAMOND_BUNDLE", "DiamondBundle", id, "", "deleted");
        return ResponseEntity.ok(ApiResponse.ok(Map.of("deleted", true)));
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSetting>> getSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingRepo.findById(PlatformSetting.DEFAULT_ID).orElseGet(PlatformSetting::new)));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSetting>> saveSettings(
        @RequestBody PlatformSetting s,
        @AuthenticationPrincipal UserPrincipal admin
    ) {
        s.setId(PlatformSetting.DEFAULT_ID);
        s = settingRepo.save(s);
        logAudit(admin.getId(), "UPDATE_SETTINGS", "PlatformSetting", PlatformSetting.DEFAULT_ID, "", s.getPlatformName());
        return ResponseEntity.ok(ApiResponse.ok(s));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AdminAuditLog>>> auditLogs() {
        return ResponseEntity.ok(ApiResponse.ok(auditRepo.findTop100ByOrderByCreatedAtDesc()));
    }

    private void logAudit(String adminId, String action, String type, String entityId, String oldVal, String newVal) {
        AdminAuditLog l = new AdminAuditLog();
        l.setAdminUserId(adminId);
        l.setAction(action);
        l.setEntityType(type);
        l.setEntityId(entityId);
        l.setOldValue(oldVal);
        l.setNewValue(newVal);
        l.setCreatedAt(Instant.now());
        auditRepo.save(l);
    }
}
