package com.playverse.repository;
import com.playverse.document.Friendship;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface FriendshipRepository extends MongoRepository<Friendship, String> {
    List<Friendship> findByUserAIdOrUserBId(String userAId, String userBId);
    Optional<Friendship> findByUserAIdAndUserBId(String userAId, String userBId);
}
