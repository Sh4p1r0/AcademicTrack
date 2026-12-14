package com.academictrack.backend.service;

import com.academictrack.backend.dto.CursoRequest;
import com.academictrack.backend.dto.EvaluacionRequest;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CursoServiceTest {

    @Mock
    private CursoRepository cursoRepository;

    @Mock
    private EvaluacionRepository evaluacionRepository;

    @Mock
    private CicloRepository cicloRepository;

    @Mock
    private UsuarioService usuarioService;

    @InjectMocks
    private CursoService cursoService;

    private Curso curso;
    private Ciclo ciclo;
    private Usuario usuario;
    private Evaluacion evaluacion1;
    private Evaluacion evaluacion2;

    @BeforeEach
    void setUp() {
        usuario = Usuario.builder()
            .id(1L)
            .nombre("Ana Torres")
            .email("ana@test.com")
            .password("irrelevante")
            .build();

        ciclo = new Ciclo();
        ciclo.setId(1L);
        ciclo.setNombre("2026-I");
        ciclo.setUsuario(usuario);

        curso = new Curso();
        curso.setId(1L);
        curso.setCodigo("MAT101");
        curso.setNombre("Matemáticas");
        curso.setCreditos(4);
        curso.setCiclo(ciclo);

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

        lenient().when(usuarioService.obtenerUsuarioActual()).thenReturn(usuario);
    }

    @Test
    void crearCurso_deberiaGuardarEnCicloDelUsuario() {
        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoRepository.existsByCicloIdAndCodigo(1L, "CS101")).thenReturn(false);
        when(cursoRepository.save(any(Curso.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = cursoService.crearCurso(1L, new CursoRequest("CS101", "Programación I", 4));

        assertNotNull(response);
        assertEquals("CS101", response.codigo());
        assertEquals("Programación I", response.nombre());
    }

    @Test
    void crearCurso_cicloDeOtroUsuario_deberiaLanzarExcepcion() {
        when(cicloRepository.findByIdAndUsuarioId(99L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.crearCurso(99L, new CursoRequest("CS101", "Programación I", 4));
        });
        verify(cursoRepository, never()).save(any(Curso.class));
    }

    @Test
    void calcularPromedioActual_deberiaCalcularCorrectamente() {
        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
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

        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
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

        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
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

        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(Arrays.asList(e1, e2));

        var response = cursoService.obtenerCursoConPromedio(1L);

        // 8 * 50/100 = 4.0, 9 * 50/100 = 4.5, total = 8.5
        assertEquals(new BigDecimal("8.50"), response.promedioActual());
        assertEquals(new BigDecimal("100.00"), response.porcentajeEvaluado());
        assertEquals("DESAPROBADO", response.estado());
    }

    @Test
    void obtenerCursoConPromedio_deOtroUsuario_deberiaLanzarExcepcion() {
        when(cursoRepository.findByIdAndCicloUsuarioId(99L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.obtenerCursoConPromedio(99L);
        });
    }

    @Test
    void agregarEvaluacion_deberiaValidarSumaPesosNoExceda100() {
        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.sumPesoPorcentajeByCursoIdAndUsuarioId(1L, 1L))
            .thenReturn(new BigDecimal("80.00"));

        EvaluacionRequest request = new EvaluacionRequest("Nueva Evaluación", new BigDecimal("25.00"));

        assertThrows(BusinessException.class, () -> {
            cursoService.agregarEvaluacion(1L, request);
        });
    }

    @Test
    void agregarEvaluacion_deberiaPermitirSumaExacta100() {
        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(curso));
        when(evaluacionRepository.sumPesoPorcentajeByCursoIdAndUsuarioId(1L, 1L))
            .thenReturn(new BigDecimal("70.00"));
        when(evaluacionRepository.save(any(Evaluacion.class))).thenAnswer(inv -> inv.getArgument(0));

        EvaluacionRequest request = new EvaluacionRequest("Nueva Evaluación", new BigDecimal("30.00"));

        var response = cursoService.agregarEvaluacion(1L, request);

        assertNotNull(response);
        assertEquals("Nueva Evaluación", response.nombre());
        assertEquals(new BigDecimal("30.00"), response.pesoPorcentaje());
    }

    @Test
    void agregarEvaluacion_cursoNoExiste_deberiaLanzarExcepcion() {
        when(cursoRepository.findByIdAndCicloUsuarioId(1L, 1L)).thenReturn(Optional.empty());

        EvaluacionRequest request = new EvaluacionRequest("PC1", new BigDecimal("30.00"));

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.agregarEvaluacion(1L, request);
        });
    }

    @Test
    void actualizarNota_deberiaActualizarCorrectamente() {
        when(usuarioService.obtenerParaActualizarNotas()).thenReturn(usuario);
        when(evaluacionRepository.findByIdAndCursoCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(evaluacion1));
        when(evaluacionRepository.save(any(Evaluacion.class))).thenAnswer(inv -> inv.getArgument(0));

        NotaUpdateRequest request = new NotaUpdateRequest(new BigDecimal("18.00"));

        var response = cursoService.actualizarNota(1L, request);

        assertEquals(new BigDecimal("18.00"), response.nota());
        verify(evaluacionRepository).save(any(Evaluacion.class));
    }

    @Test
    void actualizarNota_deOtroUsuario_deberiaLanzarExcepcion() {
        when(usuarioService.obtenerParaActualizarNotas()).thenReturn(usuario);
        when(evaluacionRepository.findByIdAndCursoCicloUsuarioId(99L, 1L)).thenReturn(Optional.empty());

        NotaUpdateRequest request = new NotaUpdateRequest(new BigDecimal("18.00"));

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.actualizarNota(99L, request);
        });
    }

    @Test
    void eliminarEvaluacion_deberiaEliminarSiEsDelUsuario() {
        when(evaluacionRepository.findByIdAndCursoCicloUsuarioId(1L, 1L)).thenReturn(Optional.of(evaluacion1));

        cursoService.eliminarEvaluacion(1L);

        verify(evaluacionRepository).delete(evaluacion1);
    }

    @Test
    void eliminarEvaluacion_noExiste_deberiaLanzarExcepcion() {
        when(evaluacionRepository.findByIdAndCursoCicloUsuarioId(1L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.eliminarEvaluacion(1L);
        });
        verify(evaluacionRepository, never()).delete(any(Evaluacion.class));
    }

    @Test
    void obtenerCursosPorCiclo_deberiaValidarPropiedadDelCiclo() {
        when(cicloRepository.findByIdAndUsuarioId(99L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cursoService.obtenerCursosPorCiclo(99L);
        });
    }

    @Test
    void obtenerCursosPorCiclo_deberiaListarSoloCursosDelCicloPropio() {
        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoRepository.findByCicloId(1L)).thenReturn(List.of(curso));
        when(evaluacionRepository.findByCursoId(1L)).thenReturn(List.of(evaluacion1));

        var response = cursoService.obtenerCursosPorCiclo(1L);

        assertEquals(1, response.size());
        assertEquals("MAT101", response.get(0).codigo());
        assertEquals(new BigDecimal("4.50"), response.get(0).promedioActual());
    }
}
