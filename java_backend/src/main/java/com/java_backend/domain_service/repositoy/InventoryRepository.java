package com.java_backend.domain_service.repositoy;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.Inventory;

public interface InventoryRepository extends  MongoRepository<Inventory, String> {

    Double findQuantityByProductId(String productId);
    Optional<Inventory> findByProductId(String productId);

}
