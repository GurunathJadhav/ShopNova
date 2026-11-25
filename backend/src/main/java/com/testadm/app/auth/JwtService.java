package com.testadm.app.auth;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    public static final String AUTH_COOKIE_NAME = "atelier_jwt";
    public static final long TOKEN_TTL_SECONDS = 7L * 24L * 60L * 60L;

    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();

    private final ObjectMapper objectMapper;
    private final byte[] secretBytes;

    public JwtService(
            ObjectMapper objectMapper,
            @Value("${app.jwt.secret:atelier-dev-jwt-secret-key-change-in-production-2026}")
                    String secret) {
        this.objectMapper = objectMapper;
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
    }

    public record JwtClaims(Long userId, String email, String role, long expiresAtEpochSeconds) {}

    public String generateToken(Long userId, String email, String role) {
        try {
            long now = Instant.now().getEpochSecond();
            long exp = now + TOKEN_TTL_SECONDS;

            Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", email);
            payload.put("uid", userId);
            payload.put("role", role);
            payload.put("iat", now);
            payload.put("exp", exp);

            String encodedHeader =
                    URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(header));
            String encodedPayload =
                    URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = encodedHeader + "." + encodedPayload;
            String signature = sign(signingInput);
            return signingInput + "." + signature;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate JWT token", ex);
        }
    }

    public Optional<JwtClaims> parseAndValidate(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }
        try {
            String signingInput = parts[0] + "." + parts[1];
            String expectedSig = sign(signingInput);
            if (!MessageDigest.isEqual(
                    expectedSig.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                return Optional.empty();
            }

            byte[] payloadBytes = URL_DECODER.decode(parts[1]);
            Map<String, Object> claims =
                    objectMapper.readValue(payloadBytes, new TypeReference<>() {});

            Object expObj = claims.get("exp");
            long exp = expObj instanceof Number n ? n.longValue() : 0L;
            if (exp <= Instant.now().getEpochSecond()) {
                return Optional.empty();
            }

            Object uidObj = claims.get("uid");
            Long userId = uidObj instanceof Number n ? n.longValue() : null;
            String email = claims.get("sub") instanceof String s ? s : null;
            String role = claims.get("role") instanceof String s ? s : "CUSTOMER";
            if (userId == null || email == null || email.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(new JwtClaims(userId, email, role, exp));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private String sign(String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
        byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return URL_ENCODER.encodeToString(raw);
    }
}
