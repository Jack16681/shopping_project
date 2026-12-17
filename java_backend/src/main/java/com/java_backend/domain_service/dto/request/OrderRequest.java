package com.java_backend.domain_service.dto.request;

import java.util.List;

import com.java_backend.domain_service.model.Address;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OrderRequest {
    
    @NotBlank(message = "User ID is required")
    private String userId;
    private List<Prod> prod;
    private Address shippingAddress;

    @Data
    public static class Prod {
        String productId;
        Integer quantity;
    }
}
