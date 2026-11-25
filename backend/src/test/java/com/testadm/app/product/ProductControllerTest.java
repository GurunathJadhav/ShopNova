package com.testadm.app.product;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.lessThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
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
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void listProductsReturnsSeededCatalog() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(15)))
                .andExpect(jsonPath("$.length()").value(lessThanOrEqualTo(20)))
                .andExpect(jsonPath("$[0].slug").value("tailored-merino-overcoat"))
                .andExpect(jsonPath("$[0].variants.length()").value(6))
                .andExpect(jsonPath("$[0].reviews.length()").value(4));
    }

    @Test
    void listProductsSupportsPaginationAndVariants() throws Exception {
        mockMvc.perform(get("/api/products").param("page", "0").param("size", "6"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(6))
                .andExpect(jsonPath("$.totalElements").value(18))
                .andExpect(jsonPath("$.totalPages").value(3))
                .andExpect(jsonPath("$.content[0].variants.length()").value(6));
    }

    @Test
    void getProductBySlugReturnsDetailsOr404() throws Exception {
        mockMvc.perform(get("/api/products/tailored-merino-overcoat"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Tailored Merino Overcoat"));

        mockMvc.perform(get("/api/products/non-existent-slug"))
                .andExpect(status().isNotFound());
    }
}
