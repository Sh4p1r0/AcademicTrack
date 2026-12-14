package com.academictrack.backend.service;

import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.exception.NoAutenticadoException;
import com.academictrack.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    /**
     * Obtiene el usuario autenticado a partir del contexto de seguridad de Spring.
     */
    public Usuario obtenerUsuarioActual() {
        return usuarioRepository.findByEmail(emailActual())
            .orElseThrow(() -> new NoAutenticadoException("El usuario autenticado ya no existe"));
    }

    // Serializa cambios de escala y registro de notas de la misma cuenta.
    public Usuario obtenerParaActualizarNotas() {
        return usuarioRepository.findForUpdateByEmail(emailActual())
            .orElseThrow(() -> new NoAutenticadoException("El usuario autenticado ya no existe"));
    }

    private String emailActual() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new NoAutenticadoException("No hay un usuario autenticado en la petición");
        }

        return authentication.getName();
    }
}
