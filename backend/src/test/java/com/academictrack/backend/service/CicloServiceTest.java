package com.academictrack.backend.service;

import com.academictrack.backend.dto.CicloRequest;
import com.academictrack.backend.dto.CicloResponse;
import com.academictrack.backend.dto.CursoResponse;
import com.academictrack.backend.strategy.EstadoMeta;
import com.academictrack.backend.entity.Ciclo;
import com.academictrack.backend.entity.Usuario;
import com.academictrack.backend.exception.BusinessException;
import com.academictrack.backend.exception.RecursoNoEncontradoException;
import com.academictrack.backend.repository.CicloRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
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
class CicloServiceTest {

    @Mock
    private CicloRepository cicloRepository;

    @Mock
    private CursoService cursoService;

    @Mock
    private UsuarioService usuarioService;

    @InjectMocks
    private CicloService cicloService;

    private Ciclo ciclo;
    private Usuario usuario;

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
        ciclo.setActivo(true);
        ciclo.setUsuario(usuario);

        when(usuarioService.obtenerUsuarioActual()).thenReturn(usuario);
    }

    @Test
    void crearCiclo_deberiaCrearExitosamente() {
        when(cicloRepository.existsByNombreAndUsuarioId("2026-I", 1L)).thenReturn(false);
        when(cicloRepository.save(any(Ciclo.class))).thenAnswer(inv -> inv.getArgument(0));

        CicloRequest request = new CicloRequest("2026-I");
        CicloResponse response = cicloService.crearCiclo(request);

        assertNotNull(response);
        assertEquals("2026-I", response.nombre());
        assertFalse(response.activo());
        assertEquals(new BigDecimal("0.00"), response.promedioPonderado());

        ArgumentCaptor<Ciclo> captor = ArgumentCaptor.forClass(Ciclo.class);
        verify(cicloRepository).save(captor.capture());
        assertNotNull(captor.getValue().getUsuario());
        assertEquals(1L, captor.getValue().getUsuario().getId());
    }

    @Test
    void crearCiclo_nombreDuplicado_deberiaLanzarExcepcion() {
        when(cicloRepository.existsByNombreAndUsuarioId("2026-I", 1L)).thenReturn(true);

        CicloRequest request = new CicloRequest("2026-I");

        assertThrows(BusinessException.class, () -> {
            cicloService.crearCiclo(request);
        });
        verify(cicloRepository, never()).save(any(Ciclo.class));
    }

    @Test
    void obtenerTodos_deberiaRetornarSoloLosCiclosDelUsuario() {
        Ciclo ciclo2 = new Ciclo();
        ciclo2.setId(2L);
        ciclo2.setNombre("2026-II");
        ciclo2.setActivo(true);
        ciclo2.setUsuario(usuario);

        when(cicloRepository.findByUsuarioId(1L)).thenReturn(Arrays.asList(ciclo, ciclo2));
        when(cursoService.obtenerCursosPorCiclo(anyLong())).thenReturn(Collections.emptyList());

        List<CicloResponse> response = cicloService.obtenerTodos();

        assertEquals(2, response.size());
        assertEquals("2026-I", response.get(0).nombre());
        assertEquals("2026-II", response.get(1).nombre());
        verify(cicloRepository).findByUsuarioId(1L);
    }

    @Test
    void obtenerPorId_deberiaRetornarCiclo() {
        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoService.obtenerCursosPorCiclo(1L)).thenReturn(Collections.emptyList());

        CicloResponse response = cicloService.obtenerPorId(1L);

        assertNotNull(response);
        assertEquals("2026-I", response.nombre());
        assertEquals(new BigDecimal("0.00"), response.promedioPonderado());
    }

    @Test
    void obtenerPorId_noExiste_deberiaLanzarExcepcion() {
        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cicloService.obtenerPorId(1L);
        });
    }

    @Test
    void obtenerPorId_deOtroUsuario_deberiaLanzarExcepcion() {
        when(cicloRepository.findByIdAndUsuarioId(99L, 1L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> {
            cicloService.obtenerPorId(99L);
        });
    }

    @Test
    void calcularPromedioPonderado_cicloVacio_deberiaRetornarCero() {
        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoService.obtenerCursosPorCiclo(1L)).thenReturn(Collections.emptyList());

        CicloResponse response = cicloService.obtenerPorId(1L);

        assertEquals(new BigDecimal("0.00"), response.promedioPonderado());
    }

    @Test
    void calcularPromedioPonderado_conCursos_deberiaCalcularCorrectamente() {
        CursoResponse curso1 = new CursoResponse(1L, "MAT101", "Matemáticas", 4, new BigDecimal("15.00"), new BigDecimal("15"),
            new BigDecimal("100.00"), BigDecimal.ZERO, null, EstadoMeta.APROBADO_FINAL);
        CursoResponse curso2 = new CursoResponse(2L, "FIS101", "Física", 3, new BigDecimal("12.00"), new BigDecimal("12"),
            new BigDecimal("100.00"), BigDecimal.ZERO, null, EstadoMeta.APROBADO_FINAL);

        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoService.obtenerCursosPorCiclo(1L)).thenReturn(Arrays.asList(curso1, curso2));

        CicloResponse response = cicloService.obtenerPorId(1L);

        // (15.0 * 4 + 12.0 * 3) / (4 + 3) = (60 + 36) / 7 = 96/7 = 13.714... = 13.71
        assertEquals(new BigDecimal("13.71"), response.promedioPonderado());
    }

    @Test
    void calcularPromedioPonderado_unSoloCurso_deberiaRetornarPromedioDelCurso() {
        CursoResponse curso1 = new CursoResponse(1L, "MAT101", "Matemáticas", 4, new BigDecimal("16.50"), new BigDecimal("17"),
            new BigDecimal("100.00"), BigDecimal.ZERO, null, EstadoMeta.APROBADO_FINAL);

        when(cicloRepository.findByIdAndUsuarioId(1L, 1L)).thenReturn(Optional.of(ciclo));
        when(cursoService.obtenerCursosPorCiclo(1L)).thenReturn(Collections.singletonList(curso1));

        CicloResponse response = cicloService.obtenerPorId(1L);

        assertEquals(new BigDecimal("16.50"), response.promedioPonderado());
    }
}
