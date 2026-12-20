// ============================================================
//  MOTOR DE LA WEB (no hace falta tocarlo para cambiar textos o fotos)
//  - Lee la plantilla <template id="plantilla"> de index.html
//  - Sustituye {{...}} con los textos de js/contenido.js
//  - <sc-for list="{{jobs}}" as="job"> repite un bloque por cada puesto
//  - <sc-if value="{{showXX}}"> son las fotos de «Ver serie completa»:
//    se pintan siempre, ocultas, y el botón las muestra u oculta en su sitio
//  - data-act="..." ejecuta una acción al hacer clic
//  - data-zoom: la foto se puede ampliar en el visor (<dialog class="lb">)
//
//  La página entera solo se vuelve a pintar al cambiar de idioma. Abrir una
//  serie o el visor actualiza solo lo que cambia, para no perder el foco
//  del teclado ni la posición del scroll.
// ============================================================
(function () {
  const C = window.CONTENIDO;
  const state = { lang: 'es', abiertos: {} };
  const TPL = document.getElementById('plantilla').innerHTML;
  const root = document.getElementById('app');
  let V = {}, galeria = [], lbIndex = 0;

  function valores() {
    const L = state.lang === 'en' ? 'en' : 'es';
    const t = C.textos[L];
    const v = {
      ground: '#F3F1EC', t, jobs: C.experiencia[L],
      setEs: () => cambiarIdioma('es'), setEn: () => cambiarIdioma('en'),
      // Un solo botón de idioma: muestra el idioma al que se cambia
      toggleLang: () => cambiarIdioma(L === 'es' ? 'en' : 'es'),
      otherLang: L === 'es' ? 'en' : 'es', otherLangCode: L === 'es' ? 'EN' : 'ES',
      otherLangName: L === 'es' ? 'English' : 'Español',
      esPressed: String(L === 'es'), enPressed: String(L === 'en'),
      lbClose: () => dialogo().close(),
      lbPrev: () => mostrarFoto(lbIndex - 1),
      lbNext: () => mostrarFoto(lbIndex + 1)
    };
    for (const k of Object.keys(C.desplegables)) {
      v['show' + k] = !!state.abiertos[k];
      v['t' + k] = () => alternarSerie(k);
      v['l' + k] = etiquetaSerie(k, t);
    }
    return v;
  }
  const etiquetaSerie = (k, t) => (state.abiertos[k] ? t.less : t.more + ' · +' + C.desplegables[k] + ' ↓');
  const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const dialogo = () => root.querySelector('.lb');

  // ---------- Pintar la página (al cargar y al cambiar de idioma) ----------
  function render() {
    V = valores();
    let h = TPL;
    h = h.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (m, l, as, inner) =>
      (get(V, l) || []).map((it) => inner.replace(new RegExp('\\{\\{' + as + '\\.(\\w+)\\}\\}', 'g'), (_, k) => esc(it[k] ?? ''))).join(''));
    // Las fotos extra de cada serie se pintan siempre, dentro de un contenedor que se muestra u oculta
    h = h.replace(/<sc-if value="\{\{show(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (m, k, inner) =>
      `<div class="extra" id="extra-${k}"${state.abiertos[k] ? '' : ' hidden'}>${inner}</div>`);
    h = h.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, p) => { const x = get(V, p); return typeof x === 'function' ? '' : esc(x ?? ''); });
    root.innerHTML = h;
    document.documentElement.lang = state.lang;
    // Botones de serie: estado accesible
    for (const k of Object.keys(C.desplegables)) {
      const b = root.querySelector(`[data-act="t${k}"]`);
      if (b) { b.setAttribute('aria-expanded', String(!!state.abiertos[k])); b.setAttribute('aria-controls', 'extra-' + k); }
    }
    iniciarVisor();
    iniciarCabecera();
  }

  function cambiarIdioma(lang) {
    if (state.lang === lang) return;
    state.lang = lang;
    render();
    // Devolver el foco al botón de idioma que se pulsó
    const b = root.querySelector('[data-act="toggleLang"]');
    if (b) b.focus({ preventScroll: true });
  }

  // ---------- Cabecera fija ----------
  // Sobre la portada: transparente, con un degradado que asegura el contraste del texto blanco.
  // Fuera de la portada: fondo beige; se oculta al bajar y reaparece al subir.
  // La sección que se está leyendo queda marcada en el menú.
  const cab = { ultimoY: 0, forzarOculta: 0, seccion: null };
  function iniciarCabecera() {
    const bar = document.getElementById('topbar');
    const fijarAlto = () => document.documentElement.style.setProperty('--topbar-h', bar.offsetHeight + 'px');
    fijarAlto();
    if (!cab.ro) { cab.ro = new ResizeObserver(fijarAlto); }
    cab.ro.disconnect(); cab.ro.observe(bar);
    // Al pulsar un enlace del menú, la cabecera se aparta para no tapar el título de la sección
    bar.querySelectorAll('.site-nav a').forEach((a) => a.addEventListener('click', () => { cab.forzarOculta = Date.now() + 1200; }));
    bar.addEventListener('focusin', () => bar.classList.remove('is-hidden'));
    cab.seccion = null;
    actualizarCabecera();
  }
  function actualizarCabecera() {
    const bar = document.getElementById('topbar');
    const hero = document.getElementById('inicio');
    if (!bar || !hero) return;
    const y = window.scrollY;
    const sobrePortada = hero.getBoundingClientRect().bottom > bar.offsetHeight;
    bar.classList.toggle('is-solid', !sobrePortada);
    let oculta = bar.classList.contains('is-hidden');
    if (sobrePortada) oculta = false;
    else if (Date.now() < cab.forzarOculta) oculta = true;
    else if (y > cab.ultimoY + 4) oculta = true;           // bajando
    else if (y < cab.ultimoY - 4) oculta = false;          // subiendo
    if (bar.contains(document.activeElement)) oculta = false;
    bar.classList.toggle('is-hidden', oculta);
    if (Math.abs(y - cab.ultimoY) > 4) cab.ultimoY = y;
    // Sección activa: la última cuyo comienzo ya pasó la mitad de la pantalla
    const mitad = window.innerHeight / 2;
    let actual = '';
    for (const [id, sec] of [['experiencia', 'experiencia'], ['trabajo', 'trabajo'], ['enfoque', 'enfoque'], ['perfil', 'enfoque'], ['contacto', 'contacto']]) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= mitad) actual = sec;
    }
    if (actual !== cab.seccion) {
      cab.seccion = actual;
      bar.querySelectorAll('[data-sec]').forEach((a) => {
        const on = a.dataset.sec === actual;
        a.classList.toggle('is-current', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }
  }
  // Los eventos de scroll ya llegan como mucho una vez por fotograma; el trabajo es mínimo (una medición)
  window.addEventListener('scroll', actualizarCabecera, { passive: true });

  // ---------- «Ver serie completa» / «Ver menos» ----------
  function alternarSerie(k) {
    const extra = document.getElementById('extra-' + k);
    const boton = root.querySelector(`[data-act="t${k}"]`);
    const abrir = !state.abiertos[k];
    state.abiertos[k] = abrir;
    const antes = boton.getBoundingClientRect().top;
    if (abrir) {
      // Las fotos nuevas entran juntas, en un solo movimiento (ver .extra.is-new en el CSS)
      extra.classList.add('is-new');
      extra.hidden = false;
      setTimeout(() => extra.classList.remove('is-new'), 400);
    } else {
      extra.hidden = true;
      // Compensar el scroll para que el botón se quede bajo el dedo
      window.scrollBy({ top: boton.getBoundingClientRect().top - antes, behavior: 'instant' });
    }
    boton.textContent = etiquetaSerie(k, C.textos[state.lang]);
    boton.setAttribute('aria-expanded', String(abrir));
  }

  // ---------- Visor de fotos ----------
  function fotosVisibles() {
    return [...root.querySelectorAll('[data-zoom] img')]
      .filter((i) => !i.closest('.extra[hidden]'))
      .map((i) => ({ src: i.getAttribute('src'), alt: i.alt }));
  }

  function mostrarFoto(n) {
    const lb = dialogo();
    lbIndex = (n + galeria.length) % galeria.length;
    const img = lb.querySelector('.lb-img');
    img.src = galeria[lbIndex].src;
    img.alt = galeria[lbIndex].alt;
    // La foto nueva aparece ya en su sitio, sin deslizarse (cambiar de foto es frecuente: sin animación)
    img.classList.add('is-dragging');
    img.style.transform = '';
    requestAnimationFrame(() => requestAnimationFrame(() => img.classList.remove('is-dragging')));
    lb.querySelector('.lb-count').textContent = (lbIndex + 1) + ' / ' + galeria.length;
    // Precarga las vecinas
    [lbIndex + 1, lbIndex - 1].forEach((i) => { new Image().src = galeria[(i + galeria.length) % galeria.length].src; });
  }

  function abrirVisor(src) {
    galeria = fotosVisibles();
    const lb = dialogo();
    mostrarFoto(Math.max(0, galeria.findIndex((g) => g.src === src)));
    document.documentElement.classList.add('lb-abierto');
    lb.showModal();
  }

  function iniciarVisor() {
    const lb = dialogo();
    lb.addEventListener('close', () => document.documentElement.classList.remove('lb-abierto'));
    // Clic en el fondo oscuro (fuera de la foto y de los botones) cierra
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) lb.close(); });
    iniciarDeslizar(lb);
  }

  // Deslizar entre fotos en pantallas táctiles:
  // mientras el dedo está apoyado, la foto lo sigue 1:1; al soltar, cambia de foto
  // si se pasó un 25 % del ancho o el gesto fue rápido (> 0,11 px/ms); si no, vuelve a su sitio.
  function iniciarDeslizar(lb) {
    const stage = lb.querySelector('.lb-stage');
    const img = lb.querySelector('.lb-img');
    let toque = null, ignorarClic = false;
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || toque) return;          // ratón: no; segundo dedo: se ignora
      toque = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, horizontal: null };
      img.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
      if (toque.horizontal === null && Math.hypot(dx, dy) > 8) {
        toque.horizontal = Math.abs(dx) > Math.abs(dy);
        if (toque.horizontal) { try { stage.setPointerCapture(e.pointerId); } catch (err) { /* el puntero ya no existe */ } }
      }
      if (!toque.horizontal) return;
      toque.dx = dx;
      img.style.transform = `translateX(${dx}px)`;
    });
    const soltar = (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const { dx, t, horizontal } = toque;
      toque = null;
      img.classList.remove('is-dragging');
      if (!horizontal) { img.style.transform = ''; return; }
      ignorarClic = true; setTimeout(() => { ignorarClic = false; }, 50);
      const velocidad = Math.abs(dx) / (performance.now() - t);
      if (Math.abs(dx) > stage.clientWidth * 0.25 || velocidad > 0.11) mostrarFoto(lbIndex + (dx < 0 ? 1 : -1));
      else img.style.transform = '';                           // vuelve con la transición de .lb-img
    };
    stage.addEventListener('pointerup', soltar);
    stage.addEventListener('pointercancel', soltar);
    stage.addEventListener('click', (e) => { if (ignorarClic) e.stopPropagation(); }, true);
  }

  // ---------- Eventos ----------
  root.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (z) { abrirVisor(z.querySelector('img').getAttribute('src')); return; }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const f = get(V, b.dataset.act);
    if (typeof f === 'function') { e.preventDefault(); f(); }
  });
  document.addEventListener('keydown', (e) => {
    const lb = dialogo();
    if (!lb || !lb.open) return;                 // Esc lo gestiona el propio diálogo
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrarFoto(lbIndex + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrarFoto(lbIndex - 1); }
  });
  render();
})();
