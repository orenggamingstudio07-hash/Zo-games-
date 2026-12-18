package com.playverse.document;

import com.playverse.enums.TournamentStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "tournaments")
public class Tournament {
    @Id
    private String id;
    private String name;
    private String gameCode;
    private String description;
    private String rules;
    private String bannerUrl;
    private Instant startDate;
    private Instant endDate;
    private int maxPlayers = 500;
    private int registeredPlayers = 0;
    private long rewardPoolDiamonds = 1000;
    private TournamentStatus status = TournamentStatus.REGISTRATION_OPEN;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getGameCode() { return gameCode; }
    public void setGameCode(String gameCode) { this.gameCode = gameCode; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getRules() { return rules; }
    public void setRules(String rules) { this.rules = rules; }
    public String getBannerUrl() { return bannerUrl; }
    public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
    public Instant getStartDate() { return startDate; }
    public void setStartDate(Instant startDate) { this.startDate = startDate; }
    public Instant getEndDate() { return endDate; }
    public void setEndDate(Instant endDate) { this.endDate = endDate; }
    public int getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(int maxPlayers) { this.maxPlayers = maxPlayers; }
    public int getRegisteredPlayers() { return registeredPlayers; }
    public void setRegisteredPlayers(int registeredPlayers) { this.registeredPlayers = registeredPlayers; }
    public long getRewardPoolDiamonds() { return rewardPoolDiamonds; }
    public void setRewardPoolDiamonds(long rewardPoolDiamonds) { this.rewardPoolDiamonds = rewardPoolDiamonds; }
    public TournamentStatus getStatus() { return status; }
    public void setStatus(TournamentStatus status) { this.status = status; }
}
