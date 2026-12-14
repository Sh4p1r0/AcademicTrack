# Auditoría de la interfaz de AcademicTrack

El panel permite consultar el avance de cada curso y registrar notas sin perder de vista el ciclo. El acceso usa el grabado de una biblioteca, titulares en Newsreader y azul de tinta. En el espacio de trabajo, DM Sans y las cifras tabulares facilitan la lectura de porcentajes y promedios.

## Hallazgos y cambios

| Ubicación | Hallazgo | Cambio |
| --- | --- | --- |
| `AuthForm.tsx` | El acceso se concentraba en una tarjeta con halo y sombra. | El panel editorial y el formulario ocupan dos columnas. En móvil se conserva una franja ilustrada y el formulario ocupa el ancho disponible. |
| `App.tsx` y `App.css` | El ancho máximo limitaba el panel. El encabezado omitía el ciclo. | La barra superior muestra el contexto y la cuenta. La barra lateral ocupa entre 280 y 320 px y se pliega a partir de 900 px de ancho hacia abajo. |
| `index.css` y `App.css` | Se repetían colores, estilos base y sombras. | Los temas claro y oscuro comparten la misma escala de espacios, superficies sólidas y bordes de 1 px. Las transiciones respetan la preferencia de movimiento reducido. |
| `CicloManager.tsx` | Las filas solo respondían al clic. La primera visita dejaba el espacio de cursos vacío. | Los ciclos se eligen con botones. Al empezar se puede crear un ciclo directamente. Se selecciona el ciclo activo o, si no existe, el primero disponible. Elegir otro ciclo no cambia el atributo `activo` del servidor. |
| `CursoList.tsx` | Abrir un curso agrandaba su tarjeta y desplazaba las demás. | La lista de cursos y el detalle de evaluaciones comparten una cuadrícula asimétrica. Bajo 1140 px el detalle se abre en un diálogo. |
| `EvaluacionManager.tsx` | La barra no distinguía el peso calificado del pendiente. Editar o confirmar un borrado comprimía las columnas. | La barra distingue el peso con nota, sin nota y disponible. Los formularios usan el ancho de la fila. Los errores y las confirmaciones aparecen junto a la acción. |

Se aplicaron `better-ui` y `unslop` de Damir Sokolovsky. La instalación local contiene `unslop` para este tipo de auditoría y carece de una skill llamada `deslop`.

## Verificación

- `npm run build` y `npm run lint` finalizaron con código de salida 0 desde `frontend/`.
- La revisión automatizada de desbordes horizontales cubrió nueve estados en anchos de 320, 390, 768, 901, 1024, 1140, 1280, 1440 y 1920 px. Las 81 combinaciones en cada tema pasaron. Se revisaron capturas representativas, el foco y la cancelación con Escape.
- Una prueba temporal de la aplicación compilada con respuestas simuladas pasó 18 comprobaciones en cada uno de dos tamaños. Incluyó el rechazo de un peso superior al disponible, la suma de 60.15 % y 39.85 %, la nota cero, la edición, el borrado y el cambio de cuenta.
- Otras 11 comprobaciones usaron la API Spring Boot compilada con H2 en memoria. Dos cuentas pudieron registrar el mismo nombre de ciclo con cursos separados. La primera recuperó su curso al volver a iniciar sesión. Una nota de 18 con peso de 60 % dio 10.80 en el curso y en el ciclo de un solo curso. Una respuesta 401 cerró la sesión.
- Se comprobó que `src/services/api.ts`, `src/types/academic.ts` y `../backend/` siguen intactos.

**Alcance de las pruebas.** Se usó el navegador integrado con anchos simulados. Quedan sin verificar los dispositivos físicos, los lectores de pantalla, otros motores de navegador y la conexión de producción a MySQL. Las pruebas temporales no forman parte del proyecto.

## Ilustración

[Grabado del campus](./src/assets/campus.webp) generado con la herramienta integrada ImageGen y exportado a WebP con transparencia. El recurso se sirve localmente, igual que las fuentes y los iconos de Lucide.

<details>
<summary>Instrucción de generación</summary>

```text
Wide landscape 16:9, transparent background. An original university campus in a panoramic copperplate engraving, an editorial illustration for the bottom half of an academic app. A grand neoclassical university library with an elegant dome and colonnaded entrance slightly right of center, flanked by arcades, tall slender cypress trees, an airy canopy of trees framing the far left and right edges, a few tiny students with satchels walking along garden paths and steps. Distant Andean hills. Three small birds fly above the library. Only deep cobalt blue ink with crisp intricate hand-etched fine lines, stipple and crosshatching for shade, with a single flat warm golden ochre disc of sun behind the hills at left. All uninked areas including sky and the light of the buildings are transparent so the paper color comes through. Strong, beautifully balanced antique banknote illustration, scholarly and serene, legible when small. Full bleed along both sides and bottom edge, no border and no margins there. Everything fits below a narrow fully transparent top margin, dome completely visible. No lettering, no text, no watermark, no logo, no gradients, no vignette, no background texture, no mockup.
```

</details>
