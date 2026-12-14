\# Plan de Implementación — Entrega 3 (Seguridad JWT y Multi-usuario)

  

\## 1. Objetivo

Proteger la API REST de AcademicTrack mediante Spring Security 6 y tokens JWT (stateless), permitiendo registro e inicio de sesión de estudiantes y aislando los ciclos, cursos y evaluaciones para que cada usuario acceda únicamente a sus propios registros.

  

\## 2. Arquitectura Backend (\`backend/\`)

\- \*\*Dependencias (\`pom.xml\`):\*\*

\- \`spring-boot-starter-security\`

\- \`io.jsonwebtoken:jjwt-api\`, \`jjwt-impl\`, \`jjwt-jackson\` (versión 0.12.6)

\- \`spring-security-test\` (scope \`test\`)

\- \*\*Entidad \`Usuario\` (\`usuarios\`):\*\*

\- \`id\` (Long, PK auto-incremental)

\- \`nombre\` (String, not null)

\- \`email\` (String, unique, not null)

\- \`password\` (String, encriptado con \`BCryptPasswordEncoder\`)

\- Implementa \`UserDetails\` de Spring Security.

\- \*\*Relación de propiedad:\*\*

\- En \`Ciclo\`: agregar \`@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "usuario\_id", nullable = false) private Usuario usuario;\`.

\- Los servicios de \`Ciclo\`, \`Curso\` y \`Evaluacion\` deben filtrar y validar que el recurso pertenezca al usuario autenticado (\`SecurityContextHolder\`); si otro usuario intenta acceder/modificar un ID ajeno, lanzar \`ResourceNotFoundException\` (404) o \`AccessDeniedException\` (403).

\- \*\*Endpoints públicos (\`/api/v1/auth/\*\*\`):\*\*

\- \`POST /api/v1/auth/register\`: \`{ nombre, email, password }\` -> crea usuario y devuelve \`{ token, nombre, email }\` (201 Created).

\- \`POST /api/v1/auth/login\`: \`{ email, password }\` -> valida credenciales y devuelve \`{ token, nombre, email }\` (200 OK).

\- \*\*Seguridad y CORS:\*\*

\- \`SecurityFilterChain\` stateless (\`SessionCreationPolicy.STATELESS\`), CSRF deshabilitado, CORS habilitado para \`http://localhost:5173\`.

\- \`JwtAuthenticationFilter\` lee \`Authorization: Bearer <token>\`, valida firma/expiración y carga el usuario en el contexto.

\- Actualizar \`ApiIntegrationTest\` y tests de servicio para autenticar peticiones con JWT o \`@WithMockUser\` y garantizar que todos los tests pasen en verde.

  

\## 3. Arquitectura Frontend (\`frontend/\`)

\- \*\*Estado de sesión (\`localStorage\`):\*\*

\- Guardar \`token\`, \`nombre\` y \`email\` al iniciar sesión o registrarse.

\- Interceptor/helper en \`src/services/api.ts\` que adjunta \`Authorization: Bearer <token>\` en cada petición y cierra sesión automáticamente si recibe \`401 Unauthorized\`.

\- \*\*Componentes UI:\*\*

\- \`AuthForm.tsx\`: pantalla limpia con pestañas \*\*Iniciar Sesión\*\* y \*\*Registrarse\*\*, manteniendo la estética oscura actual de AcademicTrack.

\- Barra superior en \`App.tsx\` mostrando el nombre del estudiante autenticado y un botón \*\*Cerrar Sesión\*\*.