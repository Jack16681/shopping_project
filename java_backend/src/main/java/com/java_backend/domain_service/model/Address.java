package com.java_backend.domain_service.model;

import lombok.Data;

@Data
public class Address {
    
    private String recipientName;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String contactNumber;

}
