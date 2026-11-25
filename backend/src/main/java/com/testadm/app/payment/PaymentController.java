package com.testadm.app.payment;

import com.testadm.app.entity.Order;
import com.testadm.app.entity.OrderItem;
import com.testadm.app.entity.User;
import com.testadm.app.repository.OrderRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class PaymentController {

    public record CreateIntentRequest(long amountCents, String currency) {}

    public record CreateIntentResponse(
            String paymentIntentId,
            String clientSecret,
            long amountCents,
            String currency,
            String mode) {}

    public record OrderItemRequest(
            String productName, String variantInfo, double unitPrice, int quantity) {}

    public record ConfirmPaymentRequest(
            String paymentIntentId,
            String cardLast4,
            String customerEmail,
            String shippingAddress,
            String shippingMethod,
            double subtotal,
            double shippingCost,
            double discountAmount,
            double totalAmount,
            List<OrderItemRequest> items) {}

    public record OrderItemDto(
            String productName, String variantInfo, double unitPrice, int quantity) {}

    public record OrderConfirmationDto(
            String orderNumber,
            String status,
            String customerEmail,
            String shippingAddress,
            double subtotal,
            double shippingCost,
            double discountAmount,
            double totalAmount,
            String estimatedDelivery,
            Instant createdAt,
            List<OrderItemDto> items) {}

    private final OrderRepository orderRepository;

    public PaymentController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @PostMapping("/payments/create-intent")
    public ResponseEntity<CreateIntentResponse> createPaymentIntent(
            @RequestBody CreateIntentRequest request) {
        if (request == null || request.amountCents() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Payment amount must be greater than zero");
        }
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        String intentId = "pi_test_" + suffix;
        String clientSecret = intentId + "_secret_" + suffix.substring(0, 8);
        String currency =
                (request.currency() != null && !request.currency().isBlank())
                        ? request.currency().toLowerCase()
                        : "usd";

        return ResponseEntity.ok(
                new CreateIntentResponse(
                        intentId, clientSecret, request.amountCents(), currency, "test"));
    }

    @PostMapping("/payments/confirm")
    @Transactional
    public ResponseEntity<OrderConfirmationDto> confirmPayment(
            @RequestBody ConfirmPaymentRequest request,
            @AuthenticationPrincipal User currentUser) {
        if (request == null
                || request.items() == null
                || request.items().isEmpty()
                || request.customerEmail() == null
                || request.customerEmail().isBlank()
                || request.shippingAddress() == null
                || request.shippingAddress().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Customer email, shipping address, and at least one item are required");
        }

        if ("0002".equals(request.cardLast4())) {
            throw new ResponseStatusException(
                    HttpStatus.PAYMENT_REQUIRED,
                    "Your card was declined. Please try another payment method.");
        }

        String orderNumber =
                "ORD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();

        Order order =
                new Order(
                        orderNumber,
                        currentUser,
                        request.customerEmail().trim(),
                        BigDecimal.valueOf(request.subtotal()),
                        BigDecimal.valueOf(request.shippingCost()),
                        BigDecimal.valueOf(request.discountAmount()),
                        BigDecimal.valueOf(request.totalAmount()),
                        request.shippingAddress().trim());
        order.setStatus("PAID");

        for (OrderItemRequest itemReq : request.items()) {
            order.addItem(
                    new OrderItem(
                            itemReq.productName(),
                            itemReq.variantInfo(),
                            BigDecimal.valueOf(itemReq.unitPrice()),
                            Math.max(1, itemReq.quantity())));
        }

        Order saved = orderRepository.save(order);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved, request.shippingMethod()));
    }

    @GetMapping("/orders/my")
    @Transactional(readOnly = true)
    public ResponseEntity<List<OrderConfirmationDto>> getMyOrders(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        List<OrderConfirmationDto> orders =
                orderRepository
                        .findByUser_IdOrCustomerEmailIgnoreCaseOrderByCreatedAtDesc(
                                currentUser.getId(), currentUser.getEmail())
                        .stream()
                        .map(order -> toDto(order, null))
                        .toList();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/orders/{orderNumber}")
    @Transactional(readOnly = true)
    public ResponseEntity<OrderConfirmationDto> getOrderByNumber(@PathVariable String orderNumber) {
        return orderRepository
                .findByOrderNumber(orderNumber)
                .map(order -> ResponseEntity.ok(toDto(order, null)))
                .orElseThrow(
                        () ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "Order not found: " + orderNumber));
    }

    private OrderConfirmationDto toDto(Order order, String shippingMethod) {
        return toOrderDto(order, shippingMethod);
    }

    public static OrderConfirmationDto toOrderDto(Order order, String shippingMethod) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM d, yyyy");
        int minDays = "express".equalsIgnoreCase(shippingMethod) ? 2 : 5;
        int maxDays = "express".equalsIgnoreCase(shippingMethod) ? 3 : 7;
        String estimatedDelivery =
                LocalDate.now().plusDays(minDays).format(fmt)
                        + " – "
                        + LocalDate.now().plusDays(maxDays).format(fmt);

        List<OrderItemDto> itemDtos =
                order.getItems().stream()
                        .map(
                                i ->
                                        new OrderItemDto(
                                                i.getProductName(),
                                                i.getVariantInfo(),
                                                i.getUnitPrice().doubleValue(),
                                                i.getQuantity()))
                        .toList();

        return new OrderConfirmationDto(
                order.getOrderNumber(),
                order.getStatus(),
                order.getCustomerEmail(),
                order.getShippingAddress(),
                order.getSubtotal().doubleValue(),
                order.getShippingCost().doubleValue(),
                order.getDiscountAmount().doubleValue(),
                order.getTotalAmount().doubleValue(),
                estimatedDelivery,
                order.getCreatedAt(),
                itemDtos);
    }
}
