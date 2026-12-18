package com.playverse.service;

import com.playverse.document.Game;
import com.playverse.exception.ApiException;
import com.playverse.repository.GameRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class UnityGameConfigService {

    private final GameRepository gameRepo;
    private final String unityGameOrigin;

    public UnityGameConfigService(
        GameRepository gameRepo,
        @Value("${app.unity.game-origin:}") String unityGameOrigin
    ) {
        this.gameRepo = gameRepo;
        this.unityGameOrigin = unityGameOrigin == null ? "" : unityGameOrigin.trim().replaceAll("/$", "");
    }

    public Game requireAvailableGame(String gameCode) {
        Game game = gameRepo.findByGameCode(gameCode.toUpperCase())
            .or(() -> gameRepo.findBySlug(gameCode.toLowerCase()))
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "GAME_NOT_FOUND", "Game not found."));
        if (!game.isEnabled() || "DISABLED".equalsIgnoreCase(game.getStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "GAME_DISABLED", "This game is currently disabled.");
        }
        if (game.isMaintenance() || "MAINTENANCE".equalsIgnoreCase(game.getStatus())) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "GAME_MAINTENANCE", "This game is under maintenance.");
        }
        if (!game.isEngineImplemented()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "GAME_NOT_READY", "This game is coming soon.");
        }
        return game;
    }

    public Map<String, Object> getUnityConfig(String gameCode) {
        Game game = requireAvailableGame(gameCode);
        String rawUrl = game.getGameUrl() != null && !game.getGameUrl().isBlank()
            ? game.getGameUrl()
            : "/games/" + game.getSlug() + "/index.html";
        String version = game.getVersion() != null ? game.getVersion() : "1.0.0";
        String resolvedUrl = (unityGameOrigin.isEmpty() || rawUrl.startsWith("http"))
            ? rawUrl
            : unityGameOrigin + (rawUrl.startsWith("/") ? rawUrl : "/" + rawUrl);
        String cacheBustedUrl = resolvedUrl + (resolvedUrl.contains("?") ? "&" : "?") + "v=" + version;

        Map<String, Object> cfg = new LinkedHashMap<>();
        cfg.put("gameCode", game.getGameCode());
        cfg.put("name", game.getName());
        cfg.put("slug", game.getSlug());
        cfg.put("engine", game.getEngine() != null ? game.getEngine() : "UNITY_WEBGL");
        cfg.put("gameUrl", cacheBustedUrl);
        cfg.put("baseGameUrl", resolvedUrl);
        cfg.put("orientation", game.getOrientation() != null ? game.getOrientation() : "PORTRAIT");
        cfg.put("aspectRatio", game.getAspectRatio() != null ? game.getAspectRatio() : "9:16");
        cfg.put("category", game.getCategory());
        cfg.put("version", version);
        cfg.put("unityLoaderType", game.getUnityLoaderType() != null ? game.getUnityLoaderType() : "UNITY_2019");
        cfg.put("unityVersion", game.getUnityVersion() != null ? game.getUnityVersion() : "2019.4.41f2");
        cfg.put("instructions", game.getInstructions());
        cfg.put("practiceModeOnly", game.isPracticeModeOnly());
        cfg.put("rewardsEnabled", game.isRewardsEnabled());
        cfg.put("leaderboardEnabled", game.isLeaderboardEnabled());
        cfg.put("status", game.getStatus());
        return cfg;
    }
}
