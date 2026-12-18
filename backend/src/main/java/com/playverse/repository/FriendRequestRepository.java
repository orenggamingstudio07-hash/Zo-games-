package com.playverse.repository;
import com.playverse.document.FriendRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface FriendRequestRepository extends MongoRepository<FriendRequest, String> {
    List<FriendRequest> findByToUserIdAndStatus(String toUserId, String status);
}
