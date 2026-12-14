package com.academictrack.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;

public record NotaUpdateRequest(
    @NotNull @DecimalMin(value = "0.00", inclusive = true) @DecimalMax(value = "20.00", inclusive = true) BigDecimal nota
) {
}