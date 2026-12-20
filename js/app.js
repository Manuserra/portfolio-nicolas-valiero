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
  // Variante para comparar con el cliente: ?titulo=2 pone el nombre de la portada en dos líneas
  if (new URLSearchParams(location.search).get('titulo') === '2') document.documentElement.classList.add('titulo-2');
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
  // Link principal: «Ver serie completa ↓». Variante ?titulo=2: con el número de fotos que faltan.
  const conCuenta = document.documentElement.classList.contains('titulo-2');
  const etiquetaSerie = (k, t) => (state.abiertos[k] ? t.less
    : t.more + (conCuenta ? ' · +' + C.desplegables[k] : '') + ' ↓');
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
    enlazarArrobas(root);
    document.documentElement.lang = state.lang;
    // Botones de serie: estado accesible
    for (const k of Object.keys(C.desplegables)) {
      const b = root.querySelector(`[data-act="t${k}"]`);
      if (b) { b.setAttribute('aria-expanded', String(!!state.abiertos[k])); b.setAttribute('aria-controls', 'extra-' + k); }
    }
    iniciarVisor();
    iniciarCabecera();
  }

  // Cada @usuario de Instagram que aparece en los textos es un enlace a su perfil.
  // Todos los enlaces externos se abren en una pestaña nueva.
  function enlazarArrobas(raiz) {
    const arroba = /(^|[^\w.@])@([A-Za-z0-9._]*[A-Za-z0-9_])/g;      // no toca los correos (x@dominio)
    const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest('a, script, style, template') || !n.nodeValue.includes('@')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodos = [];
    while (andar.nextNode()) nodos.push(andar.currentNode);
    for (const n of nodos) {
      const txt = n.nodeValue;
      if (!arroba.test(txt)) continue;
      arroba.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let ultimo = 0, m;
      while ((m = arroba.exec(txt))) {
        const ini = m.index + m[1].length;
        frag.append(txt.slice(ultimo, ini));
        const a = document.createElement('a');
        a.href = 'https://instagram.com/' + m[2];
        a.className = 'ext-link';
        a.textContent = '@' + m[2];
        frag.append(a);
        ultimo = ini + 1 + m[2].length;
      }
      frag.append(txt.slice(ultimo));
      n.replaceWith(frag);
    }
    raiz.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  }

  function cambiarIdioma(lang) {
    if (state.lang === lang) return;
    state.lang = lang;
    render();
    // Devolver el foco al botón de idioma que se pulsó
    const b = root.querySelector('[data-act="toggleLang"]');
    if (b) b.focus({ preventScroll: true });
  }

  // ---------- Cabecera ----------
  // Siempre visible (sticky en el CSS). Aquí se mide su alto (--topbar-h, para la portada
  // y las anclas), se marca la sección que se está leyendo y se pone transparente arriba del todo.
  const cab = { seccion: null, ro: null };
  function iniciarCabecera() {
    const bar = document.getElementById('topbar');
    const fijarAlto = () => document.documentElement.style.setProperty('--topbar-h', bar.offsetHeight + 'px');
    fijarAlto();
    if (!cab.ro) cab.ro = new ResizeObserver(fijarAlto);
    cab.ro.disconnect(); cab.ro.observe(bar);
    cab.seccion = null;
    marcarSeccion();
  }
  // La sección activa es la última cuyo comienzo ya pasó la mitad de la pantalla.
  // Arriba del todo, sobre la portada, la cabecera va transparente (.is-top).
  function marcarSeccion() {
    const bar = document.getElementById('topbar');
    if (!bar) return;
    bar.classList.toggle('is-top', window.scrollY <= 8);
    const mitad = window.innerHeight / 2;
    let actual = '';
    for (const [id, sec] of [['experiencia', 'experiencia'], ['trabajo', 'trabajo'], ['enfoque', 'enfoque'], ['perfil', 'enfoque'], ['contacto', 'contacto']]) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= mitad) actual = sec;
    }
    if (actual === cab.seccion) return;
    cab.seccion = actual;
    bar.querySelectorAll('[data-sec]').forEach((a) => {
      const on = a.dataset.sec === actual;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  // Los eventos de scroll ya llegan como mucho una vez por fotograma; el trabajo es mínimo
  window.addEventListener('scroll', marcarSeccion, { passive: true });

  // ---------- «Ver serie completa» / «Ver menos» ----------
  // Abrir y cerrar una serie con movimiento: la galería crece o se encoge en altura
  // (ease-in-out, 450 ms). Al cerrar, la página acompaña solo lo necesario para que el
  // botón termine a la vista en la parte baja de la pantalla. Sin animación si el
  // usuario pidió menos movimiento.
  const DUR_SERIE = 450;
  const suave = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);   // ≈ cubic-bezier(0.77, 0, 0.175, 1)
  const menosMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function alternarSerie(k) {
    const extra = document.getElementById('extra-' + k);
    const boton = root.querySelector(`[data-act="t${k}"]`);
    const grid = extra.parentElement;
    if (grid.dataset.animando) return;            // ignora clics mientras se mueve
    const abrir = !state.abiertos[k];
    state.abiertos[k] = abrir;
    boton.textContent = etiquetaSerie(k, C.textos[state.lang]);
    boton.setAttribute('aria-expanded', String(abrir));

    const h0 = grid.offsetHeight;
    if (abrir) {
      extra.classList.add('is-new');
      extra.hidden = false;
      setTimeout(() => extra.classList.remove('is-new'), 400);
    }
    // Altura final: con las fotos extra visibles (abrir) u ocultas (cerrar)
    if (!abrir) extra.hidden = true;
    const h1 = grid.offsetHeight;
    if (!abrir) extra.hidden = false;             // siguen visibles mientras se encoge

    if (menosMovimiento()) { extra.hidden = !abrir; return; }

    // Cerrar: cuánto subir la página para que el botón acabe a la vista
    const s0 = window.scrollY;
    let s1 = s0;
    if (!abrir) {
      const finBoton = boton.getBoundingClientRect().bottom + s0 - (h0 - h1);
      const margen = 32;
      s1 = Math.min(s0, Math.max(0, finBoton + margen - window.innerHeight));
    }

    grid.dataset.animando = '1';
    grid.style.overflow = 'hidden';
    grid.style.height = h0 + 'px';
    const t0 = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - t0) / DUR_SERIE);
      const e = suave(t);
      grid.style.height = (h0 + (h1 - h0) * e) + 'px';
      if (s1 !== s0) window.scrollTo({ top: s0 + (s1 - s0) * e, behavior: 'instant' });
      if (t < 1) { requestAnimationFrame(paso); return; }
      if (!abrir) extra.hidden = true;
      grid.style.height = ''; grid.style.overflow = '';
      delete grid.dataset.animando;
    };
    requestAnimationFrame(paso);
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
