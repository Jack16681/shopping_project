package com.java_backend.domain_service.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.java_backend.domain_service.dto.response.ProductResponse;
import com.java_backend.domain_service.service.ProductService;

import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping ("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private static final int MAX_PAGE_SIZE = 60;

    @GetMapping ("/getall")
    public ResponseEntity<List<ProductResponse>> getAllProducts(@RequestParam(required = false) String category,
                                                                 @RequestParam(required = false) String brand,
                                                                 @RequestParam(required = false) BigDecimal minPrice,
                                                                 @RequestParam(required = false) BigDecimal maxPrice) {
        List<ProductResponse> products = productService.getAllProducts(category, brand, minPrice, maxPrice);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/browse")
    public ResponseEntity<?> browseProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "60") int size,
            @RequestParam(defaultValue = "true") boolean includeTotal,
            @RequestParam(defaultValue = "true") boolean includeFacets) {
        if (page < 0 || size < 1 || size > MAX_PAGE_SIZE) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Page must be non-negative and size must be between 1 and 60."));
        }
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice)>0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "minPrice cannot be greater than maxPrice."));
        }
        if (!"featured".equals(sort) && !"price-low".equals(sort)
                && !"price-high".equals(sort) && !"rating".equals(sort)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unsupported product sort."));
        }
        return ResponseEntity.ok(
                productService.browseProducts(
                        category, brand, minPrice, maxPrice, q, sort, page, size, includeTotal, includeFacets));
    }

    @GetMapping ("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable String id) {
        ProductResponse product = productService.getProductById(id);
        return ResponseEntity.ok(product);
    }
    
}
