package com.testadm.app.payment;

import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.checkout.SessionCreateParams;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class PaymentController {

    public record CreateCheckoutSessionRequest(
            String customerEmail,
            String shippingAddress,
            String shippingMethod,
            double subtotal,
            double shippingCost,
            double discountAmount,
            double totalAmount,
            String successUrl,
            String cancelUrl,
            List<OrderItemRequest> items) {}

    public record CreateCheckoutSessionResponse(
            String sessionId, String url, String orderNumber) {}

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
    private final String stripeSecretKey;

    public PaymentController(OrderRepository orderRepository) {
        this(orderRepository, "");
    }

    @Autowired
    public PaymentController(
            OrderRepository orderRepository,
            @Value("${stripe.secret-key:}") String stripeSecretKey) {
        this.orderRepository = orderRepository;
        this.stripeSecretKey = stripeSecretKey != null ? stripeSecretKey.trim() : "";
    }

    @PostMapping("/payments/create-intent")
    public ResponseEntity<CreateIntentResponse> createPaymentIntent(
            @RequestBody CreateIntentRequest request) {
        if (request == null || request.amountCents() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Payment amount must be greater than zero");
        }
        String currency =
                (request.currency() != null && !request.currency().isBlank())
                        ? request.currency().toLowerCase()
                        : "inr";

        if (stripeSecretKey.startsWith("sk_")) {
            try {
                PaymentIntentCreateParams params =
                        PaymentIntentCreateParams.builder()
                                .setAmount(request.amountCents())
                                .setCurrency(currency)
                                .setAutomaticPaymentMethods(
                                        PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                                .setEnabled(true)
                                                .build())
                                .build();
                RequestOptions opts = RequestOptions.builder().setApiKey(stripeSecretKey).build();
                PaymentIntent intent = PaymentIntent.create(params, opts);
                return ResponseEntity.ok(
                        new CreateIntentResponse(
                                intent.getId(),
                                intent.getClientSecret(),
                                request.amountCents(),
                                currency,
                                "stripe-test"));
            } catch (StripeException ex) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Stripe PaymentIntent creation failed: " + ex.getMessage());
            }
        }

        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        String intentId = "pi_test_" + suffix;
        String clientSecret = intentId + "_secret_" + suffix.substring(0, 8);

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

        if (stripeSecretKey.startsWith("sk_")
                && request.paymentIntentId() != null
                && !request.paymentIntentId().startsWith("pi_test_")) {
            try {
                RequestOptions opts = RequestOptions.builder().setApiKey(stripeSecretKey).build();
                PaymentIntent intent = PaymentIntent.retrieve(request.paymentIntentId(), opts);
                if (!"succeeded".equals(intent.getStatus())) {
                    throw new ResponseStatusException(
                            HttpStatus.PAYMENT_REQUIRED,
                            "Payment not completed (status: " + intent.getStatus() + ").");
                }
            } catch (StripeException ex) {
                throw new ResponseStatusException(
                        HttpStatus.PAYMENT_REQUIRED,
                        "Unable to verify Stripe payment: " + ex.getMessage());
            }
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

    @PostMapping("/payments/create-checkout-session")
    @Transactional
    public ResponseEntity<CreateCheckoutSessionResponse> createCheckoutSession(
            @RequestBody CreateCheckoutSessionRequest request,
            @AuthenticationPrincipal User currentUser) {
        if (request == null
                || request.items() == null
                || request.items().isEmpty()
                || request.customerEmail() == null
                || request.customerEmail().isBlank()
                || request.shippingAddress() == null
                || request.shippingAddress().isBlank()
                || request.totalAmount() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Customer email, shipping address, positive total, and at least one item are required");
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
        order.setStatus("PENDING");

        for (OrderItemRequest itemReq : request.items()) {
            order.addItem(
                    new OrderItem(
                            itemReq.productName(),
                            itemReq.variantInfo(),
                            BigDecimal.valueOf(itemReq.unitPrice()),
                            Math.max(1, itemReq.quantity())));
        }
        orderRepository.save(order);

        String baseSuccessUrl =
                (request.successUrl() != null && !request.successUrl().isBlank())
                        ? request.successUrl()
                        : "http://localhost:5173/";
        String sep = baseSuccessUrl.contains("?") ? "&" : "?";
        String fullSuccessUrl =
                baseSuccessUrl
                        + sep
                        + "checkout=success&session_id={CHECKOUT_SESSION_ID}&order_number="
                        + orderNumber;
        String fullCancelUrl =
                (request.cancelUrl() != null && !request.cancelUrl().isBlank())
                        ? request.cancelUrl()
                        : "http://localhost:5173/?checkout=cancel";

        if (stripeSecretKey.startsWith("sk_")) {
            try {
                long amountPaise = Math.max(5000L, Math.round(request.totalAmount() * 100.0));
                SessionCreateParams params =
                        SessionCreateParams.builder()
                                .setMode(SessionCreateParams.Mode.PAYMENT)
                                .setCustomerEmail(request.customerEmail().trim())
                                .setSuccessUrl(fullSuccessUrl)
                                .setCancelUrl(fullCancelUrl)
                                .putMetadata("orderNumber", orderNumber)
                                .addLineItem(
                                        SessionCreateParams.LineItem.builder()
                                                .setQuantity(1L)
                                                .setPriceData(
                                                        SessionCreateParams.LineItem.PriceData.builder()
                                                                .setCurrency("inr")
                                                                .setUnitAmount(amountPaise)
                                                                .setProductData(
                                                                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                                .setName("ATELIER Order " + orderNumber)
                                                                                .setDescription(
                                                                                        request.items().size()
                                                                                                + " item(s) — "
                                                                                                + request.shippingAddress().trim())
                                                                                .build())
                                                                .build())
                                                .build())
                                .build();
                RequestOptions opts = RequestOptions.builder().setApiKey(stripeSecretKey).build();
                Session session = Session.create(params, opts);
                return ResponseEntity.ok(
                        new CreateCheckoutSessionResponse(
                                session.getId(), session.getUrl(), orderNumber));
            } catch (StripeException ex) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Stripe Checkout Session creation failed: " + ex.getMessage());
            }
        }

        String testSessionId =
                "cs_test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        String testUrl = fullSuccessUrl.replace("{CHECKOUT_SESSION_ID}", testSessionId);
        return ResponseEntity.ok(
                new CreateCheckoutSessionResponse(testSessionId, testUrl, orderNumber));
    }

    @GetMapping("/payments/verify-session")
    @Transactional
    public ResponseEntity<OrderConfirmationDto> verifyCheckoutSession(
            @RequestParam String sessionId, @RequestParam String orderNumber) {
        Order order =
                orderRepository
                        .findByOrderNumber(orderNumber)
                        .orElseThrow(
                                () ->
                                        new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Order not found: " + orderNumber));

        if (!"PAID".equalsIgnoreCase(order.getStatus())) {
            if (stripeSecretKey.startsWith("sk_")
                    && sessionId != null
                    && !sessionId.startsWith("cs_test_")) {
                try {
                    RequestOptions opts =
                            RequestOptions.builder().setApiKey(stripeSecretKey).build();
                    Session session = Session.retrieve(sessionId, opts);
                    if (!"paid".equalsIgnoreCase(session.getPaymentStatus())) {
                        throw new ResponseStatusException(
                                HttpStatus.PAYMENT_REQUIRED,
                                "Stripe payment not completed (status: "
                                        + session.getPaymentStatus()
                                        + ")");
                    }
                } catch (StripeException ex) {
                    throw new ResponseStatusException(
                            HttpStatus.PAYMENT_REQUIRED,
                            "Unable to verify Stripe Checkout Session: " + ex.getMessage());
                }
            }
            order.setStatus("PAID");
            order = orderRepository.save(order);
        }

        return ResponseEntity.ok(toDto(order, null));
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
