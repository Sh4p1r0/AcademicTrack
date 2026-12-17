# AcademicTrack

[**Abrir AcademicTrack**](https://academic-track-rust.vercel.app/)

Organiza tus cursos por ciclo, registra tus notas y consulta cuánto necesitas para aprobar. Cada tarjeta muestra el promedio actual y una barra con el porcentaje del curso que ya tiene calificación.

![Panel de escritorio con el promedio del ciclo, las tres tarjetas de cursos y las evaluaciones de Cálculo diferencial](docs/screenshots/panel.png)

## Cómo leer los promedios

Las capturas usan datos ficticios del ciclo **2026-II**. En el panel hay tres cursos y nueve créditos, de los cuales siete ya tienen notas.

| Curso | Créditos | Peso evaluado | Promedio actual |
| --- | ---: | ---: | ---: |
| Cálculo diferencial | 4 | 70 % | 10.69 |
| Programación | 3 | 30 % | 16.00 |
| Historia del arte | 2 | 0 % | Sin notas |

El **promedio actual** solo toma en cuenta las evaluaciones calificadas. Por ejemplo, si la única nota de Programación es 16 y vale el 30 %, el promedio actual es **16.00**. Esa evaluación aporta **4.80 puntos** a la nota final.

El **promedio ponderado del ciclo** es **12.96**. Se calcula con los promedios de Cálculo diferencial y Programación, ponderados por sus créditos antes de redondear el resultado. Historia del arte entrará en el cálculo al registrar su primera nota. Una nota de cero sí cuenta.

## Consultar y editar evaluaciones

En escritorio, selecciona un curso para ver sus evaluaciones al lado de las tarjetas. En móvil, toca la tarjeta para abrir el detalle. El lápiz permite escribir la nota o ajustar el control deslizante. Mientras editas, el simulador se oculta.

<p align="center">
  <img src="docs/screenshots/evaluaciones.png" width="320" alt="Detalle móvil de Cálculo diferencial con dos notas y un examen pendiente">
  <img src="docs/screenshots/editar-nota.png" width="320" alt="Edición de la nota del examen parcial con el control deslizante y el campo numérico">
</p>

## ¿Qué nota necesito para aprobar?

En Cálculo diferencial, la práctica y el parcial cubren el 70 % del curso. Con la escala de Perú, Valeria necesita **13.40 en el examen final** para alcanzar el objetivo de 11.50, que se redondea a 12.

```text
Puntos acumulados = 10 × 0.30 + 11.20 × 0.40 = 7.48
Promedio actual   = 7.48 / 0.70 ≈ 10.69
Nota necesaria    = (11.50 − 7.48) / 0.30 = 13.40
Promedio final    = 7.48 + 13.40 × 0.30 = 11.50 → 12
```

Abre **Simular mi nota final** para probar otros resultados sin cambiar tus notas. El simulador aplica el promedio que indiques a todo el peso pendiente, incluidas las evaluaciones sin nota y el porcentaje aún sin asignar.

![Simulador desplegado con una nota hipotética de 13.4 y una nota final estimada de 12](docs/screenshots/simulador.png)

## Apariencia y acceso

- **Apariencia.** Elige entre cuatro paletas, personaliza el color de acento o alterna entre modo claro y oscuro. La preferencia se guarda en el navegador.
- **Teclado.** Usa `Enter` para enviar formularios y `Escape` para cancelar la edición.
- **Instalación.** En navegadores compatibles, puedes instalar AcademicTrack como aplicación web.
- **Cuenta.** Spring Security valida el JWT en cada solicitud protegida. La API comprueba que cada ciclo, curso y evaluación pertenezca a la cuenta activa.

## Escalas por país

El selector de la cabecera guarda la escala de la cuenta y recalcula las metas de todos sus cursos. Las cuentas nuevas y las que ya existían en MySQL usan `PERU_20` por defecto. Las notas conservan su valor numérico. Si alguna queda fuera de la nueva escala, la API rechaza el cambio con un `400` e identifica la primera evaluación incompatible y su curso.

El backend aplica el patrón **Strategy**. [ReglaCalificacionFactory](backend/src/main/java/com/academictrack/backend/strategy/ReglaCalificacionFactory.java) elige una estrategia por país a partir de `Usuario.sistemaCalificacion`. [ReglaCalificacionStrategy](backend/src/main/java/com/academictrack/backend/strategy/ReglaCalificacionStrategy.java) valida el rango, calcula la meta y redondea la nota final con `HALF_UP`. Estas son las reglas configuradas en AcademicTrack.

| Sistema | Escala | Mínima aprobatoria | Objetivo efectivo | Decimales finales |
| --- | --- | --- | --- | --- |
| Perú · `PERU_20` | 0–20 | 12 | 11.50 | 0 |
| Chile · `CHILE_7` | 1–7 | 4.0 | 3.95 | 1 |
| Colombia · `COLOMBIA_5` | 0–5 | 3.0 | 2.95 | 1 |
| México · `MEXICO_10` | 0–10 | 6.0 | 5.95 | 1 |
| EE. UU. · `USA_GPA_4` | 0–4 | 2.00 | 2.00 | 2 |

La aprobación se determina con el promedio exacto y el objetivo efectivo. En GPA se exige llegar a 2.00 antes de redondear, incluso si un promedio como 1.995 se muestra como 2.00.

### Promedios y metas en la API

`promedioActual` corresponde al promedio sobre el peso evaluado y `promedioExacto` conserva los puntos acumulados para las proyecciones. Si todavía no hay notas, `promedioActual` es `null`. Lo mismo ocurre con `promedioPonderado` cuando ningún curso del ciclo tiene notas.

Los pesos y las notas admiten dos decimales. La API redondea la nota necesaria hacia arriba a la siguiente centésima cuando hace falta.

Cada curso también devuelve `notaFinalRedondeada`, `pesoEvaluado`, `pesoPendiente`, `notaMinimaNecesaria` y `estadoMeta`. Las tarjetas resumen los cinco estados posibles.

| Estado | Interpretación |
| --- | --- |
| `YA_APROBADO` | La nota más baja de la escala en lo pendiente basta para aprobar. |
| `ALCANZABLE` | La nota necesaria está dentro de la escala. |
| `INALCANZABLE` | La nota necesaria supera el máximo. |
| `APROBADO_FINAL` / `DESAPROBADO_FINAL` | El 100 % tiene nota y `notaMinimaNecesaria` es `null`. |

## Tecnologías

| Capa | Tecnologías |
| --- | --- |
| API REST | Java 21, Spring Boot 4.2.0, Spring Web MVC, Spring Data JPA y Jakarta Validation |
| Autenticación | Spring Security 7.2.0, BCrypt y JJWT 0.12.6 |
| Datos | MySQL 8 en local y H2 en memoria para las pruebas |
| Interfaz | React 19, TypeScript 6, Vite 8, CSS Grid y Flexbox |
| Diseño | DM Sans, Newsreader y Lucide, servidos desde la aplicación |

Si trabajas con Spring Boot 3 y Spring Security 6 en otros proyectos, importa [`backend/pom.xml`](backend/pom.xml) como proyecto Maven independiente para usar las versiones de esta tabla.

## Estructura

| Ruta | Contenido |
| --- | --- |
| [`backend/`](backend/) | Controladores, servicios, persistencia, seguridad y pruebas de la API |
| [`frontend/`](frontend/) | Componentes React, cliente HTTP, tipos de TypeScript y estilos |
| [`frontend/AUDITORIA_UI.md`](frontend/AUDITORIA_UI.md) | Decisiones de diseño y comprobaciones de la interfaz |
| [`docs/`](docs/) | Capturas de escritorio (1280 × 800 y 1440 × 900) con datos ficticios |

## Ejecución local

El entorno local recomendado usa **JDK 21**, **MySQL 8** y **Node.js 24** con npm. El repositorio incluye Maven Wrapper. Los comandos siguientes usan PowerShell.

```powershell
git clone https://github.com/Sh4p1r0/AcademicTrack.git
Set-Location AcademicTrack
```

### 1. Prepara MySQL

Con MySQL en `localhost:3306`, crea una base de datos dedicada al proyecto desde tu cliente SQL.

```sql
CREATE DATABASE academic_track CHARACTER SET utf8mb4;
```

Usa una cuenta local con permisos para crear y actualizar tablas en `academic_track`. Hibernate prepara el esquema al arrancar la API. Si reutilizas una instalación anterior, haz una copia de seguridad antes de iniciar el backend. El inicializador de MySQL adapta los ciclos antiguos al modelo multiusuario.

### 2. Inicia la API

Desde la raíz del repositorio, introduce las credenciales de MySQL cuando se abra el diálogo. La clave de firma se genera para esta terminal. Si cambias la clave, tendrás que iniciar sesión de nuevo.

```powershell
Set-Location backend
$mysql = Get-Credential -Message "Credenciales de MySQL para academic_track"
$env:SPRING_DATASOURCE_USERNAME = $mysql.UserName
$env:SPRING_DATASOURCE_PASSWORD = $mysql.GetNetworkCredential().Password
$env:APP_JWT_SECRET = node -p "require('node:crypto').randomBytes(32).toString('base64')"
.\mvnw.cmd spring-boot:run
```

La API escucha en `http://localhost:8080/api/v1`. Si tu base de datos está en otra dirección, define también `SPRING_DATASOURCE_URL` con la URL JDBC antes de arrancar.

### 3. Inicia la interfaz

Abre otra terminal en la raíz del repositorio.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

Abre [http://localhost:5173](http://localhost:5173), el origen permitido por la configuración CORS. Regístrate, crea un ciclo y añade un curso de 1 a 10 créditos. Ya puedes asignar pesos y registrar notas.

## Endpoints principales

Todas las rutas parten de `http://localhost:8080/api/v1`. Solo el registro y el inicio de sesión son públicos. Para las demás rutas, envía `Authorization: Bearer <token>`. Las solicitudes con cuerpo usan JSON.

El registro y el inicio de sesión incluyen el JWT y los datos del perfil. `GET /auth/me` y `PATCH /auth/sistema` devuelven el perfil sin renovar el token. Además de nombre y correo, incluye `sistemaCalificacion`, `escalaMin`, `escalaMax`, `notaMinimaAprobatoria`, `notaObjetivoEfectiva` y `decimalesFinal`. Para cambiar a Chile, envía `{"sistemaCalificacion":"CHILE_7"}` a `PATCH /api/v1/auth/sistema`.

| Método | Ruta | Operación | Campos del cuerpo |
| --- | --- | --- | --- |
| POST | `/auth/register` | Registrar una cuenta | `nombre`, `email`, `password` |
| POST | `/auth/login` | Iniciar sesión | `email`, `password` |
| GET | `/auth/me` | Consultar el perfil y la escala actual | — |
| PATCH | `/auth/sistema` | Cambiar la escala de la cuenta | `sistemaCalificacion` |
| GET | `/ciclos` | Listar los ciclos de la cuenta | — |
| POST | `/ciclos` | Crear un ciclo | `nombre` |
| GET | `/ciclos/{id}` | Consultar un ciclo y su promedio | — |
| GET | `/ciclos/{cicloId}/cursos` | Listar los cursos del ciclo | — |
| POST | `/ciclos/{cicloId}/cursos` | Crear un curso | `codigo`, `nombre`, `creditos` |
| GET | `/ciclos/{cicloId}/cursos/{cursoId}` | Consultar el promedio y el estado de un curso | — |
| GET | `/cursos/{cursoId}/evaluaciones` | Listar las evaluaciones | — |
| POST | `/cursos/{cursoId}/evaluaciones` | Crear una evaluación pendiente de nota | `nombre`, `pesoPorcentaje` |
| PUT | `/evaluaciones/{id}/nota` | Registrar o corregir una nota | `nota` |
| DELETE | `/evaluaciones/{id}` | Eliminar la evaluación y liberar su peso | — |

## Pruebas y compilación

Las pruebas del backend usan H2 en memoria. Puedes ejecutarlas con MySQL apagado.

```powershell
# Desde la raíz del repositorio
Set-Location backend
.\mvnw.cmd test
Set-Location ../frontend
node --test test/simular.test.mjs
npm.cmd run lint
npm.cmd run build
```

El build comprueba los tipos con TypeScript y genera los archivos de producción en `frontend/dist/`.
