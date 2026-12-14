package com.academictrack.backend.controller;

import com.academictrack.backend.dto.CursoRequest;
import com.academictrack.backend.dto.CursoResponse;
import com.academictrack.backend.service.CursoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ciclos/{cicloId}/cursos")
@RequiredArgsConstructor
public class CursoController {

    private final CursoService cursoService;

    @PostMapping
    public ResponseEntity<CursoResponse> crearCurso(@PathVariable Long cicloId, @Valid @RequestBody CursoRequest request) {
        CursoResponse response = cursoService.crearCurso(cicloId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<CursoResponse>> obtenerCursos(@PathVariable Long cicloId) {
        List<CursoResponse> response = cursoService.obtenerCursosPorCiclo(cicloId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{cursoId}")
    public ResponseEntity<CursoResponse> obtenerCurso(@PathVariable Long cicloId, @PathVariable Long cursoId) {
        CursoResponse response = cursoService.obtenerCursoConPromedio(cursoId);
        return ResponseEntity.ok(response);
    }
}