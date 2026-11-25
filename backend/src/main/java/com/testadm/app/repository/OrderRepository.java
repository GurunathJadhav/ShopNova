package com.testadm.app.repository;

import com.testadm.app.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByUser_IdOrderByCreatedAtDesc(Long userId);

    List<Order> findByUser_IdOrCustomerEmailIgnoreCaseOrderByCreatedAtDesc(
            Long userId, String customerEmail);
}
