package com.java_backend.domain_service.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.java_backend.domain_service.model.User;
import com.java_backend.domain_service.repositoy.UserRepository;
import com.java_backend.domain_service.util.BloomFilter;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class BloomFilterInitializer implements ApplicationRunner {
    
    private final UserRepository userRepository;
    private final BloomFilter bloomFilter;

    @Override
    public void run(ApplicationArguments args) {

        Iterable<User> users = userRepository.findAll();

        for (User user : users) {
            bloomFilter.add(user.getUsername());
        }

        System.out.println("Bloom filter initialized with existing usernames.");
    }

}
