package com.academictrack.backend.service;

import com.academictrack.backend.dto.CursoRequest;
import com.academictrack.backend.dto.EvaluacionRequest;
import com.academictrack.backend.dto.NotaUpdateRequest;
import com.academictrack.backend.entity.Curso;
import com.academictrack.backend.entity.Evaluacion;
import com.academictrack.backend.exception.BusinessException;
import com.academictrack.backend.exception.RecursoNoEncontradoException;
import com.academictrack.backend.repository.CursoRepository;
import com.academictrack.backend.repository.EvaluacionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CursoServiceTest {

    @Mock
    private CursoRepository cursoRepository;

    @Mock
    private EvaluacionRepository evaluacionRepository;

    @InjectMocks
    private CursoService cursoService;

    private Curso curso;
    private Evaluacion evaluacion1;
    private Evaluacion evaluacion2;

    @BeforeEach
    void setUp() {
        curso = new Curso();
        curso.setId(1L);
        curso.setCodigo("MAT101");
        curso.setNombre("Matemáticas");
        curso.setCreditos(4);

        evaluacion1 = new Evaluacion();
        evaluacion1.setId(1L);
        evaluacion1.setNombre("PC1");
        evaluacion1.setPesoPorcentaje(new BigDecimal("30.00"));
        evaluacion1.setNota(new BigDecimal("15.00"));
        evaluacion1.setCurso(curso);

        evaluacion2 = new Evaluacion();
        evaluacion2.setId(2L);
        evaluacion2.setNombre("Examen Parcial");
        evaluacion2.setPesoPorcentaje(new BigDecimal("40.00"));
        evaluacion2.setNota(new BigDecimal("12.00"));
        evaluacion2.setCurso(curso);
    }

    @Test
    void calcularPromedioActual_deberiaCalcularCorrectamente() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(Arrays.asList(evaluacion1, evaluacion2));

        var response = cursoService.obtenerCursoConPromedio(1L);

        // PC1: 15 * 30/100 = 4.5
        // Examen Parcial: 12 * 40/100 = 4.8
        // Total = 9.30
        assertEquals(new BigDecimal("9.30"), response.promedioActual());
        assertEquals(new BigDecimal("70.00"), response.porcentajeEvaluado());
        assertEquals("EN_RIESGO", response.estado());
    }

    @Test
    void calcularPromedioActual_conTodasNotas_aprobado() {
        Evaluacion evaluacion3 = new Evaluacion();
        evaluacion3.setId(3L);
        evaluacion3.setNombre("Examen Final");
        evaluacion3.setPesoPorcentaje(new BigDecimal("30.00"));
        evaluacion3.setNota(new BigDecimal("18.00"));
        evaluacion3.setCurso(curso);

        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(Arrays.asList(evaluacion1, evaluacion2, evaluacion3));

        var response = cursoService.obtenerCursoConPromedio(1L);

        // PC1: 15 * 30/100 = 4.5
        // Examen Parcial: 12 * 40/100 = 4.8
        // Examen Final: 18 * 30/100 = 5.4
        // Total = 14.70
        assertEquals(new BigDecimal("14.70"), response.promedioActual());
        assertEquals(new BigDecimal("100.00"), response.porcentajeEvaluado());
        assertEquals("APROBADO", response.estado());
    }

    @Test
    void calcularPromedioActual_sinNotas_enRiesgo() {
        Evaluacion e1 = new Evaluacion();
        e1.setId(1L);
        e1.setNombre("PC1");
        e1.setPesoPorcentaje(new BigDecimal("50.00"));
        e1.setNota(null);
        e1.setCurso(curso);

        Evaluacion e2 = new Evaluacion();
        e2.setId(2L);
        e2.setNombre("Examen");
        e2.setPesoPorcentaje(new BigDecimal("50.00"));
        e2.setNota(null);
        e2.setCurso(curso);

        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(Arrays.asList(e1, e2));

        var response = cursoService.obtenerCursoConPromedio(1L);

        assertEquals(new BigDecimal("0.00"), response.promedioActual());
        assertEquals(new BigDecimal("0.00"), response.porcentajeEvaluado());
        assertEquals("EN_RIESGO", response.estado());
    }

    @Test
    void calcularPromedioActual_todasEvaluadasDesaprobado() {
        Evaluacion e1 = new Evaluacion();
        e1.setId(1L);
        e1.setNombre("PC1");
        e1.setPesoPorcentaje(new BigDecimal("50.00"));
        e1.setNota(new BigDecimal("8.00"));
        e1.setCurso(curso);

        Evaluacion e2 = new Evaluacion();
        e2.setId(2L);
        e2.setNombre("Examen");
        e2.setPesoPorcentaje(new BigDecimal("50.00"));
        e2.setNota(new BigDecimal("9.00"));
        e2.setCurso(curso);

        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(Arrays.asList(e1, e2));

        var response = cursoService.obtenerCursoConPromedio(1L);

        // 8 * 50/100 = 4.0, 9 * 50/100 = 4.5, total = 8.5
        assertEquals(new BigDecimal("8.50"), response.promedioActual());
        assertEquals(new BigDecimal("100.00"), response.porcentajeEvaluado());
        assertEquals("DESAPROBADO", response.estado());
    }

    @Test
    void agregarEvaluacion_deberiaValidarSumaPesosNoExceda100() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.sumPesoPorcentajeByCursoId(1L)).thenReturn(new BigDecimal("80.00"));

        EvaluacionRequest request = new EvaluacionRequest("Nueva Evaluación", new BigDecimal("25.00"));

        assertThrows(BusinessException.class, () -> {
            cursoService.agregarEvaluacion(1L, request);
        });
    }

    @Test
    void agregarEvaluacion_deberiaPermitirSumaExacta100() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.sumPesoPorcentajeByCursoId(1L)).thenReturn(new BigDecimal("70.00"));
        when(evaluacionRepository.save(any(Evaluacion.class))).thenAnswer(inv -> inv.getArgument(0));

        EvaluacionRequest request = new EvaluacionRequest("Nueva Evaluación", new BigDecimal("30.00"));

        var response = cursoService.agregarEvaluacion(1L, request);

        assertNotNull(response);
        assertEquals("Nueva Evaluación", response.nombre());
        assertEquals(new BigDecimal("30.00"), response.pesoPorcentaje());
    }

    @Test
    void agregarEvaluacion_cursoNoExiste_deberiaLanzarExcepcion() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.empty());

        EvaluacionRequest request = new EvaluacionRequest("PC1", new BigDecimal("30.00"));

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.agregarEvaluacion(1L, request);
        });
    }

    @Test
    void actualizarNota_deberiaActualizarCorrectamente() {
        when(evaluacionRepository.findById(1L)).thenReturn(Optional.of(evaluacion1));
        when(evaluacionRepository.save(any(Evaluacion.class))).thenAnswer(inv -> inv.getArgument(0));

        NotaUpdateRequest request = new NotaUpdateRequest(new BigDecimal("18.00"));

        var response = cursoService.actualizarNota(1L, request);

        assertEquals(new BigDecimal("18.00"), response.nota());
        verify(evaluacionRepository).save(any(Evaluacion.class));
    }

    @Test
    void eliminarEvaluacion_deberiaEliminarSiExiste() {
        when(evaluacionRepository.existsById(1L)).thenReturn(true);

        cursoService.eliminarEvaluacion(1L);

        verify(evaluacionRepository).deleteById(1L);
    }

    @Test
    void eliminarEvaluacion_noExiste_deberiaLanzarExcepcion() {
        when(evaluacionRepository.existsById(1L)).thenReturn(false);

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.eliminarEvaluacion(1L);
        });
    }
}
