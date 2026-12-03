package com.java_backend.domain_service.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor 
@NoArgsConstructor 
public class AuthResponse {
    
    private String accessToken;
    private String tokenType;
    private long expiresIn;

}
