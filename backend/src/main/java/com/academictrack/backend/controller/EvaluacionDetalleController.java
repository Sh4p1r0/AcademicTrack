package com.academictrack.backend.controller;

import com.academictrack.backend.dto.EvaluacionResponse;
import com.academictrack.backend.dto.NotaUpdateRequest;
import com.academictrack.backend.service.CursoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/evaluaciones")
@RequiredArgsConstructor
public class EvaluacionDetalleController {

    private final CursoService cursoService;

    @PutMapping("/{id}/nota")
    public ResponseEntity<EvaluacionResponse> actualizarNota(@PathVariable Long id, @Valid @RequestBody NotaUpdateRequest request) {
        EvaluacionResponse response = cursoService.actualizarNota(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarEvaluacion(@PathVariable Long id) {
        cursoService.eliminarEvaluacion(id);
        return ResponseEntity.noContent().build();
    }
}