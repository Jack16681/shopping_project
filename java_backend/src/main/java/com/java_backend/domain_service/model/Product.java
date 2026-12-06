package com.java_backend.domain_service.model;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "products")
public class Product {
    @Id
    private String id;

    private String title;
    private String description;
    private String category;

    private Double price;
    private Double discountPercentage;
    private Double rating;

    private Integer stock;
    private List<String> tags;

    private String brand;
    private String sku;

    private Double weight;
    private Dimensions dimensions;

    private String warrantyInformation;
    private String shippingInformation;
    private String availabilityStatus;

    private List<Review> reviews;

    private String returnPolicy;
    private Integer minimumOrderQuantity;

    private Meta meta;

    private List<String> images;
    private String thumbnail;
}
