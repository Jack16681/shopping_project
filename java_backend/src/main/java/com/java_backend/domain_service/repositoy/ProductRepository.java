package com.java_backend.domain_service.repositoy;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.Product;

public interface ProductRepository extends MongoRepository<Product, String> {
    
}
