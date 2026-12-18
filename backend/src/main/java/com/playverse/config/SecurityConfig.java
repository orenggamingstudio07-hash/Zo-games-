package com.playverse.config;

import com.playverse.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;
    private final String frontendUrl;
    private final String adminUrl;

    public SecurityConfig(
        JwtAuthenticationFilter jwtFilter,
        @Value("${app.cors.frontend-url:http://localhost:5173}") String frontendUrl,
        @Value("${app.cors.admin-url:http://localhost:5174}") String adminUrl
    ) {
        this.jwtFilter = jwtFilter;
        this.frontendUrl = frontendUrl;
        this.adminUrl = adminUrl;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(c -> c.configurationSource(corsSource()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, authEx) -> {
                    res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.getWriter().write("{\"success\":false,\"message\":\"Authentication required or token expired\",\"data\":{\"code\":\"UNAUTHORIZED\"}}");
                })
                .accessDeniedHandler((req, res, accessEx) -> {
                    res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.getWriter().write("{\"success\":false,\"message\":\"Insufficient permissions\",\"data\":{\"code\":\"FORBIDDEN\"}}");
                })
            )
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/games/*/favorite").authenticated()
                .requestMatchers(
                    "/api/v1/auth/**",
                    "/api/v1/home",
                    "/api/v1/banners",
                    "/api/v1/categories",
                    "/api/v1/search",
                    "/api/v1/games/**",
                    "/api/v1/unity/games/**",
                    "/api/v1/tournaments",
                    "/api/v1/tournaments/live",
                    "/api/v1/tournaments/upcoming",
                    "/api/v1/tournaments/*/leaderboard",
                    "/api/v1/leaderboards/**",
                    "/api/v1/wallet/bundles",
                    "/api/v1/videos/**",
                    "/api/v1/astro/**",
                    "/api/v1/settings/public",
                    "/ws/**",
                    "/actuator/health",
                    "/v3/api-docs/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html"
                ).permitAll()
                .requestMatchers("/api/v1/admin/**").hasAnyRole("SUPER_ADMIN", "ADMIN", "GAME_MANAGER", "CONTENT_MANAGER", "MODERATOR", "SUPPORT_AGENT", "ANALYST")
                .requestMatchers("/api/v1/game-sessions/**").authenticated()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean
    public CorsConfigurationSource corsSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOriginPatterns(List.of(frontendUrl, adminUrl, "http://localhost:*", "http://127.0.0.1:*", "http://192.168.*:*", "http://10.*:*"));
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Idempotency-Key"));
        cfg.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/**", cfg);
        return src;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
