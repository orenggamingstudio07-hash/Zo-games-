package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "platform_settings")
public class PlatformSetting {
    public static final String DEFAULT_ID = "default";

    @Id
    private String id = DEFAULT_ID;
    private String platformName = "PlayVerse";
    private String primaryColor = "#8B20E8";
    private String accentPink = "#FF1688";
    private String supportEmail = "support@playverse.local";
    private boolean maintenanceMode = false;
    private boolean guestModeEnabled = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getPlatformName() { return platformName; }
    public void setPlatformName(String platformName) { this.platformName = platformName; }
    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
    public String getAccentPink() { return accentPink; }
    public void setAccentPink(String accentPink) { this.accentPink = accentPink; }
    public String getSupportEmail() { return supportEmail; }
    public void setSupportEmail(String supportEmail) { this.supportEmail = supportEmail; }
    public boolean isMaintenanceMode() { return maintenanceMode; }
    public void setMaintenanceMode(boolean maintenanceMode) { this.maintenanceMode = maintenanceMode; }
    public boolean isGuestModeEnabled() { return guestModeEnabled; }
    public void setGuestModeEnabled(boolean guestModeEnabled) { this.guestModeEnabled = guestModeEnabled; }
}
