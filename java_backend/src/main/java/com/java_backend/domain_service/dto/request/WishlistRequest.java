package com.java_backend.domain_service.dto.request;


import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class WishlistRequest {

    @NotBlank(message = "User ID is required")
    private String userId;
    @NotBlank(message = "Product ID is required")
    private String productId;

}
