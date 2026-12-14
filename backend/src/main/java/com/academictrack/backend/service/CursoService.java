package com.academictrack.backend.service;

import com.academictrack.backend.dto.CursoRequest;
import com.academictrack.backend.dto.CursoResponse;
import com.academictrack.backend.dto.EvaluacionRequest;
import com.academictrack.backend.dto.EvaluacionResponse;
import com.academictrack.backend.dto.NotaUpdateRequest;
import com.academictrack.backend.entity.Ciclo;
import com.academictrack.backend.entity.Curso;
import com.academictrack.backend.entity.Evaluacion;
import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.exception.BusinessException;
import com.academictrack.backend.exception.RecursoNoEncontradoException;
import com.academictrack.backend.repository.CicloRepository;
import com.academictrack.backend.repository.CursoRepository;
import com.academictrack.backend.repository.EvaluacionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CursoService {

    private final CursoRepository cursoRepository;
    private final EvaluacionRepository evaluacionRepository;
    private final CicloRepository cicloRepository;
    private final UsuarioService usuarioService;

    @Transactional
    public CursoResponse crearCurso(Long cicloId, CursoRequest request) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Ciclo ciclo = cicloRepository.findByIdAndUsuarioId(cicloId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Ciclo no encontrado con id: " + cicloId));

        if (cursoRepository.existsByCicloIdAndCodigo(cicloId, request.codigo())) {
            throw new BusinessException("Ya existe un curso con código " + request.codigo() + " en este ciclo");
        }

        Curso curso = new Curso();
        curso.setCodigo(request.codigo());
        curso.setNombre(request.nombre());
        curso.setCreditos(request.creditos());
        curso.setCiclo(ciclo);

        Curso saved = cursoRepository.save(curso);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CursoResponse> obtenerCursosPorCiclo(Long cicloId) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        validarCicloDelUsuario(cicloId, usuario.getId());

        return cursoRepository.findByCicloId(cicloId).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public EvaluacionResponse agregarEvaluacion(Long cursoId, EvaluacionRequest request) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Curso curso = cursoRepository.findByIdAndCicloUsuarioId(cursoId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Curso no encontrado con id: " + cursoId));

        // Validar que la suma de pesos no exceda 100%
        BigDecimal sumaPesosActual = evaluacionRepository
            .sumPesoPorcentajeByCursoIdAndUsuarioId(cursoId, usuario.getId());
        if (sumaPesosActual == null) {
            sumaPesosActual = BigDecimal.ZERO;
        }
        BigDecimal nuevaSuma = sumaPesosActual.add(request.pesoPorcentaje());
        if (nuevaSuma.compareTo(new BigDecimal("100.00")) > 0) {
            throw new BusinessException("La suma de pesos porcentuales excede el 100%. Suma actual: " + sumaPesosActual + ", intentando agregar: " + request.pesoPorcentaje());
        }

        Evaluacion evaluacion = new Evaluacion();
        evaluacion.setNombre(request.nombre());
        evaluacion.setPesoPorcentaje(request.pesoPorcentaje());
        evaluacion.setNota(null);
        evaluacion.setCurso(curso);

        Evaluacion saved = evaluacionRepository.save(evaluacion);
        return toEvaluacionResponse(saved);
    }

    @Transactional
    public EvaluacionResponse actualizarNota(Long evaluacionId, NotaUpdateRequest request) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Evaluacion evaluacion = evaluacionRepository
            .findByIdAndCursoCicloUsuarioId(evaluacionId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Evaluación no encontrada con id: " + evaluacionId));

        evaluacion.setNota(request.nota());
        Evaluacion saved = evaluacionRepository.save(evaluacion);
        return toEvaluacionResponse(saved);
    }

    @Transactional
    public void eliminarEvaluacion(Long evaluacionId) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Evaluacion evaluacion = evaluacionRepository
            .findByIdAndCursoCicloUsuarioId(evaluacionId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Evaluación no encontrada con id: " + evaluacionId));

        evaluacionRepository.delete(evaluacion);
    }

    @Transactional(readOnly = true)
    public CursoResponse obtenerCursoConPromedio(Long cursoId) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        Curso curso = cursoRepository.findByIdAndCicloUsuarioId(cursoId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Curso no encontrado con id: " + cursoId));
        return toResponse(curso);
    }

    @Transactional(readOnly = true)
    public List<EvaluacionResponse> obtenerEvaluacionesPorCurso(Long cursoId) {
        Usuario usuario = usuarioService.obtenerUsuarioActual();
        cursoRepository.findByIdAndCicloUsuarioId(cursoId, usuario.getId())
            .orElseThrow(() -> new RecursoNoEncontradoException("Curso no encontrado con id: " + cursoId));

        List<Evaluacion> evaluaciones = evaluacionRepository.findByCursoId(cursoId);
        return evaluaciones.stream()
            .map(this::toEvaluacionResponse)
            .collect(Collectors.toList());
    }

    private void validarCicloDelUsuario(Long cicloId, Long usuarioId) {
        if (cicloRepository.findByIdAndUsuarioId(cicloId, usuarioId).isEmpty()) {
            throw new RecursoNoEncontradoException("Ciclo no encontrado con id: " + cicloId);
        }
    }

    private CursoResponse toResponse(Curso curso) {
        List<Evaluacion> evaluaciones = evaluacionRepository.findByCursoId(curso.getId());

        BigDecimal promedioActual = calcularPromedioActual(evaluaciones);
        BigDecimal porcentajeEvaluado = calcularPorcentajeEvaluado(evaluaciones);
        String estado = determinarEstado(promedioActual, porcentajeEvaluado);

        return new CursoResponse(
            curso.getId(),
            curso.getCodigo(),
            curso.getNombre(),
            curso.getCreditos(),
            promedioActual,
            porcentajeEvaluado,
            estado
        );
    }

    private EvaluacionResponse toEvaluacionResponse(Evaluacion evaluacion) {
        return new EvaluacionResponse(
            evaluacion.getId(),
            evaluacion.getNombre(),
            evaluacion.getPesoPorcentaje(),
            evaluacion.getNota()
        );
    }

    private BigDecimal calcularPromedioActual(List<Evaluacion> evaluaciones) {
        BigDecimal suma = BigDecimal.ZERO;
        for (Evaluacion e : evaluaciones) {
            if (e.getNota() != null) {
                BigDecimal aporte = e.getNota()
                    .multiply(e.getPesoPorcentaje())
                    .divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP);
                suma = suma.add(aporte);
            }
        }
        return suma.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calcularPorcentajeEvaluado(List<Evaluacion> evaluaciones) {
        BigDecimal suma = BigDecimal.ZERO;
        for (Evaluacion e : evaluaciones) {
            if (e.getNota() != null) {
                suma = suma.add(e.getPesoPorcentaje());
            }
        }
        return suma.setScale(2, RoundingMode.HALF_UP);
    }

    private String determinarEstado(BigDecimal promedioActual, BigDecimal porcentajeEvaluado) {
        if (promedioActual == null) promedioActual = BigDecimal.ZERO;
        if (porcentajeEvaluado == null) porcentajeEvaluado = BigDecimal.ZERO;

        BigDecimal notaAprobatoria = new BigDecimal("10.50");
        BigDecimal cien = new BigDecimal("100.00");

        if (promedioActual.compareTo(notaAprobatoria) >= 0) {
            return "APROBADO";
        } else if (porcentajeEvaluado.compareTo(cien) >= 0) {
            return "DESAPROBADO";
        } else {
            return "EN_RIESGO";
        }
    }
}
