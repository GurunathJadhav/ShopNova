package com.testadm.app.admin;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.testadm.app.auth.JwtService;
import com.testadm.app.entity.User;
import com.testadm.app.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(
        properties = {
            "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.driver-class-name=org.h2.Driver",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=create-drop"
        })
@AutoConfigureMockMvc
class AdminOrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Test
    void adminOrdersRequiresAdminRole() throws Exception {
        mockMvc.perform(get("/api/admin/orders")).andExpect(status().isUnauthorized());

        MvcResult customerRes =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"Regular Buyer\",\"email\":\"buyer-admin-test@example.com\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        Cookie customerCookie = customerRes.getResponse().getCookies()[0];

        mockMvc.perform(get("/api/admin/orders").cookie(customerCookie))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanListFilterAndUpdateOrderStatusReflectedInCustomerHistory() throws Exception {
        User admin =
                userRepository
                        .findByEmailIgnoreCase("admin-orders@atelier.test")
                        .orElseGet(
                                () ->
                                        userRepository.save(
                                                new User(
                                                        "admin-orders@atelier.test",
                                                        passwordEncoder.encode("admin123"),
                                                        "Atelier Admin",
                                                        "ADMIN")));
        Cookie adminCookie =
                new Cookie(
                        JwtService.AUTH_COOKIE_NAME,
                        jwtService.generateToken(
                                admin.getId(), admin.getEmail(), admin.getRole()));

        MvcResult customerRes =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"History Shopper\",\"email\":\"history-shopper@example.com\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        Cookie customerCookie = customerRes.getResponse().getCookies()[0];

        String orderPayload =
                """
                {
                  "paymentIntentId": "pi_test_admin_order_1",
                  "cardLast4": "4242",
                  "customerEmail": "history-shopper@example.com",
                  "shippingAddress": "99 Crosby St, New York, NY 10012",
                  "shippingMethod": "standard",
                  "subtotal": 165.00,
                  "shippingCost": 0.00,
                  "discountAmount": 0.00,
                  "totalAmount": 165.00,
                  "items": [
                    {
                      "productName": "Pleated Wool Trouser",
                      "variantInfo": "Slate / 32",
                      "unitPrice": 165.00,
                      "quantity": 1
                    }
                  ]
                }
                """;

        MvcResult orderResult =
                mockMvc.perform(
                                post("/api/payments/confirm")
                                        .cookie(customerCookie)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(orderPayload))
                        .andExpect(status().isCreated())
                        .andReturn();
        JsonNode createdOrder = objectMapper.readTree(orderResult.getResponse().getContentAsString());
        String orderNumber = createdOrder.get("orderNumber").asText();

        mockMvc.perform(
                        get("/api/admin/orders")
                                .param("status", "PAID")
                                .param("q", orderNumber)
                                .cookie(adminCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].orderNumber").value(orderNumber))
                .andExpect(jsonPath("$.content[0].status").value("PAID"));

        mockMvc.perform(
                        patch("/api/admin/orders/" + orderNumber + "/status")
                                .cookie(adminCookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"status\":\"SHIPPED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));

        mockMvc.perform(get("/api/orders/my").cookie(customerCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderNumber").value(orderNumber))
                .andExpect(jsonPath("$[0].status").value("SHIPPED"));
    }
}
