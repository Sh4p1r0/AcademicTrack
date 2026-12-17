package com.academictrack.backend.dto;

import com.academictrack.backend.strategy.EstadoMeta;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.math.RoundingMode;

public record CursoResponse(
    Long id,
    String codigo,
    String nombre,
    int creditos,
    BigDecimal promedioExacto,
    BigDecimal notaFinalRedondeada,
    BigDecimal pesoEvaluado,
    BigDecimal pesoPendiente,
    BigDecimal notaMinimaNecesaria,
    EstadoMeta estadoMeta
) {
    @JsonProperty
    public String estadoAprobacion() {
        return switch (estadoMeta) {
            case YA_APROBADO, APROBADO_FINAL -> "APROBADO";
            case DESAPROBADO_FINAL -> "DESAPROBADO";
            case INALCANZABLE -> "INALCANZABLE";
            case ALCANZABLE -> "EN_CURSO";
        };
    }

    // Se conservan los campos de la primera versión de la API.
    @JsonProperty
    public BigDecimal promedioActual() {
        return promedioEvaluado(2);
    }

    // promedioExacto conserva los puntos acumulados para calcular metas y proyecciones.
    public BigDecimal promedioEvaluado(int escala) {
        if (pesoEvaluado.signum() == 0) return null;
        return promedioExacto.movePointRight(2).divide(pesoEvaluado, escala, RoundingMode.HALF_UP);
    }

    @JsonProperty
    public BigDecimal porcentajeEvaluado() {
        return pesoEvaluado;
    }

    @JsonProperty
    public String estado() {
        return switch (estadoMeta) {
            case ALCANZABLE, INALCANZABLE -> "EN_RIESGO";
            default -> estadoAprobacion();
        };
    }
}
