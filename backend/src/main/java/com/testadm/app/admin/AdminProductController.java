package com.testadm.app.admin;

import com.testadm.app.entity.Category;
import com.testadm.app.entity.Product;
import com.testadm.app.entity.ProductVariant;
import com.testadm.app.product.ProductController.ProductDto;
import com.testadm.app.product.ProductService;
import com.testadm.app.repository.CategoryRepository;
import com.testadm.app.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    public record AdminProductsPageResponse(
            List<ProductDto> content,
            int page,
            int size,
            long totalElements,
            int totalPages) {}

    public record AdminVariantRequest(
            String id,
            String size,
            String color,
            String colorHex,
            Double price,
            Integer stock,
            String imageUrl) {}

    public record AdminProductUpsertRequest(
            String name,
            String slug,
            String category,
            Double basePrice,
            String description,
            List<String> images,
            List<AdminVariantRequest> variants) {}

    public record UpdateVariantStockRequest(Integer stock) {}

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductService productService;

    public AdminProductController(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductService productService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productService = productService;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<AdminProductsPageResponse> listProducts(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "name_asc") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));
        String normalizedQuery = (q != null && !q.isBlank()) ? q.trim() : null;

        Page<Product> result;
        if ("stock_asc".equalsIgnoreCase(sort)) {
            result =
                    productRepository.searchAdminProductsOrderByStockAsc(
                            normalizedQuery, PageRequest.of(safePage, safeSize));
        } else {
            Sort springSort = resolveSort(sort);
            result =
                    productRepository.searchAdminProducts(
                            normalizedQuery, PageRequest.of(safePage, safeSize, springSort));
        }

        List<ProductDto> content =
                result.getContent().stream().map(productService::toDto).toList();

        return ResponseEntity.ok(
                new AdminProductsPageResponse(
                        content,
                        result.getNumber(),
                        result.getSize(),
                        result.getTotalElements(),
                        result.getTotalPages()));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ProductDto> createProduct(
            @RequestBody AdminProductUpsertRequest request) {
        validateProductRequest(request);

        String name = request.name().trim();
        Category category = resolveOrCreateCategory(request.category().trim());
        String slug = ensureUniqueSlug(request.slug() != null && !request.slug().isBlank()
                ? slugify(request.slug())
                : slugify(name), null);

        Product product =
                new Product(
                        "prod-" + UUID.randomUUID().toString().substring(0, 8),
                        slug,
                        name,
                        category,
                        BigDecimal.valueOf(request.basePrice()),
                        request.description() != null ? request.description().trim() : "");

        product.setImages(sanitizeImages(request.images()));

        for (AdminVariantRequest vReq : sanitizeVariants(request.variants(), request.basePrice(), product.getImages())) {
            ProductVariant variant =
                    new ProductVariant(
                            "var-" + UUID.randomUUID().toString().substring(0, 8),
                            vReq.size().trim(),
                            vReq.color().trim(),
                            normalizeHex(vReq.colorHex()),
                            BigDecimal.valueOf(vReq.price()),
                            vReq.stock(),
                            vReq.imageUrl() != null ? vReq.imageUrl().trim() : "");
            product.addVariant(variant);
        }

        Product saved = productRepository.save(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.toDto(saved));
    }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ProductDto> updateProduct(
            @PathVariable String id, @RequestBody AdminProductUpsertRequest request) {
        validateProductRequest(request);

        Product product = findProductByIdOrSlug(id);
        product.setName(request.name().trim());
        if (request.slug() != null && !request.slug().isBlank()) {
            product.setSlug(ensureUniqueSlug(slugify(request.slug()), product.getId()));
        }
        product.setCategory(resolveOrCreateCategory(request.category().trim()));
        product.setBasePrice(BigDecimal.valueOf(request.basePrice()));
        product.setDescription(request.description() != null ? request.description().trim() : "");

        List<String> images = sanitizeImages(request.images());
        product.getImages().clear();
        product.getImages().addAll(images);

        Map<String, ProductVariant> existingByExtId = new LinkedHashMap<>();
        for (ProductVariant existing : product.getVariants()) {
            existingByExtId.put(existing.getExternalId(), existing);
        }

        List<ProductVariant> nextVariants = new ArrayList<>();
        for (AdminVariantRequest vReq : sanitizeVariants(request.variants(), request.basePrice(), images)) {
            ProductVariant existing =
                    (vReq.id() != null && !vReq.id().isBlank())
                            ? existingByExtId.get(vReq.id().trim())
                            : null;
            if (existing != null) {
                existing.setSize(vReq.size().trim());
                existing.setColor(vReq.color().trim());
                existing.setColorHex(normalizeHex(vReq.colorHex()));
                existing.setPrice(BigDecimal.valueOf(vReq.price()));
                existing.setStock(vReq.stock());
                existing.setImageUrl(vReq.imageUrl() != null ? vReq.imageUrl().trim() : "");
                nextVariants.add(existing);
            } else {
                ProductVariant created =
                        new ProductVariant(
                                "var-" + UUID.randomUUID().toString().substring(0, 8),
                                vReq.size().trim(),
                                vReq.color().trim(),
                                normalizeHex(vReq.colorHex()),
                                BigDecimal.valueOf(vReq.price()),
                                vReq.stock(),
                                vReq.imageUrl() != null ? vReq.imageUrl().trim() : "");
                created.setProduct(product);
                nextVariants.add(created);
            }
        }

        product.getVariants().clear();
        product.getVariants().addAll(nextVariants);

        Product saved = productRepository.save(product);
        return ResponseEntity.ok(productService.toDto(saved));
    }

    @PatchMapping("/{id}/variants/{variantId}/stock")
    @Transactional
    public ResponseEntity<ProductDto> updateVariantStock(
            @PathVariable String id,
            @PathVariable String variantId,
            @RequestBody UpdateVariantStockRequest request) {
        if (request == null || request.stock() == null || request.stock() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Stock must be a non-negative integer");
        }

        Product product = findProductByIdOrSlug(id);
        ProductVariant target =
                product.getVariants().stream()
                        .filter(v -> v.getExternalId().equals(variantId))
                        .findFirst()
                        .orElseThrow(
                                () ->
                                        new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Variant not found: " + variantId));

        target.setStock(request.stock());
        Product saved = productRepository.save(product);
        return ResponseEntity.ok(productService.toDto(saved));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        Product product = findProductByIdOrSlug(id);
        productRepository.delete(product);
        return ResponseEntity.noContent().build();
    }

    private Product findProductByIdOrSlug(String idOrSlug) {
        return productRepository
                .findByExternalId(idOrSlug)
                .or(() -> productRepository.findBySlugIgnoreCase(idOrSlug))
                .orElseThrow(
                        () ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "Product not found: " + idOrSlug));
    }

    private Sort resolveSort(String sort) {
        return switch (sort.toLowerCase(Locale.ROOT)) {
            case "name_desc" -> Sort.by(Sort.Direction.DESC, "name");
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "basePrice").and(Sort.by(Sort.Direction.ASC, "id"));
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "basePrice").and(Sort.by(Sort.Direction.ASC, "id"));
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by(Sort.Direction.DESC, "id"));
            default -> Sort.by(Sort.Direction.ASC, "name").and(Sort.by(Sort.Direction.ASC, "id"));
        };
    }

    private void validateProductRequest(AdminProductUpsertRequest request) {
        if (request == null || request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product name is required");
        }
        if (request.category() == null || request.category().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category is required");
        }
        if (request.basePrice() == null || request.basePrice() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Base price must be zero or greater");
        }
        if (request.variants() != null) {
            for (AdminVariantRequest v : request.variants()) {
                if (v.size() == null || v.size().isBlank() || v.color() == null || v.color().isBlank()) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Each variant must specify size and color");
                }
                if (v.price() != null && v.price() < 0) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Variant price must be zero or greater");
                }
                if (v.stock() == null || v.stock() < 0) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Variant stock must be zero or greater");
                }
            }
        }
    }

    private Category resolveOrCreateCategory(String categoryName) {
        return categoryRepository
                .findByNameIgnoreCase(categoryName)
                .orElseGet(
                        () -> {
                            String slug = slugify(categoryName);
                            return categoryRepository
                                    .findBySlug(slug)
                                    .orElseGet(
                                            () ->
                                                    categoryRepository.save(
                                                            new Category(
                                                                    categoryName,
                                                                    slug,
                                                                    categoryName + " collection")));
                        });
    }

    private List<String> sanitizeImages(List<String> images) {
        if (images == null) return List.of();
        return images.stream()
                .filter(img -> img != null && !img.isBlank())
                .map(String::trim)
                .toList();
    }

    private List<AdminVariantRequest> sanitizeVariants(
            List<AdminVariantRequest> variants, double basePrice, List<String> productImages) {
        if (variants == null || variants.isEmpty()) {
            String defaultImg = productImages.isEmpty() ? "" : productImages.get(0);
            return List.of(
                    new AdminVariantRequest(null, "M", "Black", "#111827", basePrice, 10, defaultImg));
        }
        String fallbackImg = productImages.isEmpty() ? "" : productImages.get(0);
        return variants.stream()
                .map(
                        v ->
                                new AdminVariantRequest(
                                        v.id(),
                                        v.size(),
                                        v.color(),
                                        v.colorHex(),
                                        v.price() != null ? v.price() : basePrice,
                                        v.stock(),
                                        (v.imageUrl() != null && !v.imageUrl().isBlank())
                                                ? v.imageUrl()
                                                : fallbackImg))
                .toList();
    }

    private String normalizeHex(String hex) {
        if (hex == null || hex.isBlank()) return "#111827";
        String trimmed = hex.trim();
        return trimmed.startsWith("#") ? trimmed : "#" + trimmed;
    }

    private String slugify(String input) {
        String base =
                input.toLowerCase(Locale.ROOT)
                        .replaceAll("[^a-z0-9]+", "-")
                        .replaceAll("^-+|-+$", "");
        return base.isEmpty() ? "product" : base;
    }

    private String ensureUniqueSlug(String baseSlug, Long currentProductId) {
        String candidate = baseSlug;
        int counter = 1;
        while (true) {
            var existing = productRepository.findBySlugIgnoreCase(candidate);
            if (existing.isEmpty()
                    || (currentProductId != null && existing.get().getId().equals(currentProductId))) {
                return candidate;
            }
            candidate = baseSlug + "-" + counter++;
        }
    }
}
