package com.playverse.controller;

import com.playverse.document.User;
import com.playverse.dto.response.ApiResponse;
import com.playverse.repository.UserRepository;
import com.playverse.security.UserPrincipal;
import com.playverse.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepo;

    public AuthController(AuthService authService, UserRepository userRepo) {
        this.authService = authService;
        this.userRepo = userRepo;
    }

    public record RegisterReq(@NotBlank @Size(min = 3, max = 30) String username, @NotBlank @Email String email, @NotBlank @Size(min = 8) String password) {}
    public record LoginReq(@NotBlank String identifier, @NotBlank String password) {}
    public record SendOtpReq(@NotBlank String mobile) {}
    public record VerifyOtpReq(@NotBlank String mobile, @NotBlank String otp) {}
    public record RefreshReq(@NotBlank String refreshToken) {}

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(@Valid @RequestBody RegisterReq req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Registered", authService.register(req.username(), req.email(), req.password())));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@Valid @RequestBody LoginReq req) {
        return ResponseEntity.ok(ApiResponse.ok("Logged in", authService.login(req.identifier(), req.password())));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(@RequestBody SendOtpReq req) {
        return ResponseEntity.ok(ApiResponse.ok("OTP sent", authService.sendOtp(req.mobile())));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(@RequestBody VerifyOtpReq req) {
        return ResponseEntity.ok(ApiResponse.ok("OTP verified", authService.verifyOtp(req.mobile(), req.otp())));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<Map<String, Object>>> refresh(@RequestBody RefreshReq req) {
        return ResponseEntity.ok(ApiResponse.ok("Token refreshed", authService.refresh(req.refreshToken())));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> me(@AuthenticationPrincipal UserPrincipal principal) {
        User u = userRepo.findById(principal.getId()).orElseThrow();
        return ResponseEntity.ok(ApiResponse.ok(authService.sanitize(u)));
    }
}
