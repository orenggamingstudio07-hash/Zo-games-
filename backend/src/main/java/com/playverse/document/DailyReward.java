package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "daily_rewards")
public class DailyReward {
    @Id
    private String id;
    private int dayNumber;
    private long diamonds;
    private String label;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public int getDayNumber() { return dayNumber; }
    public void setDayNumber(int dayNumber) { this.dayNumber = dayNumber; }
    public long getDiamonds() { return diamonds; }
    public void setDiamonds(long diamonds) { this.diamonds = diamonds; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
}
