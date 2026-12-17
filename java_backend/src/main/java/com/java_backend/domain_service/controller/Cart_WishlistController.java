package com.java_backend.domain_service.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.java_backend.domain_service.dto.request.CartRequest;
import com.java_backend.domain_service.dto.request.WishlistRequest;
import com.java_backend.domain_service.dto.response.Prod;
import com.java_backend.domain_service.service.Cart_WishlistService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class Cart_WishlistController {

    private final Cart_WishlistService cartWishlistService;

    @PostMapping("/wishlist/add")
    public ResponseEntity<String> addToWishlist(@Valid @RequestBody WishlistRequest request){
        cartWishlistService.addToWishlist(request);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body("Item added to wishlist");
    } 

    @PostMapping("/cart/add")
    public ResponseEntity<String> addToCart(@Valid @RequestBody CartRequest request){
        cartWishlistService.addToCart(request);
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body("Item added to cart");
    }

    @GetMapping("/cart/get/{userId}")
    public ResponseEntity<List<Prod>> getCart(@PathVariable String userId){
        List<Prod> items = cartWishlistService.getCart(userId);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(items);
    }

    @DeleteMapping("/cart/delete/{userId}")
    public ResponseEntity<String> deleteCart(@PathVariable String userId) {
        cartWishlistService.deleteCart(userId);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body("Cart deleted successfully");
    }

    @PutMapping("cart/update/{userId}")
    public ResponseEntity<List<Prod>> updateCart(@PathVariable String userId, @RequestBody List<Prod> prod) {
        List<Prod> items = cartWishlistService.updateCart(userId,prod);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(items);
    }

    @GetMapping("wishlist/get/{userId}")
    public ResponseEntity<List<String>> getWishlist(@PathVariable String userId) {
        List<String> ids = cartWishlistService.getWishList(userId);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body(ids);
    }

    @DeleteMapping("wishlist/delete/{userId}")
    public ResponseEntity<String> deleteWishList(@PathVariable String userId,@RequestBody List<String> productIds) {
        cartWishlistService.deleteWishListItem(userId, productIds);
        return ResponseEntity
            .status(HttpStatus.OK)
            .body("Items delted from Wishlist");
    }
    
}
