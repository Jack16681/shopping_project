package com.java_backend.domain_service.model;
import java.time.Instant;
import lombok.Data;

@Data 
public class Review {
    private Integer rating;
    private String comment;
    private Instant date;
    private String reviewerName;
    private String reviewerEmail;
}
