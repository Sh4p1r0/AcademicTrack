package com.academictrack.backend.dto;

import java.math.BigDecimal;

public record CursoResponse(
    Long id,
    String codigo,
    String nombre,
    int creditos,
    BigDecimal promedioActual,
    BigDecimal porcentajeEvaluado,
    String estado
) {
}
