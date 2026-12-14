package com.academictrack.backend.dto;

import java.math.BigDecimal;

public record CicloResponse(
    Long id,
    String nombre,
    boolean activo,
    BigDecimal promedioPonderado
) {
}
