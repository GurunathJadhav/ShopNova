package com.testadm.app.product;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    public record ProductVariantDto(
            String id,
            String size,
            String color,
            String colorHex,
            double price,
            int stock,
            String imageUrl) {}

    public record ProductReviewDto(
            String id,
            String author,
            int rating,
            String date,
            String title,
            String comment,
            boolean verifiedPurchase) {}

    public record ProductDto(
            String id,
            String slug,
            String name,
            String category,
            double basePrice,
            String description,
            List<String> images,
            List<ProductVariantDto> variants,
            List<ProductReviewDto> reviews) {}

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<?> listProducts(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String category) {
        if (page != null || size != null) {
            int p = page != null ? page : 0;
            int s = size != null ? size : 12;
            return ResponseEntity.ok(productService.getProductsPaged(p, s, category));
        }
        return ResponseEntity.ok(productService.getAllProducts(category));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProductDto> getProductBySlug(@PathVariable String slug) {
        return productService
                .getProductBySlug(slug)
                .map(ResponseEntity::ok)
                .orElseThrow(
                        () ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "Product not found: " + slug));
    }

    @GetMapping("/health-check")
    public Map<String, Object> productStats() {
        return Map.of("count", productService.countProducts());
    }
}
