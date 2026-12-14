\# PLAN.md — Entrega 1: AcademicTrack Backend Core

  

\## Contexto y Stack

\- \*\*Proyecto:\*\* \`C:\\Users\\shapi\\Documents\\AcademicTrack\\backend\`

\- \*\*Paquete base:\*\* \`com.academictrack.backend\`

\- \*\*Stack:\*\* Java 21, Spring Boot, Spring Data JPA, MySQL 8 (producción/local), Validation, Lombok, JUnit 5 + Mockito.

\- \*\*Reglas estrictas:\*\*

1\. Arquitectura por capas limpia: \`entity\` -> \`repository\` -> \`dto\` -> \`service\` -> \`controller\` + \`exception\`.

2\. Nunca exponer entidades JPA directamente en los controladores; usar \`record\` o clases DTO de Request y Response.

3\. Código explícito, claro y legible (sin sobre-ingeniería) para facilitar defensa técnica.

4\. Agregar dependencia \`com.h2database:h2\` con \`<scope>test</scope>\` en \`pom.xml\` y configurar \`src/test/resources/application.properties\` con H2 en memoria para que \`.\\mvnw.cmd test\` funcione sin depender de Docker encendido.

  

\## Modelo de Dominio (Entidades JPA)

1\. \*\*\`Ciclo\`\*\* (\`ciclos\`): \`id\` (Long, PK auto), \`nombre\` (String único, ej. \`"2026-I"\`, \`@NotBlank\`), \`activo\` (boolean), relación \`@OneToMany\` con \`Curso\`.

2\. \*\*\`Curso\`\*\* (\`cursos\`): \`id\` (Long, PK auto), \`codigo\` (String, \`@NotBlank\`), \`nombre\` (String, \`@NotBlank\`), \`creditos\` (int, \`@Min(1) @Max(10)\`), relación \`@ManyToOne\` con \`Ciclo\`, relación \`@OneToMany\` con \`Evaluacion\`.

3\. \*\*\`Evaluacion\`\*\* (\`evaluaciones\`): \`id\` (Long, PK auto), \`nombre\` (String, ej. \`"PC1"\`, \`"Examen Parcial"\`, \`@NotBlank\`), \`pesoPorcentaje\` (BigDecimal, rango \`0.01\` a \`100.00\`), \`nota\` (BigDecimal, rango \`0.00\` a \`20.00\`, nullable si aún no se rinde), relación \`@ManyToOne\` con \`Curso\`.

  

\## Lógica de Negocio (\`service\`)

\- \*\*Cálculo de promedio por curso (\`CursoService\`):\*\*

\- Validar que la suma de \`pesoPorcentaje\` de las evaluaciones de un curso no exceda \`100.00\` (lanzar excepción de negocio si se pasa).

\- Calcular \`promedioActual\`: suma de \`(nota \* pesoPorcentaje / 100)\` de las evaluaciones que ya tienen \`nota != null\`.

\- Calcular \`porcentajeEvaluado\`: suma de \`pesoPorcentaje\` de evaluaciones con \`nota != null\`.

\- Estado del curso: \`"APROBADO"\` si \`promedioActual >= 10.50\` (escala vigesimal peruana 0-20), \`"EN\_RIESGO"\` si \`porcentajeEvaluado < 100\` y \`promedioActual < 10.50\`, \`"DESAPROBADO"\` si \`porcentajeEvaluado == 100\` y \`promedioActual < 10.50\`.

\- \*\*Cálculo de promedio ponderado del ciclo (\`CicloService\`):\*\*

\- \`promedioPonderado = sum(promedioActualCurso \* creditos) / sum(creditos)\` (retornar \`0.00\` si no hay cursos).

  

\## Endpoints REST (\`/api/v1\`)

\- \`POST /api/v1/ciclos\` y \`GET /api/v1/ciclos\` (incluye resumen de promedio ponderado del ciclo).

\- \`POST /api/v1/ciclos/{cicloId}/cursos\` y \`GET /api/v1/ciclos/{cicloId}/cursos\`.

\- \`POST /api/v1/cursos/{cursoId}/evaluaciones\`, \`PUT /api/v1/evaluaciones/{id}/nota\` y \`DELETE /api/v1/evaluaciones/{id}\`.

\- Manejo global de errores con \`@RestControllerAdvice\` devolviendo JSON estándar (\`timestamp\`, \`status\`, \`error\`, \`mensaje\`, \`detalles\`).

  

\## Pruebas Automatizadas

\- Pruebas unitarias con JUnit 5 y Mockito para \`CursoService\` y \`CicloService\` (cálculo vigesimal, límite de 100% de pesos, estados \`APROBADO\`/\`EN\_RIESGO\`/\`DESAPROBADO\`, ciclo vacío).

\- Pruebas de integración web (\`@SpringBootTest\` + \`MockMvc\` con H2) cubriendo flujo completo: crear ciclo -> crear curso -> registrar evaluaciones -> actualizar nota -> consultar promedio ponderado y validar errores 400/404.