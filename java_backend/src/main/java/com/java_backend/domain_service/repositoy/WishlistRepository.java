package com.java_backend.domain_service.repositoy;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.Wishlist;

public interface WishlistRepository extends MongoRepository<Wishlist, String> {
    
    Optional<Wishlist> findByUserId(String userId);

}
