package com.playverse.document;

import com.playverse.enums.RoomStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.*;

@Document(collection = "game_rooms")
public class GameRoom {
    @Id
    private String id;

    @Indexed(unique = true)
    private String roomCode;

    private String gameCode;
    private String hostUserId;
    private int maxPlayers = 4;
    private List<String> playerIds = new ArrayList<>();
    private Set<String> readyPlayerIds = new HashSet<>();
    private RoomStatus status = RoomStatus.WAITING;
    private boolean isPrivate = false;
    private long stateSequence = 0;
    private Map<String, Object> gameState = new LinkedHashMap<>();
    private Instant createdAt;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRoomCode() { return roomCode; }
    public void setRoomCode(String roomCode) { this.roomCode = roomCode; }
    public String getGameCode() { return gameCode; }
    public void setGameCode(String gameCode) { this.gameCode = gameCode; }
    public String getHostUserId() { return hostUserId; }
    public void setHostUserId(String hostUserId) { this.hostUserId = hostUserId; }
    public int getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(int maxPlayers) { this.maxPlayers = maxPlayers; }
    public List<String> getPlayerIds() { return playerIds; }
    public void setPlayerIds(List<String> playerIds) { this.playerIds = playerIds; }
    public Set<String> getReadyPlayerIds() { return readyPlayerIds; }
    public void setReadyPlayerIds(Set<String> readyPlayerIds) { this.readyPlayerIds = readyPlayerIds; }
    public RoomStatus getStatus() { return status; }
    public void setStatus(RoomStatus status) { this.status = status; }
    public boolean isPrivate() { return isPrivate; }
    public void setPrivate(boolean isPrivate) { this.isPrivate = isPrivate; }
    public long getStateSequence() { return stateSequence; }
    public void setStateSequence(long stateSequence) { this.stateSequence = stateSequence; }
    public Map<String, Object> getGameState() { return gameState; }
    public void setGameState(Map<String, Object> gameState) { this.gameState = gameState; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
