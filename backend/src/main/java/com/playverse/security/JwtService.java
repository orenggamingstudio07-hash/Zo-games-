package com.playverse.security;

import com.playverse.document.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Date;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class JwtService {

    private final SecretKey accessKey;
    private final SecretKey refreshKey;
    private final long accessExpMs;
    private final long refreshExpMs;

    public JwtService(
        @Value("${app.jwt.access-secret}") String accessSecret,
        @Value("${app.jwt.refresh-secret}") String refreshSecret,
        @Value("${app.jwt.access-expiration-ms:900000}") long accessExpMs,
        @Value("${app.jwt.refresh-expiration-ms:604800000}") long refreshExpMs
    ) {
        this.accessKey = Keys.hmacShaKeyFor(accessSecret.getBytes(StandardCharsets.UTF_8));
        this.refreshKey = Keys.hmacShaKeyFor(refreshSecret.getBytes(StandardCharsets.UTF_8));
        this.accessExpMs = accessExpMs;
        this.refreshExpMs = refreshExpMs;
    }

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(user.getId())
            .claim("playerId", user.getPlayerId())
            .claim("role", user.getRole().name())
            .claim("type", "access")
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusMillis(accessExpMs)))
            .signWith(accessKey)
            .compact();
    }

    public String generateRefreshToken(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
            .id(UUID.randomUUID().toString())
            .subject(user.getId())
            .claim("type", "refresh")
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusMillis(refreshExpMs)))
            .signWith(refreshKey)
            .compact();
    }

    public Claims parseAccessToken(String token) {
        Claims c = Jwts.parser().verifyWith(accessKey).build().parseSignedClaims(token).getPayload();
        if (!"access".equals(c.get("type", String.class))) throw new JwtException("Invalid token type");
        return c;
    }

    public Claims parseRefreshToken(String token) {
        Claims c = Jwts.parser().verifyWith(refreshKey).build().parseSignedClaims(token).getPayload();
        if (!"refresh".equals(c.get("type", String.class))) throw new JwtException("Invalid token type");
        return c;
    }

    public Instant refreshExpiry() { return Instant.now().plusMillis(refreshExpMs); }

    public String hash(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
