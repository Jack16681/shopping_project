package com.java_backend.domain_service.model;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "wishlists")
public class Wishlist {

    @Id
    private String id;
    @Indexed(unique = true)
    private String userId;
    private List<String> productId;
    
}
