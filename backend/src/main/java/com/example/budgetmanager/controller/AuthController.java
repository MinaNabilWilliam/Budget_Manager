package com.example.budgetmanager.controller;

import com.example.budgetmanager.dto.AuthRequest;
import com.example.budgetmanager.dto.AuthResponse;
import com.example.budgetmanager.model.User;
import com.example.budgetmanager.repository.UserRepository;
import com.example.budgetmanager.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users; private final PasswordEncoder encoder;
    private final AuthenticationManager authenticationManager; private final JwtService jwt;
    private final com.example.budgetmanager.security.CustomUserDetailsService userDetails;
    public AuthController(UserRepository users, PasswordEncoder encoder, AuthenticationManager authenticationManager, JwtService jwt, com.example.budgetmanager.security.CustomUserDetailsService userDetails) {
        this.users = users; this.encoder = encoder; this.authenticationManager = authenticationManager; this.jwt = jwt; this.userDetails = userDetails;
    }
    @PostMapping("/register") public ResponseEntity<?> register(@Valid @RequestBody AuthRequest request) {
        if (users.existsByUsername(request.getUsername().trim())) return ResponseEntity.status(HttpStatus.CONFLICT).body("Username is already taken");
        users.save(new User(request.getUsername().trim(), encoder.encode(request.getPassword())));
        UserDetails principal = userDetails.loadUserByUsername(request.getUsername().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(jwt.generateToken(principal), principal.getUsername()));
    }
    @PostMapping("/login") public AuthResponse login(@Valid @RequestBody AuthRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getUsername().trim(), request.getPassword()));
        UserDetails principal = userDetails.loadUserByUsername(request.getUsername().trim());
        return new AuthResponse(jwt.generateToken(principal), principal.getUsername());
    }
}
