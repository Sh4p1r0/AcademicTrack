\# PLAN\_FRONTEND.md — Entrega 2: AcademicTrack Frontend (React + TypeScript)

  

\## Contexto y Arquitectura

\- \*\*Backend existente:\*\* \`backend/\` (Spring Boot en \`http://localhost:8080/api/v1\`). Inspeccionar los controladores y DTOs reales en \`backend/src/main/java/com/academictrack/backend/\` antes de escribir llamadas API para garantizar coincidencia exacta de rutas y campos JSON.

\- \*\*CORS:\*\* Configurar \`@Configuration\` con \`WebMvcConfigurer\` en el backend permitiendo \`http://localhost:5173\` para métodos \`GET, POST, PUT, DELETE, OPTIONS\` en \`/api/\*\*\`.

\- \*\*Frontend:\*\* \`frontend/\` (React 19, TypeScript estricto, Vite).

\- \*\*Estilo de código:\*\* Componentes funcionales explícitos y legibles, tipado estricto en \`src/types/academic.ts\`, capa de servicios HTTP en \`src/services/api.ts\` usando \`fetch\` nativo, estado local claro sin librerías pesadas innecesarias y diseño moderno con CSS limpio y variables CSS (tema oscuro/profesional).

  

\## Funcionalidades Requeridas

1\. \*\*Gestor de Ciclos:\*\*

\- Listar ciclos existentes (\`GET /api/v1/ciclos\`) mostrando su promedio ponderado y estado activo.

\- Formulario para crear un nuevo ciclo (\`POST /api/v1/ciclos\`) y selector para elegir el ciclo activo en pantalla.

2\. \*\*Dashboard de Cursos por Ciclo:\*\*

\- Listar los cursos del ciclo seleccionado (\`GET /api/v1/ciclos/{cicloId}/cursos\`) en tarjetas o tabla clara mostrando: código, nombre, créditos, porcentaje evaluado, promedio actual (2 decimales) y badge de estado (\`APROBADO\` en verde, \`EN\_RIESGO\` en ámbar, \`DESAPROBADO\` en rojo).

\- Formulario para agregar un nuevo curso al ciclo (\`POST /api/v1/ciclos/{cicloId}/cursos\`).

3\. \*\*Gestión de Evaluaciones por Curso:\*\*

\- Al seleccionar o expandir un curso, mostrar sus evaluaciones (\`nombre\`, \`pesoPorcentaje\`, \`nota\`), barra de progreso del peso acumulado (sobre \`100%\`) y peso restante disponible.

\- Formulario para registrar nueva evaluación (\`POST /api/v1/cursos/{cursoId}/evaluaciones\`).

\- Edición rápida inline o modal para registrar/actualizar la nota (\`PUT /api/v1/evaluaciones/{id}/nota\`) y botón para eliminar evaluación (\`DELETE /api/v1/evaluaciones/{id}\`).

4\. \*\*Manejo de Errores y UX:\*\*

\- Mostrar mensajes claros cuando el backend devuelva HTTP 400/404 (ej. suma de pesos > 100% o nota fuera de 0-20), estados de carga y estados vacíos amigables.

  

\## Verificación

\- Ejecutar \`cd frontend && npm run build\` para garantizar cero errores de TypeScript (\`tsc\`) y empaquetado limpio.

\- Ejecutar \`cd backend && .\\mvnw.cmd test\` para confirmar que el backend sigue 100% en verde tras agregar CORS.