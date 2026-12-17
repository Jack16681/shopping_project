package com.java_backend.domain_service.service;

import java.util.List;

import com.java_backend.domain_service.dto.request.CartRequest;
import com.java_backend.domain_service.dto.request.WishlistRequest;
import com.java_backend.domain_service.dto.response.Prod;

public interface Cart_WishlistService {

    void addToCart(CartRequest request);
    void addToWishlist(WishlistRequest request);
    List<Prod> getCart(String userId);
    void deleteCart(String userId);
    List<Prod> updateCart(String userId,List<Prod> prod);
    List<String> getWishList(String userId);
    void deleteWishListItem(String userId,List<String> productIds);
    
}
