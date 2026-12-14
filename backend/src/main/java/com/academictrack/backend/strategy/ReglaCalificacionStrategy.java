package com.academictrack.backend.strategy;

import java.math.BigDecimal;
import java.math.RoundingMode;

public interface ReglaCalificacionStrategy {
    BigDecimal escalaMin();
    BigDecimal escalaMax();
    BigDecimal notaMinimaAprobatoria();
    BigDecimal notaObjetivoEfectiva();
    int decimalesFinal();

    default boolean admite(BigDecimal nota) {
        return nota.compareTo(escalaMin()) >= 0 && nota.compareTo(escalaMax()) <= 0;
    }

    default BigDecimal redondearFinal(BigDecimal promedio) {
        return promedio.setScale(decimalesFinal(), RoundingMode.HALF_UP);
    }

    default BigDecimal calcularNotaNecesaria(BigDecimal acumulado, BigDecimal pesoPendiente) {
        if (pesoPendiente.signum() == 0) {
            return null;
        }
        // La menor nota registrable que alcanza el objetivo, incluso si el cociente es periódico.
        return notaObjetivoEfectiva().subtract(acumulado).movePointRight(2)
            .divide(pesoPendiente, 2, RoundingMode.CEILING).max(escalaMin());
    }

    default EstadoMeta determinarMeta(BigDecimal acumulado, BigDecimal necesaria) {
        if (necesaria == null) {
            return acumulado.compareTo(notaObjetivoEfectiva()) >= 0
                ? EstadoMeta.APROBADO_FINAL : EstadoMeta.DESAPROBADO_FINAL;
        }
        if (necesaria.compareTo(escalaMin()) <= 0) return EstadoMeta.YA_APROBADO;
        if (necesaria.compareTo(escalaMax()) > 0) return EstadoMeta.INALCANZABLE;
        return EstadoMeta.ALCANZABLE;
    }
}
