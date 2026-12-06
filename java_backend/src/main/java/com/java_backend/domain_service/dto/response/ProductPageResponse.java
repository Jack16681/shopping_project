package com.java_backend.domain_service.dto.response;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProductPageResponse {
    private List<ProductResponse> items;
    private List<String> categories;
    private List<String> brands;
    private Long totalItems;
    private int page;
    private int size;
    private Integer totalPages;
}
