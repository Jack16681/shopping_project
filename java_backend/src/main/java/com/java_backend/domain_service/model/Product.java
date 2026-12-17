package com.java_backend.domain_service.model;
import java.math.BigDecimal;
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

    private BigDecimal price;
    private BigDecimal discountPercentage;
    private BigDecimal rating;

    private BigDecimal stock;
    private List<String> tags;

    private String brand;
    private String sku;

    private BigDecimal weight;
    private Dimensions dimensions;

    private String warrantyInformation;
    private String shippingInformation;
    private String availabilityStatus;

    private List<Review> reviews;

    private String returnPolicy;
    private BigDecimal minimumOrderQuantity;

    private Meta meta;

    private List<String> images;
    private String thumbnail;
}
