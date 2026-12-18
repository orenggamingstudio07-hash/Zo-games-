package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "astro_articles")
public class AstroArticle {
    @Id
    private String id;
    private String zodiacSign;
    private String period; // DAILY, WEEKLY
    private String title;
    private String content;
    private String luckyColor;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getZodiacSign() { return zodiacSign; }
    public void setZodiacSign(String zodiacSign) { this.zodiacSign = zodiacSign; }
    public String getPeriod() { return period; }
    public void setPeriod(String period) { this.period = period; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getLuckyColor() { return luckyColor; }
    public void setLuckyColor(String luckyColor) { this.luckyColor = luckyColor; }
}
