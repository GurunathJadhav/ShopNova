package com.testadm.app.payment;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(
        properties = {
            "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.driver-class-name=org.h2.Driver",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=validate",
            "stripe.secret-key="
        })
@AutoConfigureMockMvc
class PaymentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private jakarta.servlet.http.Cookie signupCookie(String email) throws Exception {
        MvcResult result =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"Test Shopper\",\"email\":\""
                                                        + email
                                                        + "\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        return result.getResponse().getCookies()[0];
    }

    @Test
    void paymentsRequireAuthentication() throws Exception {
        mockMvc.perform(
                        post("/api/payments/create-intent")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"amountCents\":19500,\"currency\":\"inr\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(
                        post("/api/payments/create-checkout-session")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(
                        post("/api/payments/confirm")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createPaymentIntentReturnsStripeTestIntent() throws Exception {
        jakarta.servlet.http.Cookie cookie = signupCookie("intent-user@example.com");
        mockMvc.perform(
                        post("/api/payments/create-intent")
                                .cookie(cookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"amountCents\":19500,\"currency\":\"inr\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentIntentId").value(startsWith("pi_test_")))
                .andExpect(jsonPath("$.clientSecret").value(startsWith("pi_test_")))
                .andExpect(jsonPath("$.mode").value("test"));
    }

    @Test
    void confirmPaymentCreatesPaidOrderAndCanBeFetchedByOrderNumber() throws Exception {
        String payload =
                """
                {
                  "paymentIntentId": "pi_test_1234567890abcdef",
                  "cardLast4": "4242",
                  "customerEmail": "shopper@example.com",
                  "shippingAddress": "123 Mercer St, New York, NY 10012",
                  "shippingMethod": "standard",
                  "subtotal": 290.00,
                  "shippingCost": 0.00,
                  "discountAmount": 0.00,
                  "totalAmount": 290.00,
                  "items": [
                    {
                      "productName": "Tailored Merino Overcoat",
                      "variantInfo": "Charcoal / M",
                      "unitPrice": 290.00,
                      "quantity": 1
                    }
                  ]
                }
                """;

        jakarta.servlet.http.Cookie cookie = signupCookie("confirm-user@example.com");
        MvcResult result =
                mockMvc.perform(
                                post("/api/payments/confirm")
                                        .cookie(cookie)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(payload))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.orderNumber").value(startsWith("ORD-")))
                        .andExpect(jsonPath("$.status").value("PAID"))
                        .andExpect(jsonPath("$.shippingAddress").value("123 Mercer St, New York, NY 10012"))
                        .andExpect(jsonPath("$.totalAmount").value(290.0))
                        .andExpect(jsonPath("$.estimatedDelivery").isNotEmpty())
                        .andExpect(jsonPath("$.items[0].productName").value("Tailored Merino Overcoat"))
                        .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String orderNumber = json.get("orderNumber").asText();

        mockMvc.perform(get("/api/orders/" + orderNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value(orderNumber))
                .andExpect(jsonPath("$.status").value("PAID"));
    }

    @Test
    void createAndVerifyCheckoutSessionMarksOrderPaid() throws Exception {
        String payload =
                """
                {
                  "customerEmail": "inr@example.com",
                  "shippingAddress": "12 MG Road, Bengaluru 560001",
                  "shippingMethod": "standard",
                  "subtotal": 280.00,
                  "shippingCost": 0.00,
                  "discountAmount": 0.00,
                  "totalAmount": 280.00,
                  "successUrl": "http://localhost:5173/",
                  "cancelUrl": "http://localhost:5173/#/checkout",
                  "items": [
                    {
                      "productName": "Tailored Merino Overcoat",
                      "variantInfo": "Charcoal / M",
                      "unitPrice": 280.00,
                      "quantity": 1
                    }
                  ]
                }
                """;

        jakarta.servlet.http.Cookie cookie = signupCookie("checkout-inr@example.com");
        MvcResult created =
                mockMvc.perform(
                                post("/api/payments/create-checkout-session")
                                        .cookie(cookie)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(payload))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.sessionId").value(startsWith("cs_test_")))
                        .andExpect(jsonPath("$.orderNumber").value(startsWith("ORD-")))
                        .andReturn();

        JsonNode json = objectMapper.readTree(created.getResponse().getContentAsString());
        String sessionId = json.get("sessionId").asText();
        String orderNumber = json.get("orderNumber").asText();

        mockMvc.perform(
                        get("/api/payments/verify-session")
                                .cookie(cookie)
                                .param("sessionId", sessionId)
                                .param("orderNumber", orderNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value(orderNumber))
                .andExpect(jsonPath("$.status").value("PAID"));
    }

    @Test
    void confirmPaymentRejectsDeclinedTestCard() throws Exception {
        String payload =
                """
                {
                  "paymentIntentId": "pi_test_declined",
                  "cardLast4": "0002",
                  "customerEmail": "shopper@example.com",
                  "shippingAddress": "123 Mercer St, New York, NY 10012",
                  "subtotal": 100.00,
                  "shippingCost": 0.00,
                  "discountAmount": 0.00,
                  "totalAmount": 100.00,
                  "items": [
                    {
                      "productName": "Relaxed Linen Overshirt",
                      "variantInfo": "Ivory / S",
                      "unitPrice": 100.00,
                      "quantity": 1
                    }
                  ]
                }
                """;

        jakarta.servlet.http.Cookie cookie = signupCookie("declined-user@example.com");
        mockMvc.perform(
                        post("/api/payments/confirm")
                                .cookie(cookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                .andExpect(status().isPaymentRequired());
    }

    @Test
    void myOrdersRequiresAuthAndReturnsOnlyAuthenticatedUsersOrders() throws Exception {
        mockMvc.perform(get("/api/orders/my")).andExpect(status().isUnauthorized());

        MvcResult userAResult =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"Order User A\",\"email\":\"orderusera@example.com\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        jakarta.servlet.http.Cookie userACookie = userAResult.getResponse().getCookies()[0];

        MvcResult userBResult =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"Order User B\",\"email\":\"orderuserb@example.com\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        jakarta.servlet.http.Cookie userBCookie = userBResult.getResponse().getCookies()[0];

        String orderPayload =
                """
                {
                  "paymentIntentId": "pi_test_my_orders_1",
                  "cardLast4": "4242",
                  "customerEmail": "orderusera@example.com",
                  "shippingAddress": "742 Evergreen Terrace, Austin, TX 78701",
                  "shippingMethod": "express",
                  "subtotal": 125.00,
                  "shippingCost": 15.00,
                  "discountAmount": 0.00,
                  "totalAmount": 140.00,
                  "items": [
                    {
                      "productName": "Relaxed Linen Overshirt",
                      "variantInfo": "Sage / M",
                      "unitPrice": 125.00,
                      "quantity": 1
                    }
                  ]
                }
                """;

        mockMvc.perform(
                        post("/api/payments/confirm")
                                .cookie(userACookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(orderPayload))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/orders/my").cookie(userACookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].status").value("PAID"))
                .andExpect(jsonPath("$[0].totalAmount").value(140.0))
                .andExpect(jsonPath("$[0].items[0].productName").value("Relaxed Linen Overshirt"));

        mockMvc.perform(get("/api/orders/my").cookie(userBCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
