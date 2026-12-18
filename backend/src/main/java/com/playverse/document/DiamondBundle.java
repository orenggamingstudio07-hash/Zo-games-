package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "diamond_bundles")
public class DiamondBundle {
    @Id
    private String id;
    private long diamonds;
    private long priceInr;
    private String badge; // POPULAR, BEST VALUE, or empty
    private String iconType = "BAG"; // GEMS | BAG
    private boolean active = true;
    private int displayOrder = 1;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public long getDiamonds() { return diamonds; }
    public void setDiamonds(long diamonds) { this.diamonds = diamonds; }
    public long getPriceInr() { return priceInr; }
    public void setPriceInr(long priceInr) { this.priceInr = priceInr; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public String getIconType() { return iconType; }
    public void setIconType(String iconType) { this.iconType = iconType; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
}
