package com.academictrack.backend.strategy;

import com.academictrack.backend.entity.SistemaCalificacion;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import java.math.BigDecimal;
import static com.academictrack.backend.entity.SistemaCalificacion.*;
import static com.academictrack.backend.strategy.EstadoMeta.*;
import static com.academictrack.backend.strategy.ReglaCalificacionFactory.para;
import static org.junit.jupiter.api.Assertions.*;

class ReglaCalificacionTest {
    @ParameterizedTest
    @CsvSource({
        "PERU_20, 0, 20, 11.50, 12",
        "CHILE_7, 1, 7, 3.95, 4.0",
        "COLOMBIA_5, 0, 5, 2.95, 3.0",
        "MEXICO_10, 0, 10, 5.95, 6.0",
        "USA_GPA_4, 0, 4, 2.00, 2.00"
    })
    void validaLimitesObjetivoYRedondeo(SistemaCalificacion sistema, BigDecimal min,
            BigDecimal max, BigDecimal objetivo, BigDecimal finalEsperado) {
        var regla = para(sistema);
        assertTrue(regla.admite(min));
        assertTrue(regla.admite(max));
        assertFalse(regla.admite(min.subtract(new BigDecimal("0.01"))));
        assertFalse(regla.admite(max.add(new BigDecimal("0.01"))));
        assertEquals(objetivo, regla.notaObjetivoEfectiva());
        assertEquals(finalEsperado, regla.redondearFinal(objetivo));
        assertNull(regla.calcularNotaNecesaria(objetivo, BigDecimal.ZERO));
        assertEquals(APROBADO_FINAL, regla.determinarMeta(objetivo, null));
        assertEquals(DESAPROBADO_FINAL, regla.determinarMeta(objetivo.subtract(new BigDecimal("0.000001")), null));
    }

    @Test
    void peruSinDobleRedondeo() {
        assertEquals(new BigDecimal("12"), para(PERU_20).redondearFinal(new BigDecimal("11.50")));
        assertEquals(new BigDecimal("11"), para(PERU_20).redondearFinal(new BigDecimal("11.499999")));
    }

    @Test
    void cambiarPaisAplicaOtroObjetivoYRespetaElMinimoDeChile() {
        BigDecimal acumulado = new BigDecimal("3.65");
        BigDecimal pendiente = new BigDecimal("30");
        assertEquals(new BigDecimal("26.17"), para(PERU_20).calcularNotaNecesaria(acumulado, pendiente));
        var chile = para(CHILE_7);
        var necesaria = chile.calcularNotaNecesaria(acumulado, pendiente);
        assertEquals(new BigDecimal("1.00"), necesaria);
        assertEquals(YA_APROBADO, chile.determinarMeta(acumulado, necesaria));
    }
}
