package com.java_backend.domain_service.service;

import java.util.List;

import com.java_backend.domain_service.dto.request.OrderRequest;
import com.java_backend.domain_service.model.Order;

public interface OrderService {

    public String addOrder (OrderRequest orderRequest);
    public List<Order> getOrder (String userId);

}
