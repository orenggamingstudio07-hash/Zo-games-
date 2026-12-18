package com.playverse.document;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "tournament_entries")
@CompoundIndex(name = "uk_tourn_user", def = "{'tournamentId': 1, 'userId': 1}", unique = true)
public class TournamentEntry {
    @Id
    private String id;
    private String tournamentId;
    private String userId;
    private long score = 0;
    private Instant joinedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTournamentId() { return tournamentId; }
    public void setTournamentId(String tournamentId) { this.tournamentId = tournamentId; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }
    public Instant getJoinedAt() { return joinedAt; }
    public void setJoinedAt(Instant joinedAt) { this.joinedAt = joinedAt; }
}
