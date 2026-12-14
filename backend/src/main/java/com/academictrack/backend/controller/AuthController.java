package com.academictrack.backend.controller;

import com.academictrack.backend.dto.AuthResponse;
import com.academictrack.backend.dto.LoginRequest;
import com.academictrack.backend.dto.RegisterRequest;
import com.academictrack.backend.dto.SistemaRequest;
import com.academictrack.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @GetMapping("/me")
    public AuthResponse perfil() {
        return authService.perfil();
    }

    @PatchMapping("/sistema")
    public AuthResponse cambiarSistema(@Valid @RequestBody SistemaRequest request) {
        return authService.cambiarSistema(request.sistemaCalificacion());
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registrar(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.registrar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> iniciarSesion(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.iniciarSesion(request);
        return ResponseEntity.ok(response);
    }
}
