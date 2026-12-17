package com.java_backend.domain_service.repositoy;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.Order;

public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByUserIdOrderByPlacedAtDesc(String userId);
}
