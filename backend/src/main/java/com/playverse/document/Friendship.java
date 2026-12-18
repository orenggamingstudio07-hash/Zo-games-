package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "friendships")
@CompoundIndex(name = "uk_friend_pair", def = "{'userAId': 1, 'userBId': 1}", unique = true)
public class Friendship {
    @Id
    private String id;
    private String userAId;
    private String userBId;
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUserAId() { return userAId; }
    public void setUserAId(String userAId) { this.userAId = userAId; }
    public String getUserBId() { return userBId; }
    public void setUserBId(String userBId) { this.userBId = userBId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
