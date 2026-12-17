package com.java_backend.domain_service.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "inventory")
public class Inventory {
    
    @Id
    private String id;
    private String productId;
    private Double quantity;
    private Instant updatedAt;

}
