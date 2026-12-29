package com.knifehit.service;

import com.knifehit.entity.PlayerProgress;
import com.knifehit.entity.PowerUps;
import com.knifehit.entity.User;
import com.knifehit.exception.ApiException;
import com.knifehit.repository.PlayerProgressRepository;
import com.knifehit.repository.PowerUpsRepository;
import com.knifehit.repository.UserRepository;
import com.knifehit.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PlayerProgressRepository progressRepository;
    private final PowerUpsRepository powerUpsRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PlayerProgressRepository progressRepository,
            PowerUpsRepository powerUpsRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
        this.powerUpsRepository = powerUpsRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public Map<String, Object> register(String username, String email, String password) {
        if (userRepository.existsByEmail(email.trim().toLowerCase())) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email already registered");
        }
        if (userRepository.existsByUsername(username.trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "Username already taken");
        }

        User user = new User();
        user.setUsername(username.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(password));
        user.setCoins(250L);
        user.setLives(3);
        user = userRepository.save(user);

        initPlayer(user.getId());
        String token = jwtService.generateToken(user.getId(), user.getUsername(), user.getRole());
        return authResponse(token, user);
    }

    public Map<String, Object> login(String emailOrUsername, String password) {
        User user = userRepository.findByEmail(emailOrUsername.trim().toLowerCase())
                .or(() -> userRepository.findByUsername(emailOrUsername.trim()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials"));
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_DISABLED", "Account is deactivated");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid credentials");
        }
        String token = jwtService.generateToken(user.getId(), user.getUsername(), user.getRole());
        return authResponse(token, user);
    }

    public Map<String, Object> guestLogin() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername("Guest_" + suffix);
        user.setEmail("guest_" + suffix + "@guest.knifehit.local");
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setGuest(true);
        user.setCoins(250L);
        user.setLives(3);
        user = userRepository.save(user);

        initPlayer(user.getId());
        String token = jwtService.generateToken(user.getId(), user.getUsername(), user.getRole());
        return authResponse(token, user);
    }

    private void initPlayer(String userId) {
        PlayerProgress progress = new PlayerProgress();
        progress.setUserId(userId);
        progressRepository.save(progress);

        PowerUps pu = new PowerUps();
        pu.setUserId(userId);
        powerUpsRepository.save(pu);
    }

    private Map<String, Object> authResponse(String token, User user) {
        Map<String, Object> u = new LinkedHashMap<>();
        u.put("id", user.getId());
        u.put("username", user.getUsername());
        u.put("email", user.getEmail());
        u.put("role", user.getRole());
        u.put("guest", user.isGuest());
        u.put("coins", user.getCoins());
        u.put("apples", user.getApples());
        u.put("lives", user.getLives());
        u.put("currentWorld", user.getCurrentWorld());
        u.put("currentLevel", user.getCurrentLevel());
        u.put("highestScore", user.getHighestScore());
        return Map.of("token", token, "user", u);
    }
}
