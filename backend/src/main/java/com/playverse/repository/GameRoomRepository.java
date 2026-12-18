package com.playverse.repository;
import com.playverse.document.GameRoom;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface GameRoomRepository extends MongoRepository<GameRoom, String> {
    Optional<GameRoom> findByRoomCode(String roomCode);
}
