package com.java_backend.domain_service.service.impl;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.java_backend.domain_service.dto.request.LoginRequest;
import com.java_backend.domain_service.dto.request.RegisterRequest;
import com.java_backend.domain_service.dto.response.LoginResponse;
import com.java_backend.domain_service.model.RefreshSession;
import com.java_backend.domain_service.model.Role;
import com.java_backend.domain_service.model.User;
import com.java_backend.domain_service.repositoy.RefreshSessionRepository;
import com.java_backend.domain_service.repositoy.UserRepository;
import com.java_backend.domain_service.security.JwtService;
import com.java_backend.domain_service.security.RefreshTokenService;
import com.java_backend.domain_service.service.AuthService;
import com.java_backend.domain_service.util.BloomFilter;
import com.java_backend.domain_service.util.PasswordEncoder;

import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class AuthServiceImpl implements AuthService {

    private static final Duration REMEMBER_ME_DURATION = Duration.ofDays(90);

    private static final Duration SESSION_DURATION = Duration.ofHours(12);

    private final UserRepository userRepository;
    private final BloomFilter bloomFilter;
    private final RefreshSessionRepository refreshSessionRepository;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;


    @Override
    public void register(RegisterRequest request) {

        String email = request.getEmail().toLowerCase().trim();
        String username = request.getUsername().trim();
        String password = request.getPassword();

        if(bloomFilter.mightContain(username)){
            if (userRepository.findByUsername(username).isPresent()) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,"Username is already registered"
                );
            }
        }
        
        User user = new User();
        user.setEmail(email);
        user.setUsername(username);
        user.setPassword(PasswordEncoder.encodePassword(password));
        user.setRole(Role.CUSTOMER);
        userRepository.save(user);

        bloomFilter.add(username);
    }

    @Override
    public AuthResult login(LoginRequest request) {
        
        String identifier = request.getIdentifier().trim();
 
        User user = userRepository.findByEmailOrUsername(
            identifier.toLowerCase(Locale.ROOT), identifier
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid credentials"
            ));

        if (!PasswordEncoder.verifyPassword(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid credentials"
            );
        }

        String refreshToken = refreshTokenService.generateRefreshToken();
        String tokenHash = refreshTokenService.hashToken(refreshToken);
        
        Instant now = Instant.now();

        Duration sessionDuration = request.isRememberMe() ? REMEMBER_ME_DURATION : SESSION_DURATION;

        RefreshSession session = new RefreshSession();
        session.setUserId(user.getId());
        session.setTokenHash(tokenHash);
        session.setCreatedAt(now);
        session.setExpiresAt(now.plus(sessionDuration));
        session.setRememberMe(request.isRememberMe());
        session.setRevoked(false);

        refreshSessionRepository.save(session);

        String accessToken = jwtService.generateAccessToken(user.getId(), user.getUsername());

        LoginResponse loginResponse = new LoginResponse(accessToken, "Bearer");

        return new AuthResult(loginResponse, refreshToken, request.isRememberMe());

    }

    @Override
    public AuthResult refresh(String rawRefreshToken) {

        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Refresh token is missing"
            );
        }

        String tokenHash = refreshTokenService.hashToken(rawRefreshToken);

        RefreshSession session = refreshSessionRepository
            .findByTokenHash(tokenHash)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid refresh token"
                ));

        Instant now = Instant.now();

        if (session.isRevoked() || !session.getExpiresAt().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Refresh session has expired or been revoked"
            );
        }

        User user = userRepository.findById(session.getUserId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User no longer exists"
                ));

        // Generate a new refresh token and store only its hash.
        String newRefreshToken = refreshTokenService.generateRefreshToken();
        session.setTokenHash(refreshTokenService.hashToken(newRefreshToken));
        session.setCreatedAt(now);

        // Extend expiry based on the session's Remember Me setting.
        Duration sessionDuration = session.isRememberMe()
            ? REMEMBER_ME_DURATION
            : SESSION_DURATION;

        session.setExpiresAt(now.plus(sessionDuration));

        refreshSessionRepository.save(session);

        // Generate a new 15-minute access token.
        String accessToken = jwtService.generateAccessToken(
            user.getId(),
            user.getUsername()
        );

        LoginResponse loginResponse =
            new LoginResponse(accessToken, "Bearer");

        return new AuthResult(
            loginResponse,
            newRefreshToken,
            session.isRememberMe()
        );
    }

    @Override
    public void logout(String rawRefreshToken) {

        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }

        String tokenHash = refreshTokenService.hashToken(rawRefreshToken);

        refreshSessionRepository.findByTokenHash(tokenHash)
            .ifPresent(session -> {
            session.setRevoked(true);
            session.setExpiresAt(
                // Instant.now().plus(Duration.ofDays(1))
                Instant.now().plus(Duration.ofSeconds(86))
            );
            refreshSessionRepository.save(session);
        });
    }
    
}
