package com.playverse.service;

import com.playverse.document.OtpVerification;
import com.playverse.document.RefreshToken;
import com.playverse.document.User;
import com.playverse.enums.Role;
import com.playverse.exception.ApiException;
import com.playverse.repository.OtpVerificationRepository;
import com.playverse.repository.RefreshTokenRepository;
import com.playverse.repository.UserRepository;
import com.playverse.security.JwtService;
import io.jsonwebtoken.Claims;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final OtpVerificationRepository otpRepo;
    private final RefreshTokenRepository refreshRepo;
    private final WalletService walletService;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final SecureRandom random = new SecureRandom();
    private final AtomicLong playerSeq = new AtomicLong(100001);

    public AuthService(
        UserRepository userRepo,
        OtpVerificationRepository otpRepo,
        RefreshTokenRepository refreshRepo,
        WalletService walletService,
        PasswordEncoder encoder,
        JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.otpRepo = otpRepo;
        this.refreshRepo = refreshRepo;
        this.walletService = walletService;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    public Map<String, Object> register(String username, String email, String password) {
        if (userRepo.existsByUsernameIgnoreCase(username.trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "Username is already taken.");
        }
        if (userRepo.existsByEmailIgnoreCase(email.trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email is already registered.");
        }

        User u = new User();
        u.setPlayerId(generateUniquePlayerId());
        u.setUsername(username.trim());
        u.setDisplayName(username.trim());
        u.setEmail(email.trim().toLowerCase());
        u.setPasswordHash(encoder.encode(password));
        u.setRole(Role.USER);
        u.setStatus("ACTIVE");
        u.setOnline(true);
        u.setCreatedAt(Instant.now());
        u.setUpdatedAt(Instant.now());
        u = userRepo.save(u);

        walletService.getOrCreateWallet(u.getId());
        return issueTokens(u);
    }

    public Map<String, Object> login(String emailOrUsername, String password) {
        User u = userRepo.findByEmailIgnoreCase(emailOrUsername.trim())
            .or(() -> userRepo.findByUsernameIgnoreCase(emailOrUsername.trim()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials."));
        if (u.getPasswordHash() == null || !encoder.matches(password, u.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials.");
        }
        if (!"ACTIVE".equalsIgnoreCase(u.getStatus())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_SUSPENDED", "Account is suspended.");
        }
        u.setOnline(true);
        u.setLastLoginAt(Instant.now());
        userRepo.save(u);
        return issueTokens(u);
    }

    public Map<String, Object> sendOtp(String mobile) {
        String code = String.format("%06d", random.nextInt(1_000_000));
        OtpVerification otp = new OtpVerification();
        otp.setMobile(mobile.trim());
        otp.setOtpHash(encoder.encode(code));
        otp.setExpiresAt(Instant.now().plusSeconds(300));
        otp.setCreatedAt(Instant.now());
        otpRepo.save(otp);
        return Map.of("mobile", mobile.trim(), "expiresInSeconds", 300);
    }

    public Map<String, Object> verifyOtp(String mobile, String otpCode) {
        OtpVerification otp = otpRepo.findTopByMobileAndConsumedFalseOrderByCreatedAtDesc(mobile.trim())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "OTP_NOT_FOUND", "No active OTP found."));
        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP_EXPIRED", "OTP has expired.");
        }
        if (!encoder.matches(otpCode, otp.getOtpHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_OTP", "Invalid OTP code.");
        }
        otp.setConsumed(true);
        otpRepo.save(otp);

        User u = userRepo.findByMobile(mobile.trim()).orElseGet(() -> {
            User nu = new User();
            nu.setPlayerId(generateUniquePlayerId());
            nu.setUsername("player_" + nu.getPlayerId().toLowerCase());
            nu.setDisplayName("Player " + nu.getPlayerId());
            nu.setMobile(mobile.trim());
            nu.setMobileVerified(true);
            nu.setRole(Role.USER);
            nu.setStatus("ACTIVE");
            nu.setCreatedAt(Instant.now());
            nu.setUpdatedAt(Instant.now());
            return userRepo.save(nu);
        });
        walletService.getOrCreateWallet(u.getId());
        return issueTokens(u);
    }

    public Map<String, Object> refresh(String refreshTokenRaw) {
        Claims claims = jwtService.parseRefreshToken(refreshTokenRaw);
        RefreshToken stored = refreshRepo.findByTokenHashAndRevokedFalse(jwtService.hash(refreshTokenRaw))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH", "Refresh token revoked."));
        stored.setRevoked(true);
        refreshRepo.save(stored);
        User u = userRepo.findById(claims.getSubject()).orElseThrow();
        return issueTokens(u);
    }

    private Map<String, Object> issueTokens(User u) {
        String access = jwtService.generateAccessToken(u);
        String refresh = jwtService.generateRefreshToken(u);

        RefreshToken rt = new RefreshToken();
        rt.setUserId(u.getId());
        rt.setTokenHash(jwtService.hash(refresh));
        rt.setExpiresAt(jwtService.refreshExpiry());
        refreshRepo.save(rt);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("accessToken", access);
        res.put("refreshToken", refresh);
        res.put("user", sanitize(u));
        res.put("diamondBalance", walletService.getOrCreateWallet(u.getId()).getDiamondBalance());
        return res;
    }

    public Map<String, Object> sanitize(User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("playerId", u.getPlayerId());
        m.put("username", u.getUsername());
        m.put("displayName", u.getDisplayName());
        m.put("email", u.getEmail());
        m.put("mobile", u.getMobile());
        m.put("avatar", u.getAvatar());
        m.put("level", u.getLevel());
        m.put("xp", u.getXp());
        m.put("totalGames", u.getTotalGames());
        m.put("totalWins", u.getTotalWins());
        m.put("role", u.getRole());
        m.put("status", u.getStatus());
        m.put("favoriteGameCodes", u.getFavoriteGameCodes());
        return m;
    }

    private String generateUniquePlayerId() {
        for (int attempt = 0; attempt < 20; attempt++) {
            String candidate = "PV" + (100000 + random.nextInt(900000));
            if (userRepo.findByPlayerId(candidate).isEmpty()) {
                return candidate;
            }
        }
        return "PV" + Long.toString(System.currentTimeMillis(), 36).toUpperCase();
    }
}
