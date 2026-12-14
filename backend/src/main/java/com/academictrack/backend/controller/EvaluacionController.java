package com.academictrack.backend.controller;

import com.academictrack.backend.dto.EvaluacionRequest;
import com.academictrack.backend.dto.EvaluacionResponse;
import com.academictrack.backend.dto.NotaUpdateRequest;
import com.academictrack.backend.service.CursoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cursos/{cursoId}/evaluaciones")
@RequiredArgsConstructor
public class EvaluacionController {

    private final CursoService cursoService;

    @PostMapping
    public ResponseEntity<EvaluacionResponse> crearEvaluacion(@PathVariable Long cursoId, @Valid @RequestBody EvaluacionRequest request) {
        EvaluacionResponse response = cursoService.agregarEvaluacion(cursoId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}