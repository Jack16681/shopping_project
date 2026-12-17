package com.java_backend.domain_service.dto.request;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CartRequest {

    @NotBlank(message = "User ID is required")
    private String userId;
    private CartItem items;

    @Data
    public static class CartItem {
        @NotBlank(message = "Product ID is required")
        private String productId;
        @NotBlank
        private Integer quantity=1;
    }

}
