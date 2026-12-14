package com.academictrack.backend.integration;

import com.academictrack.backend.dto.CicloRequest;
import com.academictrack.backend.dto.CursoRequest;
import com.academictrack.backend.dto.EvaluacionRequest;
import com.academictrack.backend.dto.NotaUpdateRequest;
import com.academictrack.backend.dto.RegisterRequest;
import com.academictrack.backend.repository.CicloRepository;
import com.academictrack.backend.repository.CursoRepository;
import com.academictrack.backend.repository.EvaluacionRepository;
import com.academictrack.backend.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private CicloRepository cicloRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private EvaluacionRepository evaluacionRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    private String token;

    @BeforeEach
    void setUp() throws Exception {
        evaluacionRepository.deleteAll();
        cursoRepository.deleteAll();
        cicloRepository.deleteAll();
        usuarioRepository.deleteAll();

        token = registrarUsuario("Ana Torres", "ana@test.com", "secreto123");
    }

    @Test
    void flujoCompleto_crearCicloCursoEvaluacionesActualizarNota_consultarPromedio() throws Exception {
        // 1. Crear ciclo
        CicloRequest cicloRequest = new CicloRequest("2026-I");
        String cicloResponse = mockMvc.perform(auth(post("/api/v1/ciclos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(cicloRequest)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").exists())
            .andExpect(jsonPath("$.nombre").value("2026-I"))
            .andExpect(jsonPath("$.activo").value(false))
            .andReturn().getResponse().getContentAsString();

        Long cicloId = objectMapper.readTree(cicloResponse).get("id").asLong();

        // 2. Crear curso en el ciclo
        CursoRequest cursoRequest = new CursoRequest("CS101", "Programación I", 4);
        String cursoResponse = mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(cursoRequest)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").exists())
            .andExpect(jsonPath("$.codigo").value("CS101"))
            .andExpect(jsonPath("$.nombre").value("Programación I"))
            .andExpect(jsonPath("$.creditos").value(4))
            .andExpect(jsonPath("$.estado").value("EN_RIESGO"))
            .andReturn().getResponse().getContentAsString();

        Long cursoId = objectMapper.readTree(cursoResponse).get("id").asLong();

        // 3. Crear evaluaciones
        EvaluacionRequest eval1 = new EvaluacionRequest("Parcial 1", new BigDecimal("30"));
        String respuesta1 = mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(eval1)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nombre").value("Parcial 1"))
            .andExpect(jsonPath("$.pesoPorcentaje").value(30))
            .andReturn().getResponse().getContentAsString();
        long evaluacionId1 = objectMapper.readTree(respuesta1).get("id").asLong();

        EvaluacionRequest eval2 = new EvaluacionRequest("Parcial 2", new BigDecimal("30"));
        String respuesta2 = mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(eval2)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nombre").value("Parcial 2"))
            .andExpect(jsonPath("$.pesoPorcentaje").value(30))
            .andReturn().getResponse().getContentAsString();
        long evaluacionId2 = objectMapper.readTree(respuesta2).get("id").asLong();

        EvaluacionRequest eval3 = new EvaluacionRequest("Final", new BigDecimal("40"));
        String respuesta3 = mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(eval3)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nombre").value("Final"))
            .andExpect(jsonPath("$.pesoPorcentaje").value(40))
            .andReturn().getResponse().getContentAsString();
        long evaluacionId3 = objectMapper.readTree(respuesta3).get("id").asLong();

        // 4. Verificar la suma de pesos guardada para el curso
        org.junit.jupiter.api.Assertions.assertEquals(0,
            evaluacionRepository.sumPesoPorcentajeByCursoId(cursoId).compareTo(new BigDecimal("100")));

        // 5. Actualizar nota del primer parcial
        NotaUpdateRequest nota1 = new NotaUpdateRequest(new BigDecimal("15.5"));
        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", evaluacionId1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(nota1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nota").value(15.5));

        // 6. Actualizar nota del segundo parcial
        NotaUpdateRequest nota2 = new NotaUpdateRequest(new BigDecimal("17.0"));
        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", evaluacionId2))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(nota2)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nota").value(17.0));

        // 7. Actualizar nota del final
        NotaUpdateRequest nota3 = new NotaUpdateRequest(new BigDecimal("18.5"));
        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", evaluacionId3))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(nota3)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nota").value(18.5));

        // 8. Consultar promedio ponderado del curso
        mockMvc.perform(auth(get("/api/v1/ciclos/" + cicloId + "/cursos/" + cursoId)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.promedioActual").value(17.15))
            .andExpect(jsonPath("$.porcentajeEvaluado").value(100.0))
            .andExpect(jsonPath("$.estado").value("APROBADO"));

        // 9. Consultar promedio ponderado del ciclo
        mockMvc.perform(auth(get("/api/v1/ciclos/" + cicloId)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.promedioPonderado").value(17.15));
    }

    @Test
    void crearCiclo_validaNombreObligatorio() throws Exception {
        CicloRequest request = new CicloRequest("");
        mockMvc.perform(auth(post("/api/v1/ciclos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));
    }

    @Test
    void crearCurso_validaCreditosPositivos() throws Exception {
        Long cicloId = crearCiclo("2026-I");

        CursoRequest request = new CursoRequest("CS101", "Test", 0);
        mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));
    }

    @Test
    void crearCurso_validaCodigoUnicoPorCiclo() throws Exception {
        Long cicloId = crearCiclo("2026-I");

        CursoRequest request = new CursoRequest("CS101", "Test", 4);
        mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated());

        CursoRequest request2 = new CursoRequest("CS101", "Test 2", 3);
        mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request2)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de negocio"));
    }

    @Test
    void crearEvaluacion_rechazaPesoAusenteONulo() throws Exception {
        for (String body : new String[]{"{\"nombre\":\"PC1\"}", "{\"nombre\":\"PC1\",\"pesoPorcentaje\":null}"}) {
            mockMvc.perform(auth(post("/api/v1/cursos/1/evaluaciones"))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detallesMap.pesoPorcentaje").exists());
        }
    }

    @Test
    void crearEvaluacion_validaRangoDePeso() throws Exception {
        Long cicloId = crearCiclo("2026-I");
        Long cursoId = crearCurso(cicloId, "CS101", "Test", 4);

        EvaluacionRequest request = new EvaluacionRequest("Test", new BigDecimal("0"));
        mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));

        EvaluacionRequest request2 = new EvaluacionRequest("Test", new BigDecimal("101"));
        mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request2)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));
    }

    @Test
    void actualizarNota_validaNotaEntre0y20() throws Exception {
        Long cicloId = crearCiclo("2026-I");
        Long cursoId = crearCurso(cicloId, "CS101", "Test", 4);
        Long evalId = crearEvaluacion(cursoId, "Parcial", new BigDecimal("100"));

        // Test nota < 0
        mockMvc.perform(auth(put("/api/v1/evaluaciones/" + evalId + "/nota"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new NotaUpdateRequest(new BigDecimal("-1")))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));

        // Test nota > 20
        mockMvc.perform(auth(put("/api/v1/evaluaciones/" + evalId + "/nota"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new NotaUpdateRequest(new BigDecimal("21")))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));
    }

    @Test
    void actualizarNota_validaSumaPesosNoSupera100() throws Exception {
        Long cicloId = crearCiclo("2026-I");
        Long cursoId = crearCurso(cicloId, "CS101", "Test", 4);

        EvaluacionRequest eval1 = new EvaluacionRequest("Parcial 1", new BigDecimal("60"));
        mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(eval1)))
            .andExpect(status().isCreated());

        EvaluacionRequest eval2 = new EvaluacionRequest("Parcial 2", new BigDecimal("60"));
        mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(eval2)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de negocio"));
    }

    @Test
    void consultarCursoNoExistente_retorna404() throws Exception {
        mockMvc.perform(auth(get("/api/v1/ciclos/1/cursos/999")))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("Recurso no encontrado"));
    }

    @Test
    void consultarEvaluacionNoExistente_retorna404() throws Exception {
        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", 999))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new NotaUpdateRequest(new BigDecimal("10")))))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.mensaje").value("Evaluación no encontrada con id: 999"))
            .andExpect(jsonPath("$.error").value("Recurso no encontrado"));
    }

    @Test
    void peticionSinToken_retorna401() throws Exception {
        mockMvc.perform(get("/api/v1/ciclos"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("No autorizado"));
    }

    @Test
    void peticionConTokenInvalido_retorna401() throws Exception {
        mockMvc.perform(get("/api/v1/ciclos")
                .header("Authorization", "Bearer token.invalido.firmado"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void usuarioNoPuedeVerNiModificarDatosDeOtroUsuario() throws Exception {
        Long cicloId = crearCiclo("2026-I");
        Long cursoId = crearCurso(cicloId, "CS101", "Test", 4);
        Long evaluacionId = crearEvaluacion(cursoId, "Parcial", new BigDecimal("40"));

        token = registrarUsuario("Beto Ruiz", "beto@test.com", "secreto123");

        mockMvc.perform(auth(get("/api/v1/ciclos")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(auth(get("/api/v1/ciclos/" + cicloId)))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(get("/api/v1/ciclos/" + cicloId + "/cursos")))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(get("/api/v1/ciclos/" + cicloId + "/cursos/" + cursoId)))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CursoRequest("CS102", "Ajeno", 3))))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new EvaluacionRequest("Ajeno", new BigDecimal("10")))))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(put("/api/v1/evaluaciones/" + evaluacionId + "/nota"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new NotaUpdateRequest(new BigDecimal("20")))))
            .andExpect(status().isNotFound());

        mockMvc.perform(auth(delete("/api/v1/evaluaciones/" + evaluacionId)))
            .andExpect(status().isNotFound());
    }

    @Test
    void usuarioSoloListaSusPropiosCiclos() throws Exception {
        crearCiclo("2026-I");

        token = registrarUsuario("Beto Ruiz", "beto@test.com", "secreto123");
        Long cicloAjeno = crearCiclo("2026-I");

        mockMvc.perform(auth(get("/api/v1/ciclos")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].id").value(cicloAjeno));
    }

    @Test
    void perfilProtegidoYEscalaInvalida() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/v1/auth/sistema")).andExpect(status().isUnauthorized());
        for (String body : new String[]{"{}", "{\"sistemaCalificacion\":\"NO_EXISTE\"}"}) {
            mockMvc.perform(auth(patch("/api/v1/auth/sistema")).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
        }
    }

    @Test
    void cambioDeSistemaRecalculaCursoYRespetaLasNotasExistentes() throws Exception {
        Long ciclo = crearCiclo("2026");
        Long curso = crearCurso(ciclo, "ALG", "Álgebra", 4);
        Long parcial = crearEvaluacion(curso, "Parcial", new BigDecimal("70"));
        crearEvaluacion(curso, "Práctica", BigDecimal.TEN);
        String url = "/api/v1/ciclos/" + ciclo + "/cursos/" + curso;
        String nota = "/api/v1/evaluaciones/" + parcial + "/nota";
        mockMvc.perform(auth(put(nota)).contentType(MediaType.APPLICATION_JSON).content("{\"nota\":4}"))
            .andExpect(status().isOk());
        mockMvc.perform(auth(get(url)))
            .andExpect(jsonPath("$.estadoMeta").value("INALCANZABLE"))
            .andExpect(jsonPath("$.notaMinimaNecesaria").value(29));
        mockMvc.perform(auth(patch("/api/v1/auth/sistema")).contentType(MediaType.APPLICATION_JSON)
                .content("{\"sistemaCalificacion\":\"CHILE_7\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.escalaMin").value(1))
            .andExpect(jsonPath("$.escalaMax").value(7))
            .andExpect(jsonPath("$.decimalesFinal").value(1));
        mockMvc.perform(auth(get("/api/v1/auth/me")))
            .andExpect(jsonPath("$.sistemaCalificacion").value("CHILE_7"))
            .andExpect(jsonPath("$.token").doesNotExist())
            .andExpect(jsonPath("$.password").doesNotExist());
        mockMvc.perform(auth(get(url)))
            .andExpect(jsonPath("$.promedioExacto").value(2.8))
            .andExpect(jsonPath("$.notaFinalRedondeada").value(2.8))
            .andExpect(jsonPath("$.pesoEvaluado").value(70))
            .andExpect(jsonPath("$.pesoPendiente").value(30))
            .andExpect(jsonPath("$.estadoMeta").value("ALCANZABLE"))
            .andExpect(jsonPath("$.notaMinimaNecesaria").value(3.84));
        for (String valor : new String[]{"0.99", "7.01", "4.001"}) {
            mockMvc.perform(auth(put(nota)).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"nota\":" + valor + "}"))
                .andExpect(status().isBadRequest());
        }
        mockMvc.perform(auth(put(nota)).contentType(MediaType.APPLICATION_JSON).content("{\"nota\":7}"))
            .andExpect(status().isOk());
        mockMvc.perform(auth(get(url))).andExpect(jsonPath("$.estadoMeta").value("YA_APROBADO"));
        mockMvc.perform(auth(patch("/api/v1/auth/sistema")).contentType(MediaType.APPLICATION_JSON)
                .content("{\"sistemaCalificacion\":\"COLOMBIA_5\"}"))
            .andExpect(status().isBadRequest());
        mockMvc.perform(auth(get("/api/v1/auth/me")))
            .andExpect(jsonPath("$.sistemaCalificacion").value("CHILE_7"));
        mockMvc.perform(auth(get(url))).andExpect(jsonPath("$.promedioExacto").value(4.9));
    }

    @Test
    void peruEvaluaElPromedioExactoAunqueSeMuestreComoOnceConCincuenta() throws Exception {
        Long ciclo = crearCiclo("2026");
        Long curso = crearCurso(ciclo, "MAT", "Matemáticas", 4);
        Long parcial = crearEvaluacion(curso, "Parcial", new BigDecimal("99.99"));
        Long cierre = crearEvaluacion(curso, "Final", new BigDecimal("0.01"));
        String url = "/api/v1/ciclos/" + ciclo + "/cursos/" + curso;
        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", parcial))
                .contentType(MediaType.APPLICATION_JSON).content("{\"nota\":11.50}"))
            .andExpect(status().isOk());
        mockMvc.perform(auth(get(url)))
            .andExpect(jsonPath("$.estadoMeta").value("ALCANZABLE"))
            .andExpect(jsonPath("$.notaMinimaNecesaria").value(11.5));

        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", cierre))
                .contentType(MediaType.APPLICATION_JSON).content("{\"nota\":11.49}"))
            .andExpect(status().isOk());
        mockMvc.perform(auth(get(url)))
            .andExpect(jsonPath("$.promedioActual").value(11.5))
            .andExpect(jsonPath("$.promedioExacto").value(11.499999))
            .andExpect(jsonPath("$.notaFinalRedondeada").value(11))
            .andExpect(jsonPath("$.estadoMeta").value("DESAPROBADO_FINAL"));

        mockMvc.perform(auth(put("/api/v1/evaluaciones/{id}/nota", cierre))
                .contentType(MediaType.APPLICATION_JSON).content("{\"nota\":11.50}"))
            .andExpect(status().isOk());
        mockMvc.perform(auth(get(url)))
            .andExpect(jsonPath("$.promedioExacto").value(11.5))
            .andExpect(jsonPath("$.notaFinalRedondeada").value(12))
            .andExpect(jsonPath("$.notaMinimaNecesaria").isEmpty())
            .andExpect(jsonPath("$.estadoMeta").value("APROBADO_FINAL"));
    }

    private String registrarUsuario(String nombre, String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(new RegisterRequest(nombre, email, password));
        String response = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").exists())
            .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }

    private Long crearCiclo(String nombre) throws Exception {
        String response = mockMvc.perform(auth(post("/api/v1/ciclos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CicloRequest(nombre))))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("id").asLong();
    }

    private Long crearCurso(Long cicloId, String codigo, String nombre, int creditos) throws Exception {
        String response = mockMvc.perform(auth(post("/api/v1/ciclos/" + cicloId + "/cursos"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CursoRequest(codigo, nombre, creditos))))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("id").asLong();
    }

    private Long crearEvaluacion(Long cursoId, String nombre, BigDecimal peso) throws Exception {
        String response = mockMvc.perform(auth(post("/api/v1/cursos/" + cursoId + "/evaluaciones"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new EvaluacionRequest(nombre, peso))))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("id").asLong();
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder builder) {
        return builder.header("Authorization", "Bearer " + token);
    }
}
