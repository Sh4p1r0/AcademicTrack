package com.academictrack.backend.controller;

import com.academictrack.backend.dto.CicloRequest;
import com.academictrack.backend.dto.CicloResponse;
import com.academictrack.backend.service.CicloService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ciclos")
@RequiredArgsConstructor
public class CicloController {

    private final CicloService cicloService;

    @PostMapping
    public ResponseEntity<CicloResponse> crearCiclo(@Valid @RequestBody CicloRequest request) {
        CicloResponse response = cicloService.crearCiclo(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<CicloResponse>> obtenerTodos() {
        List<CicloResponse> response = cicloService.obtenerTodos();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CicloResponse> obtenerPorId(@PathVariable Long id) {
        CicloResponse response = cicloService.obtenerPorId(id);
        return ResponseEntity.ok(response);
    }
}