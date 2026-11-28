package com.testadm.app.admin;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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
class AdminProductControllerTest {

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

    private Cookie getAdminCookie() {
        User admin =
                userRepository
                        .findByEmailIgnoreCase("admin-products@atelier.test")
                        .orElseGet(
                                () ->
                                        userRepository.save(
                                                new User(
                                                        "admin-products@atelier.test",
                                                        passwordEncoder.encode("admin123"),
                                                        "Atelier Admin",
                                                        "ADMIN")));
        return new Cookie(
                JwtService.AUTH_COOKIE_NAME,
                jwtService.generateToken(admin.getId(), admin.getEmail(), admin.getRole()));
    }

    @Test
    void adminProductsRequiresAdminRole() throws Exception {
        mockMvc.perform(get("/api/admin/products")).andExpect(status().isUnauthorized());

        MvcResult customerRes =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                "{\"name\":\"Buyer\",\"email\":\"buyer-prod-test@example.com\",\"password\":\"secret123\"}"))
                        .andExpect(status().isCreated())
                        .andReturn();
        Cookie customerCookie = customerRes.getResponse().getCookies()[0];

        mockMvc.perform(get("/api/admin/products").cookie(customerCookie))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanListSearchSortCreateEditStockAndDeleteProduct() throws Exception {
        Cookie adminCookie = getAdminCookie();

        // 1. Paginated list with search & sort
        mockMvc.perform(
                        get("/api/admin/products?page=0&size=5&sort=price_asc")
                                .cookie(adminCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").isNumber());

        // 2. Create product
        String createPayload =
                """
                {
                  "name": "Atelier Cashmere Cardigan",
                  "category": "Knitwear",
                  "basePrice": 240.00,
                  "description": "Soft brushed cashmere cardigan with horn buttons.",
                  "images": ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80"],
                  "variants": [
                    {
                      "size": "M",
                      "color": "Oatmeal",
                      "colorHex": "#D6CFC7",
                      "price": 240.00,
                      "stock": 14
                    }
                  ]
                }
                """;

        MvcResult createResult =
                mockMvc.perform(
                                post("/api/admin/products")
                                        .cookie(adminCookie)
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(createPayload))
                        .andExpect(status().isCreated())
                        .andExpect(jsonPath("$.name").value("Atelier Cashmere Cardigan"))
                        .andExpect(jsonPath("$.variants[0].stock").value(14))
                        .andReturn();

        JsonNode createdJson =
                objectMapper.readTree(createResult.getResponse().getContentAsString());
        String productId = createdJson.get("id").asText();
        String slug = createdJson.get("slug").asText();
        String variantId = createdJson.get("variants").get(0).get("id").asText();

        // Search finds newly created product
        mockMvc.perform(
                        get("/api/admin/products")
                                .param("q", "Cashmere Cardigan")
                                .cookie(adminCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(productId));

        // 3. Update variant stock and verify storefront endpoint reflects it
        mockMvc.perform(
                        patch("/api/admin/products/" + productId + "/variants/" + variantId + "/stock")
                                .cookie(adminCookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"stock\": 3}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.variants[0].stock").value(3));

        mockMvc.perform(get("/api/products/" + slug))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.variants[0].stock").value(3));

        // 4. Full update
        String updatePayload =
                String.format(
                        """
                        {
                          "name": "Atelier Cashmere Cardigan V2",
                          "category": "Knitwear",
                          "basePrice": 250.00,
                          "description": "Updated description.",
                          "images": ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80"],
                          "variants": [
                            {
                              "id": "%s",
                              "size": "M",
                              "color": "Oatmeal",
                              "colorHex": "#D6CFC7",
                              "price": 250.00,
                              "stock": 9
                            }
                          ]
                        }
                        """,
                        variantId);

        mockMvc.perform(
                        put("/api/admin/products/" + productId)
                                .cookie(adminCookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Atelier Cashmere Cardigan V2"))
                .andExpect(jsonPath("$.variants[0].stock").value(9));

        // 5. Delete product
        mockMvc.perform(delete("/api/admin/products/" + productId).cookie(adminCookie))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/products/" + slug)).andExpect(status().isNotFound());
    }
}
