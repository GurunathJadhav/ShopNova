package com.testadm.app.auth;

import com.testadm.app.entity.User;
import com.testadm.app.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Locale;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record SignupRequest(String name, String email, String password) {}

    public record LoginRequest(String email, String password) {}

    public record UpdateProfileRequest(String fullName, String email) {}

    public record UserDto(Long id, String email, String fullName, String role) {}

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/signup")
    public ResponseEntity<UserDto> signup(
            @RequestBody SignupRequest request, HttpServletResponse response) {
        if (request == null
                || request.name() == null
                || request.name().trim().length() < 2
                || request.email() == null
                || !request.email().trim().contains("@")
                || request.password() == null
                || request.password().length() < 6) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Name (2+ chars), valid email, and password (6+ chars) are required");
        }

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user =
                new User(
                        normalizedEmail,
                        passwordEncoder.encode(request.password()),
                        request.name().trim(),
                        "CUSTOMER");
        User saved = userRepository.save(user);

        setJwtCookie(response, saved);
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(saved));
    }

    @PostMapping("/login")
    public ResponseEntity<UserDto> login(
            @RequestBody LoginRequest request, HttpServletResponse response) {
        if (request == null
                || request.email() == null
                || request.email().isBlank()
                || request.password() == null
                || request.password().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        User user =
                userRepository
                        .findByEmailIgnoreCase(request.email().trim())
                        .orElseThrow(
                                () ->
                                        new ResponseStatusException(
                                                HttpStatus.UNAUTHORIZED,
                                                "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        setJwtCookie(response, user);
        return ResponseEntity.ok(toDto(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        ResponseCookie cleared =
                ResponseCookie.from(JwtService.AUTH_COOKIE_NAME, "")
                        .httpOnly(true)
                        .path("/")
                        .sameSite("Lax")
                        .maxAge(0)
                        .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return ResponseEntity.ok(toDto(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody UpdateProfileRequest request,
            HttpServletResponse response) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        if (request == null
                || request.fullName() == null
                || request.fullName().trim().length() < 2) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Full name must be at least 2 characters");
        }

        user.setFullName(request.fullName().trim());
        boolean emailChanged = false;
        if (request.email() != null && !request.email().isBlank()) {
            String nextEmail = request.email().trim().toLowerCase(Locale.ROOT);
            if (!nextEmail.contains("@")) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Please enter a valid email address");
            }
            if (!nextEmail.equalsIgnoreCase(user.getEmail())) {
                userRepository
                        .findByEmailIgnoreCase(nextEmail)
                        .ifPresent(
                                existing -> {
                                    throw new ResponseStatusException(
                                            HttpStatus.CONFLICT,
                                            "An account with this email already exists");
                                });
                user.setEmail(nextEmail);
                emailChanged = true;
            }
        }

        User updated = userRepository.save(user);
        if (emailChanged) {
            setJwtCookie(response, updated);
        }
        return ResponseEntity.ok(toDto(updated));
    }

    private void setJwtCookie(HttpServletResponse response, User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        ResponseCookie cookie =
                ResponseCookie.from(JwtService.AUTH_COOKIE_NAME, token)
                        .httpOnly(true)
                        .path("/")
                        .sameSite("Lax")
                        .maxAge(JwtService.TOKEN_TTL_SECONDS)
                        .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole());
    }
}
