package com.academictrack.backend.config;

import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import javax.sql.DataSource;
import java.sql.Connection;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Adapta una base de datos MySQL creada antes del multi-usuario:
 * <ul>
 *   <li>asigna un usuario legado a los ciclos que no tienen dueño,</li>
 *   <li>elimina la restricción de nombre único global de {@code ciclos},</li>
 *   <li>se asegura de que {@code usuario_id} admita NULL durante la transición.</li>
 * </ul>
 * Todo el proceso es tolerante a fallos: si algo no se puede ajustar, se registra
 * una advertencia y la aplicación sigue arrancando.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class LegacyDataInitializer implements ApplicationRunner {

    private static final String LEGACY_EMAIL = "legacy@academictrack.local";

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (!esMySQL()) {
            return;
        }

        relajarColumnaUsuario();
        limpiarReferenciasInvalidas();
        eliminarIndiceNombreGlobal();

        int ciclosSinUsuario = contarCiclosSinUsuario();
        if (ciclosSinUsuario == 0) {
            return;
        }

        Usuario legado = usuarioRepository.findByEmail(LEGACY_EMAIL)
            .orElseGet(this::crearUsuarioLegado);

        int actualizados = jdbcTemplate.update(
            "UPDATE ciclos SET usuario_id = ? WHERE usuario_id IS NULL",
            legado.getId()
        );
        log.info("Se asignaron {} ciclos históricos al usuario legado {}", actualizados, LEGACY_EMAIL);
    }

    private boolean esMySQL() {
        try (Connection connection = dataSource.getConnection()) {
            String producto = connection.getMetaData().getDatabaseProductName();
            return producto != null && producto.toLowerCase(Locale.ROOT).contains("mysql");
        } catch (Exception ex) {
            log.warn("No se pudo detectar el motor de base de datos: {}", ex.getMessage());
            return false;
        }
    }

    private void relajarColumnaUsuario() {
        try {
            Integer existe = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.COLUMNS "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ciclos' AND COLUMN_NAME = 'usuario_id'",
                Integer.class
            );
            if (existe != null && existe > 0) {
                jdbcTemplate.execute("ALTER TABLE ciclos MODIFY COLUMN usuario_id BIGINT NULL");
            }
        } catch (Exception ex) {
            log.warn("No se pudo ajustar la columna usuario_id: {}", ex.getMessage());
        }
    }

    private void limpiarReferenciasInvalidas() {
        try {
            jdbcTemplate.execute(
                "UPDATE ciclos c LEFT JOIN usuarios u ON c.usuario_id = u.id "
                    + "SET c.usuario_id = NULL "
                    + "WHERE c.usuario_id IS NOT NULL AND u.id IS NULL"
            );
        } catch (Exception ex) {
            log.warn("No se pudieron limpiar los usuario_id inválidos: {}", ex.getMessage());
        }
    }

    private void eliminarIndiceNombreGlobal() {
        try {
            List<String> indices = jdbcTemplate.queryForList(
                "SELECT INDEX_NAME FROM information_schema.STATISTICS "
                    + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ciclos' "
                    + "AND NON_UNIQUE = 0 AND INDEX_NAME <> 'PRIMARY' "
                    + "GROUP BY INDEX_NAME "
                    + "HAVING SUM(COLUMN_NAME = 'nombre') = 1 AND COUNT(*) = 1",
                String.class
            );
            for (String indice : indices) {
                jdbcTemplate.execute("ALTER TABLE ciclos DROP INDEX `" + indice.replace("`", "") + "`");
                log.info("Se eliminó el índice único global de ciclos.nombre: {}", indice);
            }
        } catch (Exception ex) {
            log.warn("No se pudo eliminar el índice único global de ciclos.nombre: {}", ex.getMessage());
        }
    }

    private int contarCiclosSinUsuario() {
        try {
            Integer total = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM ciclos WHERE usuario_id IS NULL",
                Integer.class
            );
            return total == null ? 0 : total;
        } catch (Exception ex) {
            log.warn("No se pudieron contar los ciclos sin usuario: {}", ex.getMessage());
            return 0;
        }
    }

    private Usuario crearUsuarioLegado() {
        Usuario legado = Usuario.builder()
            .nombre("Usuario legado")
            .email(LEGACY_EMAIL)
            // Contraseña aleatoria: la cuenta no está pensada para iniciar sesión.
            .password(passwordEncoder.encode(UUID.randomUUID().toString()))
            .build();
        return usuarioRepository.save(legado);
    }
}
