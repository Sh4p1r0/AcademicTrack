package com.academictrack.backend.dto;

import com.academictrack.backend.entity.SistemaCalificacion;
import jakarta.validation.constraints.NotNull;

public record SistemaRequest(@NotNull SistemaCalificacion sistemaCalificacion) {}
