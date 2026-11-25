package com.testadm.app.cart;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
        properties = {
            "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.driver-class-name=org.h2.Driver",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=create-drop"
        })
@AutoConfigureMockMvc
class CartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void saveAndGetCartPersistsPerUser() throws Exception {
        String payload =
                """
                {
                  "items": [
                    {
                      "productId": "prod-merino-coat",
                      "slug": "tailored-merino-overcoat",
                      "name": "Tailored Merino Overcoat",
                      "variantId": "var-mc-charcoal-s",
                      "size": "S",
                      "color": "Charcoal",
                      "price": 280.0,
                      "quantity": 2,
                      "imageUrl": ""
                    }
                  ],
                  "promoCode": "ATELIER10"
                }
                """;

        mockMvc.perform(
                        put("/api/cart")
                                .header("X-User-Id", "user-42")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].variantId").value("var-mc-charcoal-s"))
                .andExpect(jsonPath("$.promoCode").value("ATELIER10"));

        mockMvc.perform(get("/api/cart").header("X-User-Id", "user-42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].quantity").value(2));
    }

    @Test
    void validatePromoHandlesValidAndInvalidCodes() throws Exception {
        mockMvc.perform(
                        post("/api/cart/promo")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"code\":\"ATELIER10\",\"subtotal\":200.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.discountAmount").value(20.0));

        mockMvc.perform(
                        post("/api/cart/promo")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"code\":\"INVALID\",\"subtotal\":200.0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.valid").value(false));
    }
}
