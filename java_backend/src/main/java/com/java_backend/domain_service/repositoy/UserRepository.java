package com.java_backend.domain_service.repositoy;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.java_backend.domain_service.model.User;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmailOrUsername(
        String email,
        String username
    );

    Optional<User> findByUsername(String username);
    
}
