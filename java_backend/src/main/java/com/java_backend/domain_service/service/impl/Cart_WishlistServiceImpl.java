package com.java_backend.domain_service.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.java_backend.domain_service.dto.request.CartRequest;
import com.java_backend.domain_service.dto.response.Prod;
import com.java_backend.domain_service.dto.request.WishlistRequest;
import com.java_backend.domain_service.model.Cart;
import com.java_backend.domain_service.model.Cart.CartItem;
import com.java_backend.domain_service.model.Wishlist;
import com.java_backend.domain_service.repositoy.CartRepository;
import com.java_backend.domain_service.repositoy.WishlistRepository;
import com.java_backend.domain_service.service.Cart_WishlistService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class Cart_WishlistServiceImpl implements Cart_WishlistService {

    private final WishlistRepository wishlistRepository;
    private final CartRepository cartRepository;
    private final ModelMapper modelMapper;

    @Override
    public void addToCart(CartRequest request) {
        if(request.getUserId() == null || request.getItems() == null) {
            throw new IllegalArgumentException("User ID and/or Cart Items must not be null");
        }

        Cart cart = cartRepository.findByUserId(request.getUserId())
        .orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUserId(request.getUserId());
            newCart.setItems(new ArrayList<>());
            return newCart;
        });
        
        List<Cart.CartItem> cartProducts = cart.getItems() == null
            ? new ArrayList<>()
            : cart.getItems();

         cartProducts.stream()
            .filter(item -> Objects.equals(
                item.getProductId(),
                request.getItems().getProductId()
            ))
            .findFirst()
            .ifPresentOrElse(
                item -> item.setQuantity(
                    item.getQuantity() + request.getItems().getQuantity()
                ),
                () -> {
                    Cart.CartItem newItem = new Cart.CartItem();
                    newItem.setProductId(request.getItems().getProductId());
                    newItem.setQuantity(request.getItems().getQuantity());
                    cartProducts.add(newItem);
                }
            );

        cart.setItems(cartProducts);
        cartRepository.save(cart);
    }

    @Override
    public void addToWishlist(WishlistRequest request) {
        if(request.getUserId() == null || request.getProductId() == null) {
            throw new IllegalArgumentException("User ID and/or Product ID must not be null");
        }

        Wishlist wishlist = wishlistRepository
        .findByUserId(request.getUserId())
        .orElseGet(() -> {
            Wishlist newWishlist = new Wishlist();
            newWishlist.setUserId(request.getUserId());
            newWishlist.setProductId(new ArrayList<>());
            return newWishlist;
        });
        
        List<String> productList = wishlist.getProductId();

        if(productList == null) {
            productList = new java.util.ArrayList<>();
        }

        if(productList.contains(request.getProductId())){
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, 
                "Product already exists in the wishlist"
            );
        }
        productList.add(request.getProductId());
        wishlist.setProductId(productList);
        wishlistRepository.save(wishlist);
    }

    @Override
    public List<Prod> getCart(String userId) {
        if(userId == null){
            throw new IllegalArgumentException("User ID must not be null");
        }
        Optional<Cart> opt = cartRepository.findByUserId(userId);
        Cart cart = opt.orElseThrow(()-> new IllegalArgumentException("Cart not found"));

        return cart.getItems().stream().map(i -> modelMapper.map(i, Prod.class)).toList();
    }

    @Override
    public void deleteCart(String userId) {
        if(userId == null){
            throw new IllegalArgumentException("User ID must not be null");
        }
        Optional<Cart> opt = cartRepository.findByUserId(userId);
        Cart cart = opt.orElseThrow(()-> new IllegalArgumentException("Cart not found"));
        cartRepository.delete(cart);
    }

    @Override
    public List<Prod> updateCart(String userId, List<Prod> prod) {

        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException("User ID is required");
        }

        if (prod == null || prod.isEmpty()) {
            throw new IllegalArgumentException("Update items cannot be empty");
        }

        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Cart not found"));

        List<CartItem> cartProd = cart.getItems();

        if (cartProd == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Cart has no items");
        }

    // Validate all requested products first
        for (Prod requested : prod) {

            if (requested.getProductId() == null ||
                    requested.getProductId().isBlank()) {
                throw new IllegalArgumentException("Product ID is required");
            }

            if (requested.getQuantity() == null ||
                    requested.getQuantity() < 0) {
                throw new IllegalArgumentException("Invalid quantity");
            }

            long count = prod.stream()
                .filter(p -> Objects.equals(
                        p.getProductId(), requested.getProductId()))
                .count();

            if (count > 1) {
                throw new IllegalArgumentException(
                    "Duplicate product ID in request: " + requested.getProductId());
            }

            boolean exists = cartProd.stream()
                .anyMatch(item -> Objects.equals(
                        item.getProductId(), requested.getProductId()));

            if (!exists) {
                throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found in cart: " + requested.getProductId());
            }
        }

        // Update or remove products
        for (Prod requested : prod) {

            Optional<CartItem> existing = cartProd.stream()
                .filter(item -> Objects.equals(
                        item.getProductId(), requested.getProductId()))
                .findFirst();

            CartItem item = existing.get();

            if (requested.getQuantity() == 0) {
                cartProd.remove(item);
            } else {
                item.setQuantity(requested.getQuantity());
            }
        }

        cart.setItems(cartProd);
        cartRepository.save(cart);

        return cartProd.stream()
            .map(item -> modelMapper.map(item, Prod.class))
            .toList();
    }

    @Override
    public List<String> getWishList(String userId) {
        if(userId==null) {
            throw new IllegalArgumentException("User ID is required");
        }
        Optional<Wishlist> opt = wishlistRepository.findByUserId(userId);
        Wishlist wishlist = opt.orElseThrow(()-> new IllegalArgumentException("Wishlist not found"));

        return wishlist.getProductId().stream().toList();
    }

    @Override
    public void deleteWishListItem(String userId,List<String> productIds) {
        if(userId==null) {
            throw new IllegalArgumentException("User ID is required");
        }
        Optional<Wishlist> opt = wishlistRepository.findByUserId(userId);
        Wishlist wishlist = opt.orElseThrow(()-> new IllegalArgumentException("Wishlist not found"));
        List<String> productList = wishlist.getProductId();
        for(String s : productIds) {
            productList.remove(s);
        }
        wishlist.setProductId(productList);
        wishlistRepository.save(wishlist);
    }


    
    
}
