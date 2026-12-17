package com.java_backend.domain_service.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "orders")
@CompoundIndex(
    name = "ix_orders_user_placed_at",
    def = "{'userId': 1, 'placedAt': -1}"
)
public class Order {
    
    @Id
    private String id;
    private String userId;
    private String useerEmail;
    private Status status;
    private List<Items> items;
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal discount;
    private BigDecimal tax;
    private BigDecimal platformFee;
    private BigDecimal total;
    private Address shippingAddress;
    private Instant placedAt;


}
