package com.java_backend.domain_service.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.java_backend.domain_service.dto.request.OrderRequest;
import com.java_backend.domain_service.model.Order;
import com.java_backend.domain_service.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {
    
    private final OrderService orderService;

    @PostMapping("/add")
    public ResponseEntity<String> addOrder(@Valid @RequestBody OrderRequest orderRequest) {
        String msg = orderService.addOrder(orderRequest);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body("Order placed with order id "+msg);
    }

    @GetMapping("/get/{userId}")
    public ResponseEntity<List<Order>> getOrder(@PathVariable String userId) {
        List<Order> order = orderService.getOrder(userId);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(order);
    }

}
