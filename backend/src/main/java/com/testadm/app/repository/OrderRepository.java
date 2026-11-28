package com.testadm.app.repository;

import com.testadm.app.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByUser_IdOrderByCreatedAtDesc(Long userId);

    List<Order> findByUser_IdOrCustomerEmailIgnoreCaseOrderByCreatedAtDesc(
            Long userId, String customerEmail);

    @Query(
            """
            SELECT o FROM Order o
            WHERE (:status IS NULL OR UPPER(o.status) = UPPER(:status))
              AND (:query IS NULL
                   OR LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(o.customerEmail) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY o.createdAt DESC
            """)
    Page<Order> searchAdminOrders(
            @Param("status") String status, @Param("query") String query, Pageable pageable);
}
