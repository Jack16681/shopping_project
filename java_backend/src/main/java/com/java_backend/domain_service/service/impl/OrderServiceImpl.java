package com.java_backend.domain_service.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.java_backend.domain_service.dto.request.OrderRequest;
import com.java_backend.domain_service.model.Inventory;
import com.java_backend.domain_service.model.Items;
import com.java_backend.domain_service.model.Order;
import com.java_backend.domain_service.model.Status;
import com.java_backend.domain_service.model.Product;
import com.java_backend.domain_service.repositoy.InventoryRepository;
import com.java_backend.domain_service.repositoy.OrderRepository;
import com.java_backend.domain_service.repositoy.ProductRepository;
import com.java_backend.domain_service.service.OrderService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final BigDecimal PLATFORM_FEE = BigDecimal.valueOf(5.00);
    private static final BigDecimal SHIPPING_FEE = BigDecimal.valueOf(10.00);
    private static final BigDecimal TAX_RATE = BigDecimal.valueOf(0.08);

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    
    @Override
    public String addOrder(OrderRequest orderRequest) {
        if(orderRequest.getUserId() == null || orderRequest.getProd() == null || orderRequest.getShippingAddress() == null){
            throw new IllegalArgumentException("User ID, Product, Address must not be null");
        }

        List<Items> orderItems = buildOrderItems(orderRequest.getProd());
        BigDecimal subtotal = calculateSubTotal(orderItems);
        BigDecimal discount = calculateDiscount(subtotal);
        BigDecimal shippingFee = subtotal.compareTo(BigDecimal.valueOf(1000)) >= 0 ? BigDecimal.ZERO : SHIPPING_FEE;
        BigDecimal tax = calculateTax(subtotal, discount, shippingFee);


        Order order = new Order();
        order.setUserId(orderRequest.getUserId());
        order.setStatus(Status.CONFIRMED);
        order.setItems(orderItems);
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setDiscount(discount);
        order.setTax(tax);
        order.setPlatformFee(PLATFORM_FEE);
        order.setTotal(subtotal
                    .add(shippingFee)
                    .subtract(discount)
                    .add(tax)
                    .add(PLATFORM_FEE)
                );
        order.setShippingAddress(orderRequest.getShippingAddress());
        order.setPlacedAt(Instant.now());

        orderRepository.save(order);
        return order.getId();
    }

    private List<Items> buildOrderItems(List<OrderRequest.Prod> orpList) {
        
        List<Items> itemsList = new ArrayList<>();

        for(OrderRequest.Prod orp : orpList){

            if (orp.getProductId() == null || orp.getProductId().isBlank()) {
                throw new IllegalArgumentException("Product ID is required");
            }

            if (orp.getQuantity() == null || orp.getQuantity() <= 0) {
                throw new IllegalArgumentException("Quantity must be greater than zero");
            }

            Optional<Product> opt = productRepository.findById(orp.getProductId());
            Product product = opt.orElseThrow(() -> new IllegalArgumentException("Product with ID " + orp.getProductId() + " not found"));

            Inventory inventory = inventoryRepository.findByProductId(orp.getProductId()).orElseThrow(() -> new IllegalArgumentException("Inventory not found"));

            Double availableQuantity = inventory.getQuantity();

            if (availableQuantity == null || availableQuantity < orp.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock");
            }

            inventory.setQuantity(availableQuantity-orp.getQuantity());
            inventoryRepository.save(inventory);

            Items items = new Items();
            items.setProductId(orp.getProductId());
            items.setTitle(product.getTitle());
            items.setSku(product.getSku());
            items.setQuantity(orp.getQuantity());
            items.setUnitPrice(product.getPrice());
            items.setLineTotal(product.getPrice().multiply(BigDecimal.valueOf(orp.getQuantity())));

            itemsList.add(items);
        }

        return itemsList;
    }

    private BigDecimal calculateSubTotal(List<Items> orderItems) {

        BigDecimal subTotal = BigDecimal.ZERO;
        if(orderItems == null || orderItems.isEmpty()) {
            throw new IllegalStateException("Order List cant be Empty");
        }
        for(Items i : orderItems) {
            subTotal = subTotal.add(i.getLineTotal());
        }
        return subTotal;
    }

    private BigDecimal calculateDiscount(BigDecimal subTotal) {
        if(subTotal.compareTo(BigDecimal.valueOf(5000)) > 0) {
            return subTotal.multiply(BigDecimal.valueOf(0.20)).setScale(2,RoundingMode.HALF_UP);
        }
        else if(subTotal.compareTo(BigDecimal.valueOf(3000)) > 0) {
            return subTotal.multiply(BigDecimal.valueOf(0.15)).setScale(2,RoundingMode.HALF_UP);
        }
        else if(subTotal.compareTo(BigDecimal.valueOf(2000)) > 0) {
            return subTotal.multiply(BigDecimal.valueOf(0.10)).setScale(2,RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO;
    }

    private BigDecimal calculateTax(
        BigDecimal subTotal,
        BigDecimal discount,
        BigDecimal shippingFee) {

    BigDecimal taxableAmount = subTotal
            .subtract(discount)
            .add(shippingFee)
            .add(PLATFORM_FEE);

    return taxableAmount
            .multiply(TAX_RATE)
            .setScale(2, RoundingMode.HALF_UP);
}

    @Override
    public List<Order> getOrder(String userId) {
        if(userId == null) {
            throw new IllegalArgumentException("User ID is required");
        }
        List<Order> order = orderRepository.findByUserIdOrderByPlacedAtDesc(userId);
        return order;
    }

    
}
