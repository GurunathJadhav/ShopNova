package com.testadm.app.repository;

import com.testadm.app.entity.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySlugIgnoreCase(String slug);

    List<Product> findByCategory_NameIgnoreCaseOrderByIdAsc(String categoryName);

    Page<Product> findByCategory_NameIgnoreCase(String categoryName, Pageable pageable);

    List<Product> findAllByOrderByIdAsc();
}
