package com.academictrack.backend.integration;

import com.academictrack.backend.dto.LoginRequest;
import com.academictrack.backend.dto.RegisterRequest;
import com.academictrack.backend.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UsuarioRepository usuarioRepository;

    @BeforeEach
    void setUp() {
        usuarioRepository.deleteAll();
    }

    @Test
    void registrar_deberiaDevolverTokenYUsuario() throws Exception {
        String response = mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Ana Torres", "ana@test.com", "secreto123"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.sistemaCalificacion").value("PERU_20"))
            .andExpect(jsonPath("$.notaObjetivoEfectiva").value(11.5))
            .andExpect(jsonPath("$.nombre").value("Ana Torres"))
            .andExpect(jsonPath("$.email").value("ana@test.com"))
            .andExpect(jsonPath("$.password").doesNotExist())
            .andReturn().getResponse().getContentAsString();

        String token = objectMapper.readTree(response).get("token").asText();

        mockMvc.perform(get("/api/v1/ciclos").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk());
    }

    @Test
    void registrar_emailDuplicado_deberiaFallar() throws Exception {
        String body = objectMapper.writeValueAsString(
            new RegisterRequest("Ana Torres", "ana@test.com", "secreto123"));

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error").value("Conflicto"))
            .andExpect(jsonPath("$.mensaje").value("Ya existe un usuario registrado con el email: ana@test.com"));
    }

    @Test
    void registrar_validaEmailYPassword() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Ana", "correo-invalido", "secreto123"))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Error de validación"));

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Ana", "ana@test.com", "123"))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.detallesMap.password").exists());
    }

    @Test
    void iniciarSesion_conCredencialesValidas_deberiaDevolverToken() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Ana Torres", "ana@test.com", "secreto123"))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new LoginRequest("ANA@test.com", "secreto123"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.sistemaCalificacion").value("PERU_20"))
            .andExpect(jsonPath("$.notaObjetivoEfectiva").value(11.5))
            .andExpect(jsonPath("$.nombre").value("Ana Torres"))
            .andExpect(jsonPath("$.email").value("ana@test.com"));
    }

    @Test
    void iniciarSesion_conPasswordIncorrecta_retorna401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new RegisterRequest("Ana Torres", "ana@test.com", "secreto123"))))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new LoginRequest("ana@test.com", "otra-clave"))))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("No autorizado"));
    }

    @Test
    void iniciarSesion_usuarioInexistente_retorna401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                    new LoginRequest("nadie@test.com", "secreto123"))))
            .andExpect(status().isUnauthorized());
    }
}
