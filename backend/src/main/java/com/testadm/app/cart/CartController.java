package com.testadm.app.cart;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    public record CartItemDto(
            String productId,
            String slug,
            String name,
            String variantId,
            String size,
            String color,
            double price,
            int quantity,
            String imageUrl) {}

    public record CartStateDto(List<CartItemDto> items, String promoCode) {}

    public record PromoRequestDto(String code, double subtotal) {}

    private final Map<String, CartStateDto> carts = new ConcurrentHashMap<>();

    @GetMapping
    public ResponseEntity<CartStateDto> getCart(
            @RequestHeader(value = "X-User-Id", defaultValue = "guest") String userId) {
        CartStateDto state = carts.getOrDefault(userId, new CartStateDto(List.of(), null));
        return ResponseEntity.ok(state);
    }

    @PutMapping
    public ResponseEntity<CartStateDto> saveCart(
            @RequestHeader(value = "X-User-Id", defaultValue = "guest") String userId,
            @RequestBody CartStateDto payload) {
        List<CartItemDto> items = payload.items() != null ? payload.items() : List.of();
        CartStateDto saved = new CartStateDto(items, payload.promoCode());
        carts.put(userId, saved);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/promo")
    public ResponseEntity<Map<String, Object>> validatePromo(@RequestBody PromoRequestDto request) {
        String code = request.code() == null ? "" : request.code().trim().toUpperCase();
        double subtotal = Math.max(0, request.subtotal());

        return switch (code) {
            case "ATELIER10" -> ResponseEntity.ok(
                    Map.of(
                            "valid", true,
                            "code", "ATELIER10",
                            "description", "10% off your order",
                            "discountAmount", Math.round(subtotal * 0.10 * 100.0) / 100.0));
            case "WELCOME15" -> ResponseEntity.ok(
                    Map.of(
                            "valid", true,
                            "code", "WELCOME15",
                            "description", "15% off welcome offer",
                            "discountAmount", Math.round(subtotal * 0.15 * 100.0) / 100.0));
            case "SAVE20" -> {
                if (subtotal < 100.0) {
                    yield ResponseEntity.badRequest()
                            .body(
                                    Map.of(
                                            "valid",
                                            false,
                                            "error",
                                            "Minimum $100.00 subtotal required for SAVE20."));
                }
                yield ResponseEntity.ok(
                        Map.of(
                                "valid", true,
                                "code", "SAVE20",
                                "description", "$20 off orders $100+",
                                "discountAmount", Math.min(20.0, subtotal)));
            }
            default -> ResponseEntity.badRequest()
                    .body(
                            Map.of(
                                    "valid",
                                    false,
                                    "error",
                                    "Invalid promo code. Try ATELIER10 or WELCOME15."));
        };
    }
}
