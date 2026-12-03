package com.java_backend.domain_service.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "refresh_sessions")
public class RefreshSession {

    @Id
    private String id;

    @Indexed
    private String userId;

    @Indexed(unique = true)
    private String tokenHash;

    private Instant createdAt;

    @Indexed(expireAfter = "90s")
    private Instant expiresAt;

    private boolean revoked = false;

    private boolean rememberMe = false;
}