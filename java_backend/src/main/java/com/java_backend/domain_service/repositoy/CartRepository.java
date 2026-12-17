package com.java_backend.domain_service.repositoy;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.Cart;

public interface CartRepository extends MongoRepository<Cart, String> {
 
    Optional<Cart> findByUserId(String userId);
    
}
