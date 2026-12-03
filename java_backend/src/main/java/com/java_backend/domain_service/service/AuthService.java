package com.java_backend.domain_service.service;

import com.java_backend.domain_service.dto.request.LoginRequest;
import com.java_backend.domain_service.dto.request.RegisterRequest;
import com.java_backend.domain_service.dto.response.LoginResponse;

public interface AuthService {
    
    void register(RegisterRequest request);
    AuthResult login(LoginRequest request);
    AuthResult refresh(String refreshToken);
    void logout(String refreshToken);

    record AuthResult(
            LoginResponse loginResponse,
            String refreshToken,
            boolean rememberMe
    ) {}

}
