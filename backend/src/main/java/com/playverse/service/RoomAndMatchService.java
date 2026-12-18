package com.playverse.service;

import com.playverse.document.GameMatch;
import com.playverse.document.GameRoom;
import com.playverse.document.User;
import com.playverse.enums.RoomStatus;
import com.playverse.enums.TransactionType;
import com.playverse.exception.ApiException;
import com.playverse.repository.GameMatchRepository;
import com.playverse.repository.GameRoomRepository;
import com.playverse.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;

@Service
public class RoomAndMatchService {

    private final GameRoomRepository roomRepo;
    private final GameMatchRepository matchRepo;
    private final UserRepository userRepo;
    private final WalletService walletService;
    private final SimpMessagingTemplate messagingTemplate;
    private final SecureRandom random = new SecureRandom();

    public RoomAndMatchService(
        GameRoomRepository roomRepo,
        GameMatchRepository matchRepo,
        UserRepository userRepo,
        WalletService walletService,
        SimpMessagingTemplate messagingTemplate
    ) {
        this.roomRepo = roomRepo;
        this.matchRepo = matchRepo;
        this.userRepo = userRepo;
        this.walletService = walletService;
        this.messagingTemplate = messagingTemplate;
    }

    public GameRoom createRoom(String userId, String gameCode, int maxPlayers, boolean isPrivate) {
        GameRoom room = new GameRoom();
        room.setRoomCode(generateRoomCode());
        room.setGameCode(gameCode.toUpperCase());
        room.setHostUserId(userId);
        room.setMaxPlayers(Math.min(Math.max(2, maxPlayers), 6));
        room.setPrivate(isPrivate);
        room.getPlayerIds().add(userId);
        room.setStatus(RoomStatus.WAITING);
        room.setCreatedAt(Instant.now());
        room.setUpdatedAt(Instant.now());
        return roomRepo.save(room);
    }

    public GameRoom joinRoom(String userId, String roomCode) {
        GameRoom room = roomRepo.findByRoomCode(roomCode.trim().toUpperCase())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ROOM_NOT_FOUND", "Room not found."));
        if (room.getStatus() != RoomStatus.WAITING && room.getStatus() != RoomStatus.READY) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ROOM_NOT_JOINABLE", "Room is no longer accepting players.");
        }
        if (!room.getPlayerIds().contains(userId)) {
            if (room.getPlayerIds().size() >= room.getMaxPlayers()) {
                throw new ApiException(HttpStatus.CONFLICT, "ROOM_FULL", "Room is full.");
            }
            room.getPlayerIds().add(userId);
            room.setStateSequence(room.getStateSequence() + 1);
            room.setUpdatedAt(Instant.now());
            room = roomRepo.save(room);
        }
        broadcastRoom(room, "PLAYER_JOINED");
        return room;
    }

    @Transactional
    public GameMatch recordMatchCompletion(String userId, String gameCode, boolean won, long score, String idempotencyKey) {
        GameMatch match = new GameMatch();
        match.setMatchId("MATCH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        match.setGameCode(gameCode.toUpperCase());
        match.setPlayerIds(List.of(userId));
        match.setWinnerIds(won ? List.of(userId) : List.of());
        match.setScores(Map.of(userId, score));
        match.setStatus("COMPLETED");
        match.setStartedAt(Instant.now().minusSeconds(60));
        match.setCompletedAt(Instant.now());
        match.setDurationSeconds(60);
        match = matchRepo.save(match);

        User u = userRepo.findById(userId).orElseThrow();
        u.setTotalGames(u.getTotalGames() + 1);
        if (won) u.setTotalWins(u.getTotalWins() + 1);
        long gainedXp = won ? 50L : 15L;
        u.setXp(u.getXp() + gainedXp);
        u.setLevel((int) (1 + (u.getXp() / 250)));
        userRepo.save(u);

        long rewardDiamonds = won ? 20L : 5L;
        walletService.creditDiamonds(
            userId,
            rewardDiamonds,
            TransactionType.GAME_REWARD,
            match.getMatchId(),
            idempotencyKey != null ? idempotencyKey : "GAME-" + match.getMatchId(),
            (won ? "Win" : "Participation") + " reward for " + gameCode
        );

        return match;
    }

    private void broadcastRoom(GameRoom room, String eventType) {
        if (messagingTemplate != null) {
            messagingTemplate.convertAndSend("/topic/game/" + room.getRoomCode(), Map.of(
                "eventType", eventType,
                "sequence", room.getStateSequence(),
                "room", room
            ));
        }
    }

    private String generateRoomCode() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder sb = new StringBuilder(6);
        for (int i = 0; i < 6; i++) sb.append(chars.charAt(random.nextInt(chars.length())));
        return sb.toString();
    }
}
