package com.academictrack.backend.service;

import com.academictrack.backend.dto.CicloRequest;
import com.academictrack.backend.dto.CicloResponse;
import com.academictrack.backend.entity.Ciclo;
import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.exception.BusinessException;
import com.academictrack.backend.exception.RecursoNoEncontradoException;
import com.academictrack.backend.repository.CicloRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CicloService {

    private final CicloRepository cicloRepository;
    private final CursoService cursoService;
    private final UsuarioService usuarioService;

    @Transactional
    public CicloResponse crearCiclo(CicloRequest request) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();

        if (cicloRepository.existsByNombreAndUsuarioId(request.nombre(), usuario.getId())) {
            throw new BusinessException("Ya existe un ciclo con el nombre: " + request.nombre());
        }

        Ciclo ciclo = new Ciclo();
        ciclo.setNombre(request.nombre());
        ciclo.setUsuario(usuario);
        // activo defaults to false

        Ciclo saved = cicloRepository.save(ciclo);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CicloResponse> obtenerTodos() {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        return cicloRepository.findByUsuarioId(usuario.getId()).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CicloResponse obtenerPorId(Long id) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Ciclo ciclo = cicloRepository.findByIdAndUsuarioId(id, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Ciclo no encontrado con id: " + id));
        return toResponse(ciclo);
    }

    private CicloResponse toResponse(Ciclo ciclo) {
        BigDecimal promedioPonderado = calcularPromedioPonderado(ciclo.getId());
        return new CicloResponse(
            ciclo.getId(),
            ciclo.getNombre(),
            ciclo.isActivo(),
            promedioPonderado
        );
    }

    private BigDecimal calcularPromedioPonderado(Long cicloId) {
        List<com.academictrack.backend.dto.CursoResponse> cursos = cursoService.obtenerCursosPorCiclo(cicloId);

        if (cursos.isEmpty()) {
            return BigDecimal.ZERO.setScale(2);
        }

        BigDecimal sumaPonderada = BigDecimal.ZERO;
        BigDecimal sumaCreditos = BigDecimal.ZERO;

        for (com.academictrack.backend.dto.CursoResponse curso : cursos) {
            BigDecimal promedio = curso.promedioActual();
            BigDecimal creditos = BigDecimal.valueOf(curso.creditos());
            sumaPonderada = sumaPonderada.add(promedio.multiply(creditos));
            sumaCreditos = sumaCreditos.add(creditos);
        }

        if (sumaCreditos.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO.setScale(2);
        }

        return sumaPonderada.divide(sumaCreditos, 2, RoundingMode.HALF_UP);
    }
}
