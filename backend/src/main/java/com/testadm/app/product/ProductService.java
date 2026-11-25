package com.testadm.app.product;

import com.testadm.app.entity.Product;
import com.testadm.app.entity.ProductVariant;
import com.testadm.app.entity.Review;
import com.testadm.app.product.ProductController.ProductDto;
import com.testadm.app.product.ProductController.ProductReviewDto;
import com.testadm.app.product.ProductController.ProductVariantDto;
import com.testadm.app.repository.ProductRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getAllProducts(String category) {
        List<Product> products =
                (category != null && !category.isBlank())
                        ? productRepository.findByCategory_NameIgnoreCaseOrderByIdAsc(category.trim())
                        : productRepository.findAllByOrderByIdAsc();
        return products.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> getProductsPaged(int page, int size, String category) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "id"));
        Page<Product> productPage =
                (category != null && !category.isBlank())
                        ? productRepository.findByCategory_NameIgnoreCase(category.trim(), pageable)
                        : productRepository.findAll(pageable);
        return productPage.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Optional<ProductDto> getProductBySlug(String slug) {
        return productRepository.findBySlugIgnoreCase(slug).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public long countProducts() {
        return productRepository.count();
    }

    private ProductDto toDto(Product product) {
        List<String> images = List.copyOf(product.getImages());
        List<ProductVariantDto> variants =
                product.getVariants().stream().map(this::toVariantDto).toList();
        List<ProductReviewDto> reviews =
                product.getReviews().stream().map(this::toReviewDto).toList();

        return new ProductDto(
                product.getExternalId(),
                product.getSlug(),
                product.getName(),
                product.getCategory().getName(),
                product.getBasePrice().doubleValue(),
                product.getDescription(),
                images,
                variants,
                reviews);
    }

    private ProductVariantDto toVariantDto(ProductVariant v) {
        return new ProductVariantDto(
                v.getExternalId(),
                v.getSize(),
                v.getColor(),
                v.getColorHex(),
                v.getPrice().doubleValue(),
                v.getStock(),
                v.getImageUrl());
    }

    private ProductReviewDto toReviewDto(Review r) {
        return new ProductReviewDto(
                r.getExternalId(),
                r.getAuthorName(),
                r.getRating(),
                r.getReviewDate(),
                r.getTitle(),
                r.getComment(),
                r.isVerifiedPurchase());
    }
}
