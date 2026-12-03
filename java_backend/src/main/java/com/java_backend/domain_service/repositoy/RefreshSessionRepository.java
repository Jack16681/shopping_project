
package com.java_backend.domain_service.repositoy;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.java_backend.domain_service.model.RefreshSession;

public interface RefreshSessionRepository
        extends MongoRepository<RefreshSession, String> {

    Optional<RefreshSession> findByTokenHash(String tokenHash);

    void deleteAllByUserId(String userId);
}
