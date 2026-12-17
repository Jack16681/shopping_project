package com.java_backend.domain_service.model;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class Items {

    private String productId;
    private String title;
    private String sku;
    private Integer quantity=1;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;

}
