package com.java_backend.domain_service.service;

import java.math.BigDecimal;
import java.util.List;

import com.java_backend.domain_service.dto.response.ProductResponse;
import com.java_backend.domain_service.dto.response.ProductPageResponse;

public interface ProductService {
    List<ProductResponse> getAllProducts(String category, String brand, BigDecimal minPrice, BigDecimal maxPrice);
    ProductPageResponse browseProducts(String category, String brand, BigDecimal minPrice, BigDecimal maxPrice,
                                       String query, String sort, int page, int size,
                                       boolean includeTotal, boolean includeFacets);
    ProductResponse getProductById(String id);
} 