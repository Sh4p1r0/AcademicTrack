# AcademicTrack

AcademicTrack permite a estudiantes universitarios registrar sus notas y ver cuánto aporta cada evaluación al promedio del curso. El panel reúne los cursos de un ciclo, sus créditos y el promedio ponderado en una sola vista.

![Vista de inicio de sesión](docs/login.png)

## Funciones principales

- **Autenticación sin estado.** El registro y el inicio de sesión devuelven un JWT. Spring Security valida el token en cada solicitud protegida y el cliente vuelve al acceso si recibe un `401`.
- **Aislamiento entre usuarios.** La API comprueba la propiedad de los ciclos, cursos y evaluaciones. Dos estudiantes pueden crear un ciclo con el mismo nombre y llevar registros independientes.
- **Promedios ponderados.** Cada nota aporta según su peso. El promedio del ciclo pondera el resultado de cada curso por sus créditos.
- **Diseño editorial adaptable.** La interfaz adopta el tema claro u oscuro del sistema. En escritorio, las evaluaciones aparecen junto a los cursos. En pantallas pequeñas se abren en un diálogo.

![Panel principal](docs/dashboard.png)

### Cómo leer el panel

En **Cálculo diferencial**, el 70 % del peso ya tiene nota, el 10 % corresponde a una práctica pendiente y queda un 20 % por asignar. Las tres notas registradas aportan **11.93 puntos sobre 20** tras el redondeo.

```text
18.00 × 0.15 + 16.50 × 0.25 + 17.00 × 0.30 = 11.925
```

El promedio de **2026-II** se calcula con los 13 créditos de los tres cursos. Estructuras de datos tiene mayor influencia porque aporta cinco créditos y los otros cursos aportan cuatro cada uno.

```text
(11.93 × 4 + 14.65 × 5 + 8.25 × 4) / 13 ≈ 11.84
```

Las evaluaciones pendientes reservan su peso y solo suman puntos al recibir una nota. La API admite notas de 0 a 20 e impide que los pesos superen el 100 %. El curso figura como aprobado desde 10.50 puntos. Por debajo de ese umbral, aparece en riesgo mientras quede peso sin calificar y desaprobado al completar el 100 %.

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
| [`docs/`](docs/) | Capturas de escritorio a 1440 × 900 con datos ficticios |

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

Todas las rutas parten de `http://localhost:8080/api/v1`. Las dos rutas de autenticación son públicas. Para las demás, envía `Authorization: Bearer <token>`. Las solicitudes con cuerpo usan JSON.

| Método | Ruta | Operación | Campos del cuerpo |
| --- | --- | --- | --- |
| POST | `/auth/register` | Registrar una cuenta | `nombre`, `email`, `password` |
| POST | `/auth/login` | Iniciar sesión | `email`, `password` |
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
npm.cmd run lint
npm.cmd run build
```

El build comprueba los tipos con TypeScript y genera los archivos de producción en `frontend/dist/`.
