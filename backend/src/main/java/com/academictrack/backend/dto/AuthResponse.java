package com.academictrack.backend.dto;

public record AuthResponse(
    String token,
    String nombre,
    String email
) {
}
