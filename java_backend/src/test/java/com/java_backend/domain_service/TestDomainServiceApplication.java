package com.java_backend.domain_service;

import org.springframework.boot.SpringApplication;

public class TestDomainServiceApplication {

	public static void main(String[] args) {
		SpringApplication.from(DomainServiceApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
