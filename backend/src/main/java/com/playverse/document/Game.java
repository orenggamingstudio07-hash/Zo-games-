package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "games")
public class Game {
    @Id
    private String id;

    @Indexed(unique = true)
    private String gameCode;

    private String name;

    @Indexed(unique = true)
    private String slug;

    private String description;
    private String instructions;
    private String thumbnail;
    private String banner;
    private String category;
    private int minPlayers = 1;
    private int maxPlayers = 4;
    private boolean multiplayer = false;
    private boolean featured = false;
    private boolean trending = false;
    private boolean enabled = true;
    private boolean engineImplemented = true;
    private boolean maintenance = false;
    private String badge; // NEW, HOT, COMING_SOON
    private List<String> supportedModes = List.of("PRACTICE", "COMPUTER");
    private int displayOrder = 1;
    private long playCount = 0;
    private String engine = "INTERNAL"; // INTERNAL | UNITY_WEBGL
    private String gameUrl;
    private String orientation = "LANDSCAPE"; // PORTRAIT | LANDSCAPE
    private String aspectRatio = "16:9";
    private String version = "1.0.0";
    private String status = "ACTIVE"; // ACTIVE | DISABLED | MAINTENANCE
    private String unityLoaderType = "UNITY_2019"; // UNITY_2019 | UNITY_MODERN
    private String unityVersion = "2019.4.41f2";
    private boolean practiceModeOnly = false;
    private boolean rewardsEnabled = false;
    private boolean leaderboardEnabled = false;
    private List<BuildVersion> buildHistory = new java.util.ArrayList<>();
    private Instant createdAt;
    private Instant updatedAt;

    public static class BuildVersion {
        private String version;
        private String gameUrl;
        private String unityLoaderType;
        private Instant uploadedAt;
        private String uploadedBy;

        public String getVersion() { return version; }
        public void setVersion(String version) { this.version = version; }
        public String getGameUrl() { return gameUrl; }
        public void setGameUrl(String gameUrl) { this.gameUrl = gameUrl; }
        public String getUnityLoaderType() { return unityLoaderType; }
        public void setUnityLoaderType(String unityLoaderType) { this.unityLoaderType = unityLoaderType; }
        public Instant getUploadedAt() { return uploadedAt; }
        public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
        public String getUploadedBy() { return uploadedBy; }
        public void setUploadedBy(String uploadedBy) { this.uploadedBy = uploadedBy; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getGameCode() { return gameCode; }
    public void setGameCode(String gameCode) { this.gameCode = gameCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }
    public String getBanner() { return banner; }
    public void setBanner(String banner) { this.banner = banner; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public int getMinPlayers() { return minPlayers; }
    public void setMinPlayers(int minPlayers) { this.minPlayers = minPlayers; }
    public int getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(int maxPlayers) { this.maxPlayers = maxPlayers; }
    public boolean isMultiplayer() { return multiplayer; }
    public void setMultiplayer(boolean multiplayer) { this.multiplayer = multiplayer; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public boolean isTrending() { return trending; }
    public void setTrending(boolean trending) { this.trending = trending; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public boolean isEngineImplemented() { return engineImplemented; }
    public void setEngineImplemented(boolean engineImplemented) { this.engineImplemented = engineImplemented; }
    public boolean isMaintenance() { return maintenance; }
    public void setMaintenance(boolean maintenance) { this.maintenance = maintenance; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public List<String> getSupportedModes() { return supportedModes; }
    public void setSupportedModes(List<String> supportedModes) { this.supportedModes = supportedModes; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public long getPlayCount() { return playCount; }
    public void setPlayCount(long playCount) { this.playCount = playCount; }
    public String getEngine() { return engine; }
    public void setEngine(String engine) { this.engine = engine; }
    public String getGameUrl() { return gameUrl; }
    public void setGameUrl(String gameUrl) { this.gameUrl = gameUrl; }
    public String getOrientation() { return orientation; }
    public void setOrientation(String orientation) { this.orientation = orientation; }
    public String getAspectRatio() { return aspectRatio; }
    public void setAspectRatio(String aspectRatio) { this.aspectRatio = aspectRatio; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getUnityLoaderType() { return unityLoaderType; }
    public void setUnityLoaderType(String unityLoaderType) { this.unityLoaderType = unityLoaderType; }
    public String getUnityVersion() { return unityVersion; }
    public void setUnityVersion(String unityVersion) { this.unityVersion = unityVersion; }
    public boolean isPracticeModeOnly() { return practiceModeOnly; }
    public void setPracticeModeOnly(boolean practiceModeOnly) { this.practiceModeOnly = practiceModeOnly; }
    public boolean isRewardsEnabled() { return rewardsEnabled; }
    public void setRewardsEnabled(boolean rewardsEnabled) { this.rewardsEnabled = rewardsEnabled; }
    public boolean isLeaderboardEnabled() { return leaderboardEnabled; }
    public void setLeaderboardEnabled(boolean leaderboardEnabled) { this.leaderboardEnabled = leaderboardEnabled; }
    public List<BuildVersion> getBuildHistory() { return buildHistory; }
    public void setBuildHistory(List<BuildVersion> buildHistory) { this.buildHistory = buildHistory; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
