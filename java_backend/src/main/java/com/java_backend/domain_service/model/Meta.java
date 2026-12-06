package com.java_backend.domain_service.model;
import java.time.Instant;
import lombok.Data;

@Data 
public class Meta {
    private Instant createdAt;
    private Instant updatedAt;
    private String barcode;
    private String qrCode;
}
