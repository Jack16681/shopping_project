package com.java_backend.domain_service.model;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "carts")
public class Cart {
    
    @Id
    private String id;
    @Indexed(unique = true)
    private String userId;
    private List<CartItem> items;

    
    @Data
    public static class CartItem {

        @Indexed(unique = true)
        private String productId;
        private Integer quantity=1;

    }

}
