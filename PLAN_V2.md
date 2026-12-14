# PLAN_V2.md — Escalas por País y Simulador "¿Qué nota necesito para aprobar?"

## Objetivo

Evolucionar AcademicTrack de un gestor de notas a un asistente predictivo multi-país aplicando el Patrón Strategy en el backend (Spring Boot 4) y cálculo en tiempo real en el frontend (React + TypeScript).

## 1. Sistemas de Calificación Soportados (`SistemaCalificacion`)

- `PERU_20`: Escala 0.0 – 20.0 | Mínima aprobatoria: 12.0 | Redondeo final: entero `HALF_UP` (objetivo efectivo: `11.50`).

- `CHILE_7`: Escala 1.0 – 7.0 | Mínima aprobatoria: 4.0 | Redondeo final: 1 decimal `HALF_UP` (objetivo efectivo: `3.95`).

- `COLOMBIA_5`: Escala 0.0 – 5.0 | Mínima aprobatoria: 3.0 | Redondeo final: 1 decimal `HALF_UP` (objetivo efectivo: `2.95`).

- `MEXICO_10`: Escala 0.0 – 10.0 | Mínima aprobatoria: 6.0 | Redondeo final: 1 decimal `HALF_UP` (objetivo efectivo: `5.95`).

- `USA_GPA_4`: Escala 0.0 – 4.0 | Mínima aprobatoria: 2.0 | Redondeo final: 2 decimales `HALF_UP` (objetivo efectivo: `2.00`).

## 2. Arquitectura Backend (Strategy Pattern)

- **Entidad `Usuario`:** Agregar campo `sistemaCalificacion` (`@Enumerated(EnumType.STRING)`, por defecto `PERU_20`).

- **Patrón Strategy (`com.academictrack.backend.strategy`):**

- Interfaz `ReglaCalificacionStrategy` + implementaciones por país + fábrica/resolver `ReglaCalificacionFactory`.

- Métodos: `escalaMin()`, `escalaMax()`, `notaMinimaAprobatoria()`, `notaObjetivoEfectiva()`, `redondearFinal(BigDecimal promedio)`, `calcularNotaNecesaria(BigDecimal acumulado, BigDecimal pesoPendiente)`.

- **Endpoints:**

- Incluir `sistemaCalificacion` y metadatos de escala en `AuthResponse` y `GET /api/v1/auth/me`.

- `PATCH /api/v1/auth/sistema` para actualizar el país/escala del usuario autenticado.

- Enriquecer el DTO de respuesta de `Curso` con: `promedioExacto`, `notaFinalRedondeada`, `estadoAprobacion` (`APROBADO`, `EN_CURSO`, `DESAPROBADO`, `INALCANZABLE`), `pesoEvaluado`, `pesoPendiente` y `notaMinimaNecesaria`.

- Al cambiar de escala, conservar las notas y rechazar el cambio si una nota existente queda fuera del rango. Indicar la evaluación y el curso afectados.

- Exponer también `estadoMeta` con los valores `YA_APROBADO`, `ALCANZABLE`, `INALCANZABLE`, `APROBADO_FINAL` y `DESAPROBADO_FINAL`.

- **Validaciones:** Validar que las notas ingresadas respeten `[escalaMin, escalaMax]` del usuario.

## 3. Frontend (React + TypeScript)

- **Selector de País en Cabecera:** Dropdown compacto junto al botón de tema (`Perú 0–20`, `Chile 1–7`, `Colombia 0–5`, `México 0–10`, `EE.UU. 0–4`) conectado a `PATCH /api/v1/auth/sistema` que actualiza toda la vista al instante.

- **Modo "¿Qué nota necesito para aprobar?":**

- En `EvaluacionManager` y tarjetas de `CursoList`, mostrar una píldora/banner claro debajo de la barra de pesos:

- Si `notaMinimaNecesaria <= escalaMin`: *"Ya aprobaste matemáticamente con tu puntaje actual"*.

- Si `escalaMin < notaMinimaNecesaria <= escalaMax`: *"Necesitas **{nota}** en el **{pesoPendiente}%** restante para aprobar ({notaObjetivo} → {notaMinimaAprobatoria})"*.

- Si `notaMinimaNecesaria > escalaMax`: *"Necesitarías **{nota}** (supera el máximo de {escalaMax}; requiere recuperación)"*.

- Si `pesoPendiente == 0`: Mostrar estado final redondeado (`Aprobado con 12` / `Desaprobado con 11`).

- **Simulador interactivo ("What-If"):** Permitir escribir una nota hipotética para el porcentaje pendiente (sin guardar en BD) para ver en vivo cómo quedaría el promedio exacto y redondeado.

- Mantener la estética editorial, los tokens y las cifras tabulares en el panel y las tarjetas. Evitar gradientes y sombras exageradas.

## 4. Verificación y entrega

1. Probar las estrategias (incluidos 11.50 → 12 en Perú, la mínima necesaria y el cambio de país) y la API con MockMvc. Ejecutar `.\mvnw.cmd test` con H2 en memoria. Conservar la compatibilidad con los usuarios de MySQL existentes.
2. Ejecutar `npm run build`, `npm run lint` y revisar el diseño adaptable en ambos temas sin desbordamientos.
3. Renovar `docs/dashboard.png` a 1440 × 900 con el selector y el simulador visibles, usando datos temporales en memoria. Cerrar los servidores de prueba sin tocar MySQL.
4. Documentar el patrón Strategy, el cálculo y los endpoints en el README. Revisar el estado de Git, agregar los cambios y crear un commit.
