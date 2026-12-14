package com.academictrack.backend.dto;

import com.academictrack.backend.entity.SistemaCalificacion;
import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.strategy.ReglaCalificacionFactory;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuthResponse(
    String token,
    String nombre,
    String email,
    SistemaCalificacion sistemaCalificacion,
    BigDecimal escalaMin,
    BigDecimal escalaMax,
    BigDecimal notaMinimaAprobatoria,
    BigDecimal notaObjetivoEfectiva,
    int decimalesFinal
) {
    public static AuthResponse de(Usuario usuario, String token) {
        var sistema = usuario.getSistemaCalificacion();
        var regla = ReglaCalificacionFactory.para(sistema);
        return new AuthResponse(token, usuario.getNombre(), usuario.getEmail(), sistema,
            regla.escalaMin(), regla.escalaMax(), regla.notaMinimaAprobatoria(),
            regla.notaObjetivoEfectiva(), regla.decimalesFinal());
    }
}
