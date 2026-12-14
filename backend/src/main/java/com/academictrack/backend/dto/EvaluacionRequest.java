package com.academictrack.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record EvaluacionRequest(
    @NotBlank String nombre,
    @NotNull @Digits(integer = 3, fraction = 2)
    @DecimalMin(value = "0.01", inclusive = true) @DecimalMax(value = "100.00", inclusive = true) BigDecimal pesoPorcentaje
) {
}
