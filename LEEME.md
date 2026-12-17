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
| `<button data-zoom><img …></button>` | La foto se puede ampliar en el visor. El visor se maneja con flechas y se cierra con Esc |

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
- El contenido llega hasta 1920 px de ancho; la portada ocupa siempre la ventana entera.
- Puntos de corte: 600, 640, 768, 900, 960 y 1024 px. Hay un ajuste propio para móviles en horizontal.
- Revisado sin scroll horizontal de 320 a 3440 px, en español y en inglés.

## Reglas de contenido

Las reglas sobre qué se puede publicar están en `NOTAS-INTERNAS.md`, un archivo local que no se sube al repositorio (está en `.gitignore`). Léelo antes de añadir fotos o textos.

## Publicar los cambios

La web está en Netlify, en la cuenta de Nicolás. Para actualizarla:

1. Comprime en un .zip el **contenido** de esta carpeta: `index.html`, `css`, `js` e `img` en la raíz del zip. El LEEME.md no hace falta.
2. En Netlify, entra en el proyecto **nicolasvaliero** y sube el zip como nueva versión. Hay que hacerlo desde la cuenta de Nicolás o pidiéndole acceso.

La dirección sigue siendo la misma.
