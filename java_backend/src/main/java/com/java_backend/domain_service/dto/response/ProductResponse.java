package com.java_backend.domain_service.dto.response;
import java.util.List;
import lombok.Data;

@Data 
public class ProductResponse {
     private String id;
    private String title;
    private String description;

    private String brand;
    private String category;
    private List<String> tags;

    private Double price;
    private Double discountPercentage;
    private Double rating;

    private Integer stock;
    private String availabilityStatus;

    private List<String> images;
    private String thumbnail;

    private List<ReviewDto> reviews;

    @Data
    public static class ReviewDto {

        private Integer rating;
        private String comment;
        private String reviewerName;
    }
}
