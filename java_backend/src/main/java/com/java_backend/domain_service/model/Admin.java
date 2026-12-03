package com.java_backend.domain_service.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data 
@Document (collection = "admins")
public class Admin {
    @Id
    private String id;
    @Indexed (unique = true)
    private String email;
    private String username;
    private String password;
    private Role role=Role.ADMIN;
    private Instant createdAt;
    private String organization;

}
