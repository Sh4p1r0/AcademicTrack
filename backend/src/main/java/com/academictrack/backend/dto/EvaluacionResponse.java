package com.academictrack.backend.dto;

import lombok.*;
import java.math.BigDecimal;

public record EvaluacionResponse(
    Long id,
    String nombre,
    BigDecimal pesoPorcentaje,
    BigDecimal nota
) {
}