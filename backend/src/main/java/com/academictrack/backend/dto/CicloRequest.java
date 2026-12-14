package com.academictrack.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

public record CicloRequest(
    @NotBlank String nombre
) {
}