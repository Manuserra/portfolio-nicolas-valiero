# Portfolio de Nicolás Valiero (código de la web)

Web publicada: https://nicolasvaliero.netlify.app

Es una web estática: HTML, CSS y JavaScript sin dependencias, sin npm y sin paso de compilación. Para verla, abre `index.html` en el navegador o súbela tal cual a cualquier hosting.

## Estructura

```
portfolio-proyecto/
├── index.html        ← la maqueta de toda la página, dentro de <template id="plantilla">
├── css/estilos.css   ← todo el diseño: colores, tipografía, espacios y adaptación a cada pantalla
├── js/contenido.js   ← TODOS LOS TEXTOS, en español e inglés, y la lista de experiencia
├── js/app.js         ← el motor: idioma, series desplegables y visor de fotos
└── img/              ← las 72 fotos (JPG a 2000 px)
```

## Cómo funciona

`js/app.js` lee la plantilla de `index.html` y sustituye los huecos:

| En index.html | Qué hace |
|---|---|
| `{{t.navExp}}` | Pone el texto `navExp` de `contenido.js`, en el idioma elegido |
| `<sc-for list="{{jobs}}" as="job"> … {{job.firm}} … </sc-for>` | Repite el bloque por cada puesto de `experiencia` |
| `<sc-if value="{{show01}}"> … </sc-if>` | Muestra las fotos ocultas de una serie cuando se pulsa «Ver serie completa» |
| `data-act="t01"` | Al hacer clic, abre o cierra la serie `01` |
| `data-act="setEs"` / `data-act="setEn"` | Cambia el idioma |
| `<button data-zoom><img …></button>` | La foto se puede ampliar en el visor (un `<dialog>` nativo). Se maneja con flechas, deslizando en el móvil, y se cierra con Esc o tocando el fondo |

## Tareas habituales

- **Cambiar un texto:** busca la clave en `js/contenido.js` y edítala en `"es"` y en `"en"`. Si no la encuentras, busca el texto en `index.html` para ver qué clave `{{t.…}}` usa.
- **Galerías: dos patrones fijos.**
  - *Proyectos* (In the Middle, La Nativa, Monasterio × Norte): abren con una foto horizontal a todo el ancho y debajo `<div class="grid series series--4">`, con **4 verticales a la vista** (2 en móvil).
  - *Series de Monasterio* (01, 02, 03, 04 y Detalles): `<div class="grid series series--3">`, con **3 verticales a la vista** (1 en móvil).
  - Las fotos que no se ven al principio van dentro de `<sc-if>`, en la misma rejilla, y aparecen con «Ver serie completa».
- **Añadir una foto:**
  1. Copia la foto en `img/`.
  2. Añádela en `index.html`, dentro de la rejilla de su serie:
     `<button type="button" data-zoom aria-label="{{t.enlarge}}" class="zoom"><img src="img/NOMBRE.jpg" alt="Descripción" loading="lazy" class="ph"></button>`
     Foto horizontal dentro de una serie de Monasterio: `class="zoom wide"` (ocupa 2 columnas con el mismo alto que una vertical). Foto de apertura de un proyecto: `class="zoom opener"`, antes de la rejilla.
  3. Si la foto va dentro del `<sc-if>`, suma 1 al número de esa serie en `desplegables` (en `contenido.js`).
- **Nueva serie:** copia el bloque de una serie del mismo tipo (rejilla, `<sc-if value="{{showXX}}" hint-placeholder-val="{{ false }}">` y botón `<button type="button" data-act="tXX" class="btn-more">{{lXX}}</button>`), cambia `XX` por una clave nueva y añade `"XX": N` en `desplegables`.
- **Colores y tipografía:** fondo `#F3F1EC`, texto `#111111`, gris `#5E5A54`, líneas `#C9C4BA`. Tipografías: Cormorant Garamond y IBM Plex Mono, ambas de Google Fonts. Todo está en las variables de `:root`, al principio de `css/estilos.css`.

## Diseño adaptable (responsive)

- No hay estilos en línea en `index.html`: cada elemento tiene una clase y todo el diseño vive en `css/estilos.css`, escrito pensando primero en el móvil.
- Los tamaños de texto y los espacios son fluidos (`clamp()`): crecen y encogen con la ventana. A 1440 px dan el diseño original; por debajo se reducen hasta un mínimo legible y por encima siguen creciendo hasta pantallas 4K.
- Espaciado en rejilla de 8 px: todos los márgenes salen de la escala `--sp-1` … `--sp-10` de `:root` (no escribas píxeles sueltos) y se redondean a 8 px aunque sean fluidos. Los interlineados se redondean a 4 px: cada texto define `--fs` (tamaño) y `--lh` (proporción) en vez de `font-size` y `line-height`.
- Botones en tres tamaños (`--btn-s/m/l` en `:root`): S 40 px (reservado para botones compactos), M 48 px (Ver serie completa, CTA en móvil, idioma y flechas del visor) y L 56 px (Ver trabajo y Contactar desde 1024 px). Todos usan `--fs-label`. El ancho lo da el texto.
- El contenido llega hasta 1920 px de ancho; la portada ocupa siempre la ventana entera.
- Puntos de corte: 600, 640, 768, 900, 960 y 1024 px. Hay un ajuste propio para móviles en horizontal.
- Revisado sin scroll horizontal de 320 a 3440 px, en español y en inglés.

## Tono de los textos

- Primera persona y frases completas: «Diseñé la línea de lino de hombre de In the Middle…», no «Proyecto 02 · Diseñador freelance · Jefe de producción · …».
- Numeración solo donde ordena: las secciones (01 Experiencia, 02 Proyectos, 03 Cómo trabajo, 04 Contacto) y las series de Monasterio (Serie 01–04). Sin etiquetas encima de los títulos de proyecto.
- Listas como lenguaje: «lino y gabardina», no «lino · gabardina». El punto medio solo separa dos créditos distintos en una misma línea.
- Rangos de años con guion corto y sin espacios: «2018–2023».
- Cada dato se dice una vez: el texto del proyecto cuenta qué hizo; la ficha (Rol, Material…) lo resume para quien escanea.
- Los botones dicen lo que pasa: «Ver 3 fotos más», no «Ver serie completa · +3 ↓».
- Los textos de `js/contenido.js` los comparten la v1, la v2 y la v3.

## Cabecera

- Siempre visible arriba (`.topbar`, `position: sticky`). Arriba del todo, sobre la portada, es transparente con texto beige; en cuanto se hace scroll pasa a fondo beige y texto negro, así ningún texto de la portada pasa por detrás de un menú transparente. La portada sube por detrás de la barra y ocupa la pantalla completa.
- Compacta: 64 px en escritorio (una fila) y 96 px en móvil (dos filas de 48).
- La sección que se está leyendo queda subrayada en el menú.
- «Contactar» es un enlace más y el idioma es un único botón que muestra el otro idioma («EN» o «ES»).
- La línea inferior va de margen a margen del contenido, alineada con la retícula.

## Movimiento e interacción

Revisado con las skills de Emil Kowalski. Criterio: se anima poco, rápido y solo cuando ayuda a entender qué pasó.

- Tokens en `:root` de `css/estilos.css`: `--ease-out` (curva fuerte) y tiempos `--dur-press` 160 ms, `--dur-hover` 200 ms, `--dur-enter` 250 ms, `--dur-modal` 200 ms y `--dur-exit` 150 ms.
- Al pulsar, botones y controles se hunden un poco (`scale(0.97)`); las fotos solo se apagan.
- El visor se abre con un fundido de 200 ms y se cierra en 150 ms. Cambiar de foto es instantáneo.
- «Ver serie completa» hace entrar las fotos nuevas todas juntas; «Ver menos» compensa el scroll para que el botón no se mueva.
- El hover solo existe con ratón (`(hover: hover) and (pointer: fine)`). Con «reducir movimiento» activado en el sistema se quitan los desplazamientos y se dejan los fundidos.
- `js/app.js` solo vuelve a pintar la página al cambiar de idioma; abrir una serie o el visor no pierde el foco del teclado ni la posición.

## Reglas de contenido

Las reglas sobre qué se puede publicar están en `NOTAS-INTERNAS.md`, un archivo local que no se sube al repositorio (está en `.gitignore`). Léelo antes de añadir fotos o textos.

## Versiones del diseño

- **v1 (actual):** la raíz del repositorio. Está guardada con la etiqueta git `v1`, así que siempre se puede recuperar tal cual (`git checkout v1`).
- **v2 (rediseño, en construcción):** la carpeta `v2/`, publicada en https://manuserra.github.io/portfolio-nicolas-valiero/v2/
  - Usa las mismas fotos (`../img/`) y los mismos textos (`../js/contenido.js`) que la v1: el material vive en un solo sitio.
  - Su maqueta, sus estilos y su JS son propios (`v2/index.html`, `v2/css/`, `v2/js/`).
  - Diseño: solo Times, un único tamaño de texto, blanco y negro. Secciones: *Trabajo* (los 4 proyectos), galería de cada proyecto (una foto a la vez, con «Ver todo» y el panel «Info» con fondo de cristal) e *Info* (perfil, experiencia, formación, idiomas y contacto).
  - Rutas: `#/` trabajos · `#/monasterio/3` foto 3 de Monasterio · `#/monasterio/todo` miniaturas · `#/info`.
  - **Cambiar portadas, orden de fotos o la ficha de un proyecto:** `v2/js/datos.js`. Cada foto lleva su `alt`; en Monasterio, también su `serie`. Los textos largos son claves de `js/contenido.js`.
  - Teclado: flechas para pasar fotos, `I` abre la info del proyecto, `Esc` cierra el panel o vuelve a trabajos.
  - Lleva `noindex` para que los buscadores no la indexen mientras es un borrador.
- **v3 (rediseño, en construcción):** la carpeta `v3/`, publicada en https://manuserra.github.io/portfolio-nicolas-valiero/v3/
  - Misma base que la v2: fotos de `../img/`, textos de `../js/contenido.js`, `noindex`.
  - Diseño: fondo blanco y una sola tipografía, Instrument Sans (Google Fonts), en dos tamaños: navegación (peso 500) y pies (peso 400, cifras tabulares).
  - *Home:* un proyecto a la vez, con su foto grande y abajo la tira de los 4 proyectos, que pasa sola cada 5 s con una línea de progreso (se pausa al pasar el ratón).
  - *Index:* las 71 fotos de todos los proyectos, en su proporción natural, numeradas, con selector de tamaño (1 · 2 · 3).
  - *Proyecto:* fotos en vertical con contador, ficha abajo y panel «Sobre el proyecto» con fondo de cristal.
  - *Info:* perfil y CV maquetados como tabla.
  - Rutas: `#/` home · `#/index` · `#/monasterio/12` · `#/info`. Datos (portadas, orden, proporciones): `v3/js/datos.js`.
- **Cuando una versión esté aprobada (v2 o v3):** se mueve a la raíz (ajustando las rutas `../img/` → `img/`), se quita el `noindex` y la v1 queda en la etiqueta `v1` (o en una carpeta `v1/` si se quiere mantener online).

## Publicar los cambios

**Link público propio (GitHub Pages):** https://manuserra.github.io/portfolio-nicolas-valiero/ — se actualiza solo con cada push a `main` (v1 en la raíz, v2 en `/v2/`, v3 en `/v3/`).

**Netlify (web de Nicolás):** la web está en Netlify, en la cuenta de Nicolás. Para actualizarla:

1. Comprime en un .zip el **contenido** de esta carpeta: `index.html`, `css`, `js` e `img` en la raíz del zip. El LEEME.md no hace falta.
2. En Netlify, entra en el proyecto **nicolasvaliero** y sube el zip como nueva versión. Hay que hacerlo desde la cuenta de Nicolás o pidiéndole acceso.

La dirección sigue siendo la misma.
