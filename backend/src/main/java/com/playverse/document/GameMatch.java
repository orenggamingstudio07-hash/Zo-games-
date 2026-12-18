package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Document(collection = "game_matches")
public class GameMatch {
    @Id
    private String id;

    @Indexed(unique = true)
    private String matchId;

    private String gameCode;
    private String roomId;
    private List<String> playerIds;
    private List<String> winnerIds;
    private Map<String, Long> scores;
    private String status = "COMPLETED";
    private Instant startedAt;
    private Instant completedAt;
    private long durationSeconds;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getMatchId() { return matchId; }
    public void setMatchId(String matchId) { this.matchId = matchId; }
    public String getGameCode() { return gameCode; }
    public void setGameCode(String gameCode) { this.gameCode = gameCode; }
    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public List<String> getPlayerIds() { return playerIds; }
    public void setPlayerIds(List<String> playerIds) { this.playerIds = playerIds; }
    public List<String> getWinnerIds() { return winnerIds; }
    public void setWinnerIds(List<String> winnerIds) { this.winnerIds = winnerIds; }
    public Map<String, Long> getScores() { return scores; }
    public void setScores(Map<String, Long> scores) { this.scores = scores; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
    public long getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(long durationSeconds) { this.durationSeconds = durationSeconds; }
}
