package com.academictrack.backend.service;

import com.academictrack.backend.dto.AuthResponse;
import com.academictrack.backend.dto.LoginRequest;
import com.academictrack.backend.dto.RegisterRequest;
import com.academictrack.backend.entity.SistemaCalificacion;
import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.exception.BusinessException;
import com.academictrack.backend.exception.RecursoDuplicadoException;
import com.academictrack.backend.repository.EvaluacionRepository;
import com.academictrack.backend.repository.UsuarioRepository;
import com.academictrack.backend.security.JwtService;
import com.academictrack.backend.strategy.ReglaCalificacionFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;
    private final EvaluacionRepository evaluacionRepository;

    @Transactional(readOnly = true)
    public AuthResponse perfil() {
        return AuthResponse.de(usuarioService.obtenerUsuarioActual(), null);
    }

    @Transactional
    public AuthResponse cambiarSistema(SistemaCalificacion sistema) {
        Usuario usuario = usuarioService.obtenerParaActualizarNotas();
        var regla = ReglaCalificacionFactory.para(sistema);
        evaluacionRepository.buscarFueraDeEscala(usuario.getId(), regla.escalaMin(), regla.escalaMax())
            .ifPresent(e -> {
                throw new BusinessException("No se cambió la escala. La nota " + e.getNota()
                    + " de " + e.getNombre() + " (" + e.getCurso().getNombre()
                    + ") está fuera del rango " + regla.escalaMin() + "–" + regla.escalaMax() + ".");
            });
        usuario.setSistemaCalificacion(sistema);
        return AuthResponse.de(usuario, null);
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest request) {
        String email = normalizarEmail(request.email());

        if (usuarioRepository.existsByEmail(email)) {
            throw new RecursoDuplicadoException("Ya existe un usuario registrado con el email: " + email);
        }

        Usuario usuario = Usuario.builder()
            .nombre(request.nombre().trim())
            .email(email)
            .password(passwordEncoder.encode(request.password()))
            .build();

        Usuario guardado;
        try {
            // saveAndFlush fuerza la restricción UNIQUE de email dentro del try,
            // cubriendo también registros concurrentes con el mismo correo.
            guardado = usuarioRepository.saveAndFlush(usuario);
        } catch (DataIntegrityViolationException ex) {
            throw new RecursoDuplicadoException("Ya existe un usuario registrado con el email: " + email);
        }

        return generarRespuesta(guardado);
    }

    @Transactional(readOnly = true)
    public AuthResponse iniciarSesion(LoginRequest request) {
        String email = normalizarEmail(request.email());

        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(() -> new BadCredentialsException("Email o contraseña incorrectos"));

        if (!passwordEncoder.matches(request.password(), usuario.getPassword())) {
            throw new BadCredentialsException("Email o contraseña incorrectos");
        }

        return generarRespuesta(usuario);
    }

    private AuthResponse generarRespuesta(Usuario usuario) {
        String token = jwtService.generarToken(usuario.getEmail());
        return AuthResponse.de(usuario, token);
    }

    private String normalizarEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
}
