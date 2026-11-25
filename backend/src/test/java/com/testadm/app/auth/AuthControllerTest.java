package com.testadm.app.auth;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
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
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void signupLoginProfileAndLogoutFlowWithHttpOnlyJwtCookie() throws Exception {
        // Unauthenticated /me returns 401
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());

        // Signup creates user and sets HttpOnly JWT cookie
        MvcResult signupResult =
                mockMvc.perform(
                                post("/api/auth/signup")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                """
                                                {
                                                  "name": "Alex Morgan",
                                                  "email": "alex.auth@example.com",
                                                  "password": "password123"
                                                }
                                                """))
                        .andExpect(status().isCreated())
                        .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                        .andExpect(
                                header().string(
                                                HttpHeaders.SET_COOKIE,
                                                containsString(JwtService.AUTH_COOKIE_NAME + "=")))
                        .andExpect(jsonPath("$.email").value("alex.auth@example.com"))
                        .andExpect(jsonPath("$.fullName").value("Alex Morgan"))
                        .andExpect(jsonPath("$.role").value("CUSTOMER"))
                        .andReturn();

        Cookie jwtCookie = signupResult.getResponse().getCookie(JwtService.AUTH_COOKIE_NAME);

        // /me succeeds with cookie
        mockMvc.perform(get("/api/auth/me").cookie(jwtCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Alex Morgan"));

        // Invalid login returns 401
        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        """
                                        {
                                          "email": "alex.auth@example.com",
                                          "password": "wrongpassword"
                                        }
                                        """))
                .andExpect(status().isUnauthorized());

        // Valid login sets HttpOnly JWT cookie
        MvcResult loginResult =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .content(
                                                """
                                                {
                                                  "email": "alex.auth@example.com",
                                                  "password": "password123"
                                                }
                                                """))
                        .andExpect(status().isOk())
                        .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                        .andExpect(jsonPath("$.fullName").value("Alex Morgan"))
                        .andReturn();

        Cookie loginCookie = loginResult.getResponse().getCookie(JwtService.AUTH_COOKIE_NAME);

        // Update profile succeeds
        mockMvc.perform(
                        put("/api/auth/profile")
                                .cookie(loginCookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(
                                        """
                                        {
                                          "fullName": "Alex Mercer",
                                          "email": "alex.auth@example.com"
                                        }
                                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Alex Mercer"));

        // Logout clears cookie (Max-Age=0)
        mockMvc.perform(post("/api/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")));
    }
}
