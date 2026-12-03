package com.java_backend.domain_service.controller;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.java_backend.domain_service.dto.request.LoginRequest;
import com.java_backend.domain_service.dto.request.RegisterRequest;
import com.java_backend.domain_service.dto.response.LoginResponse;
import com.java_backend.domain_service.service.AuthService;
import com.java_backend.domain_service.service.AuthService.AuthResult;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping ("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
 
    private final AuthService authService;
    private static final String REFRESH_COOKIE = "refreshToken";
    private static final Duration REMEMBER_ME_DURATION = Duration.ofDays(90);

    @Value("${app.cookie.secure:false}")
    private boolean secureCookie;

    @PostMapping ("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body("User registered successfully");
    }

    @PostMapping ("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        
        AuthResult authResult = authService.login(request);

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from(REFRESH_COOKIE, authResult.refreshToken())
        .httpOnly(true)
        .secure(secureCookie)
        .path("/api/v1/auth")
        .sameSite("Lax");

        if (authResult.rememberMe()) {
            cookieBuilder.maxAge(REMEMBER_ME_DURATION);
        }

        return ResponseEntity.ok()
        .header("Set-Cookie", cookieBuilder.build().toString())
        .body(authResult.loginResponse());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@CookieValue(name = REFRESH_COOKIE, required = false)String refreshToken) {

        authService.logout(refreshToken);

        ResponseCookie clearCookie = ResponseCookie.from(REFRESH_COOKIE, "")
            .httpOnly(true)
            .secure(secureCookie)
            .path("/api/v1/auth")
            .sameSite("Lax")
            .maxAge(Duration.ZERO)
            .build();

        return ResponseEntity.noContent()
            .header("Set-Cookie", clearCookie.toString())
            .build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(@CookieValue(name = REFRESH_COOKIE, required = false)String refreshToken) {

        AuthResult authResult = authService.refresh(refreshToken);

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from(REFRESH_COOKIE, authResult.refreshToken())
            .httpOnly(true)
            .secure(secureCookie)
            .path("/api/v1/auth")
            .sameSite("Lax");

        if (authResult.rememberMe()) {
            cookieBuilder.maxAge(REMEMBER_ME_DURATION);
        }

        return ResponseEntity.ok()
            .header("Set-Cookie", cookieBuilder.build().toString())
            .body(authResult.loginResponse());
    }

}
