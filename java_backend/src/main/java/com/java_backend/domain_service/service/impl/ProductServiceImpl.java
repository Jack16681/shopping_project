package com.java_backend.domain_service.service.impl;

import java.math.BigDecimal;
import java.util.List;
import java.util.regex.Pattern;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

import com.java_backend.domain_service.dto.response.ProductPageResponse;
import com.java_backend.domain_service.dto.response.ProductResponse;
import com.java_backend.domain_service.model.Product;
import com.java_backend.domain_service.repositoy.ProductRepository;
import com.java_backend.domain_service.service.ProductService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor 
@Service 
public class ProductServiceImpl implements ProductService {
 
    private final ProductRepository productRepository;
    private final ModelMapper modelMapper;
    private final MongoTemplate mongoTemplate;
    
    @Override
    public List<ProductResponse> getAllProducts(String category, String brand, BigDecimal minPrice, BigDecimal maxPrice) {
        if(productRepository == null) {
            throw new IllegalStateException("ProductRepository is not initialized");
        }
        if(category != null) {
            return productRepository.findAll().stream()
                    .filter(product -> category.equals(product.getCategory()))
                    .map(product -> modelMapper.map(product, ProductResponse.class))
                    .toList();
        }
        if(brand != null) {
            return productRepository.findAll().stream()
                    .filter(product -> brand.equals(product.getBrand()))
                    .map(product -> modelMapper.map(product, ProductResponse.class))
                    .toList();
        }
        if(minPrice != null) {
            return productRepository.findAll().stream()
                    .filter(product -> product.getPrice().compareTo(minPrice) >= 0 && product.getPrice().compareTo(maxPrice) <= 0)
                    .map(product -> modelMapper.map(product, ProductResponse.class))
                    .toList();
        }
        if(maxPrice != null) {
            return productRepository.findAll().stream()
                    .filter(product -> product.getPrice().compareTo(maxPrice) <= 0)
                    .map(product -> modelMapper.map(product, ProductResponse.class))
                    .toList();
        }
        return productRepository.findAll().stream().map(product -> modelMapper.map(product, ProductResponse.class)).toList();
    }

    @Override
    public ProductPageResponse browseProducts(String category, String brand, BigDecimal minPrice, BigDecimal maxPrice,
                                              String query, String sort, int page, int size,
                                              boolean includeTotal, boolean includeFacets) {
        List<Criteria> filters = new java.util.ArrayList<>();

        if (category != null && !category.isBlank()) {
            filters.add(Criteria.where("category").is(category));
        }
        if (brand != null && !brand.isBlank()) {
            filters.add(Criteria.where("brand").is(brand));
        }
        if (minPrice != null || maxPrice != null) {
            Criteria priceCriteria = Criteria.where("price");
            if (minPrice != null) priceCriteria.gte(minPrice);
            if (maxPrice != null) priceCriteria.lte(maxPrice);
            filters.add(priceCriteria);
        }
        if (query != null && !query.isBlank()) {
            Pattern searchPattern = Pattern.compile(Pattern.quote(query.trim()), Pattern.CASE_INSENSITIVE);
            filters.add(new Criteria().orOperator(
                    Criteria.where("title").regex(searchPattern),
                    Criteria.where("brand").regex(searchPattern),
                    Criteria.where("category").regex(searchPattern),
                    Criteria.where("description").regex(searchPattern),
                    Criteria.where("tags").regex(searchPattern)));
        }

        Query filterQuery = filters.isEmpty()
                ? new Query()
                : new Query(new Criteria().andOperator(filters.toArray(new Criteria[0])));
        Long totalItems = includeTotal ? mongoTemplate.count(filterQuery, Product.class) : null;
        Query pageQuery = Query.of(filterQuery)
                .with(getProductSort(sort))
                .skip((long) page * size)
                .limit(size);

        List<ProductResponse> items = mongoTemplate.find(pageQuery, Product.class).stream()
                .map(product -> modelMapper.map(product, ProductResponse.class))
                .toList();
        List<String> categories = includeFacets ? mongoTemplate.query(Product.class)
                .distinct("category")
                .as(String.class)
                .all()
                .stream()
                .filter(value -> value != null && !value.isBlank())
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList() : List.of();
        List<String> brands = includeFacets ? mongoTemplate.query(Product.class)
                .distinct("brand")
                .as(String.class)
                .all()
                .stream()
                .filter(value -> value != null && !value.isBlank())
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList() : List.of();

        Integer totalPages = totalItems == null
                ? null
                : totalItems == 0 ? 0 : (int) Math.ceil((double) totalItems / size);
        return new ProductPageResponse(items, categories, brands, totalItems, page, size, totalPages);
    }

    private Sort getProductSort(String sort) {
        return switch (sort) {
            case "price-low" -> Sort.by(Sort.Order.asc("price"), Sort.Order.asc("_id"));
            case "price-high" -> Sort.by(Sort.Order.desc("price"), Sort.Order.asc("_id"));
            case "rating" -> Sort.by(Sort.Order.desc("rating"), Sort.Order.asc("_id"));
            case "featured" -> Sort.by(Sort.Order.asc("_id"));
            default -> throw new IllegalArgumentException("Unsupported product sort: " + sort);
        };
    }

    @Override
    public ProductResponse getProductById(String id) {
        if(productRepository == null) {
            throw new IllegalStateException("ProductRepository is not initialized");
        }
        Product product = productRepository.findById(id).orElseThrow(()-> new IllegalStateException("Product with given id not present"));
        ProductResponse productResponse = modelMapper.map(product, ProductResponse.class);
        return productResponse;
    }
    
}
