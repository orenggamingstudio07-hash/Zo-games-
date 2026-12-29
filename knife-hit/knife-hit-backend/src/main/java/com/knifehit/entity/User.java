package com.knifehit.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "users")
public class User {
    @Id
    private String id;

    @Indexed(unique = true)
    private String username;

    @Indexed(unique = true, sparse = true)
    private String email;

    private String password;
    private String profileImage = "";
    private long coins = 250L;
    private int apples = 0;
    private int lives = 3;
    private int currentWorld = 1;
    private int currentLevel = 1;
    private long highestScore = 0L;
    private String role = "PLAYER"; // PLAYER, ADMIN
    private boolean guest = false;
    private boolean active = true;
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getProfileImage() { return profileImage; }
    public void setProfileImage(String profileImage) { this.profileImage = profileImage; }
    public long getCoins() { return coins; }
    public void setCoins(long coins) { this.coins = coins; }
    public int getApples() { return apples; }
    public void setApples(int apples) { this.apples = apples; }
    public int getLives() { return lives; }
    public void setLives(int lives) { this.lives = lives; }
    public int getCurrentWorld() { return currentWorld; }
    public void setCurrentWorld(int currentWorld) { this.currentWorld = currentWorld; }
    public int getCurrentLevel() { return currentLevel; }
    public void setCurrentLevel(int currentLevel) { this.currentLevel = currentLevel; }
    public long getHighestScore() { return highestScore; }
    public void setHighestScore(long highestScore) { this.highestScore = highestScore; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public boolean isGuest() { return guest; }
    public void setGuest(boolean guest) { this.guest = guest; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
