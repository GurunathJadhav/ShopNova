package com.testadm.app;

import java.sql.Connection;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
public class Application {

    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }

    @RestController
    @RequestMapping("/api")
    static class HealthController {

        private final DataSource dataSource;

        HealthController(DataSource dataSource) {
            this.dataSource = dataSource;
        }

        @GetMapping("/health")
        public ResponseEntity<Map<String, String>> health() {
            Map<String, String> body = new LinkedHashMap<>();
            body.put("status", "UP");
            body.put("service", "test-adm-app-backend");

            try (Connection connection = dataSource.getConnection()) {
                body.put("database", connection.isValid(2) ? "UP" : "DOWN");
            } catch (Exception ex) {
                body.put("database", "DOWN");
            }

            return ResponseEntity.ok(body);
        }
    }
}
