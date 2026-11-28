package com.testadm.app.repository;

import com.testadm.app.entity.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySlugIgnoreCase(String slug);

    Optional<Product> findByExternalId(String externalId);

    boolean existsBySlugIgnoreCase(String slug);

    List<Product> findByCategory_NameIgnoreCaseOrderByIdAsc(String categoryName);

    Page<Product> findByCategory_NameIgnoreCase(String categoryName, Pageable pageable);

    List<Product> findAllByOrderByIdAsc();

    @Query(
            """
            SELECT p FROM Product p
            WHERE (:query IS NULL
                OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(p.category.name) LIKE LOWER(CONCAT('%', :query, '%')))
            """)
    Page<Product> searchAdminProducts(@Param("query") String query, Pageable pageable);

    @Query(
            """
            SELECT p FROM Product p
            WHERE (:query IS NULL
                OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(p.slug) LIKE LOWER(CONCAT('%', :query, '%'))
                OR LOWER(p.category.name) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY COALESCE((SELECT SUM(v.stock) FROM ProductVariant v WHERE v.product = p), 0) ASC, p.id ASC
            """)
    Page<Product> searchAdminProductsOrderByStockAsc(@Param("query") String query, Pageable pageable);
}
