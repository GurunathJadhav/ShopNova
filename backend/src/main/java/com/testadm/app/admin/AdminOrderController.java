package com.testadm.app.admin;

import com.testadm.app.entity.Order;
import com.testadm.app.payment.PaymentController;
import com.testadm.app.payment.PaymentController.OrderConfirmationDto;
import com.testadm.app.repository.OrderRepository;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private static final Set<String> VALID_STATUSES =
            Set.of("PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED");

    public record AdminOrdersPageResponse(
            List<OrderConfirmationDto> content,
            int page,
            int size,
            long totalElements,
            int totalPages) {}

    public record UpdateOrderStatusRequest(String status) {}

    private final OrderRepository orderRepository;

    public AdminOrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<AdminOrdersPageResponse> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        String normalizedStatus = null;
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status.trim())) {
            normalizedStatus = status.trim().toUpperCase(Locale.ROOT);
        }

        String normalizedQuery = (q != null && !q.isBlank()) ? q.trim() : null;

        Page<Order> result =
                orderRepository.searchAdminOrders(
                        normalizedStatus, normalizedQuery, PageRequest.of(safePage, safeSize));

        List<OrderConfirmationDto> content =
                result.getContent().stream()
                        .map(order -> PaymentController.toOrderDto(order, null))
                        .toList();

        return ResponseEntity.ok(
                new AdminOrdersPageResponse(
                        content,
                        result.getNumber(),
                        result.getSize(),
                        result.getTotalElements(),
                        result.getTotalPages()));
    }

    @PatchMapping("/{orderNumber}/status")
    @Transactional
    public ResponseEntity<OrderConfirmationDto> updateOrderStatus(
            @PathVariable String orderNumber, @RequestBody UpdateOrderStatusRequest request) {
        if (request == null || request.status() == null || request.status().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order status is required");
        }

        String normalized = request.status().trim().toUpperCase(Locale.ROOT);
        if (!VALID_STATUSES.contains(normalized)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Unsupported order status: " + normalized);
        }

        Order order =
                orderRepository
                        .findByOrderNumber(orderNumber)
                        .orElseThrow(
                                () ->
                                        new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found: " + orderNumber));

        order.setStatus(normalized);
        Order saved = orderRepository.save(order);
        return ResponseEntity.ok(PaymentController.toOrderDto(saved, null));
    }
}
