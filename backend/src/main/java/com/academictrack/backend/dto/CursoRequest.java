package com.academictrack.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

public record CursoRequest(
    @NotBlank String codigo,
    @NotBlank String nombre,
    @Min(1) @Max(10) int creditos
) {
}