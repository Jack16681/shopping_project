package com.java_backend.domain_service.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data 
public class LoginRequest {
    
    @NotBlank (message = "Email or username is required")
    private String identifier;

    @NotBlank (message = "Password is required")
    @Size (min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    private String password;

    private boolean rememberMe = false;
}
