package com.academictrack.backend.strategy;

import com.academictrack.backend.entity.SistemaCalificacion;
import lombok.Getter;
import lombok.experimental.Accessors;
import java.math.BigDecimal;

public final class ReglaCalificacionFactory {
    private ReglaCalificacionFactory() {}

    public static ReglaCalificacionStrategy para(SistemaCalificacion sistema) {
        return switch (sistema) {
            case PERU_20 -> Regla.PERU;
            case CHILE_7 -> Regla.CHILE;
            case COLOMBIA_5 -> Regla.COLOMBIA;
            case MEXICO_10 -> Regla.MEXICO;
            case USA_GPA_4 -> Regla.USA;
        };
    }

    @Getter
    @Accessors(fluent = true)
    private enum Regla implements ReglaCalificacionStrategy {
        PERU(0, 20, 12, "11.50", 0),
        CHILE(1, 7, 4, "3.95", 1),
        COLOMBIA(0, 5, 3, "2.95", 1),
        MEXICO(0, 10, 6, "5.95", 1),
        USA(0, 4, 2, "2.00", 2);

        private final BigDecimal escalaMin;
        private final BigDecimal escalaMax;
        private final BigDecimal notaMinimaAprobatoria;
        private final BigDecimal notaObjetivoEfectiva;
        private final int decimalesFinal;

        Regla(int min, int max, int aprobatoria, String objetivo, int decimales) {
            escalaMin = BigDecimal.valueOf(min);
            escalaMax = BigDecimal.valueOf(max);
            notaMinimaAprobatoria = BigDecimal.valueOf(aprobatoria);
            notaObjetivoEfectiva = new BigDecimal(objetivo);
            decimalesFinal = decimales;
        }
    }
}
