// ============================================================
//  NICOLÁS VALIERO — VERSIÓN 2
//  Pinta toda la web según la dirección (#/...):
//    #/                     trabajos: los 4 proyectos
//    #/<proyecto>/<n>       galería, una foto a la vez
//    #/<proyecto>/todo      miniaturas del proyecto
//    #/info                 perfil del diseñador
//  Textos: ../js/contenido.js (compartidos con la v1) y js/datos.js.
// ============================================================
(function () {
  const C = window.CONTENIDO, D = window.V2;
  const IMG = '../img/';
  const top = document.getElementById('top');
  const vista = document.getElementById('vista');
  const panel = document.getElementById('panel');

  let lang = (localStorage.getItem('nv-lang') === 'en') ? 'en' : 'es';
  let ruta = null;           // ruta pintada ahora
  let gal = null;            // estado de la galería abierta

  const T = (k) => (C.textos[lang][k] ?? k);
  const U = (k) => D.ui[lang][k];
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const proyecto = (slug) => D.proyectos.find((p) => p.slug === slug);

  // ---------- Rutas ----------
  function leerRuta() {
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!partes.length) return { vista: 'trabajos' };
    if (partes[0] === 'info') return { vista: 'info' };
    const p = proyecto(partes[0]);
    if (!p) return { vista: 'trabajos' };
    if (partes[1] === 'todo') return { vista: 'todo', p };
    const n = Math.min(Math.max(parseInt(partes[1], 10) || 1, 1), p.imagenes.length);
    return { vista: 'galeria', p, n };
  }

  // ---------- Cabecera ----------
  function cabecera(r) {
    const enInfo = r.vista === 'info';
    const otro = lang === 'es' ? 'en' : 'es';
    top.innerHTML =
      `<a class="t" href="#/">Nicolás Valiero</a>
       <nav class="top-nav" aria-label="${esc(U('galeria'))}">
         <a class="t${enInfo ? '' : ' is-on'}" href="#/"${enInfo ? '' : ' aria-current="page"'}>${esc(U('trabajo'))}</a><span aria-hidden="true">,&nbsp;</span>
         <a class="t${enInfo ? ' is-on' : ''}" href="#/info"${enInfo ? ' aria-current="page"' : ''}>${esc(U('info'))}</a>
         <button type="button" class="t lang" data-lang="${otro}" lang="${otro}" aria-label="${otro === 'en' ? 'English' : 'Español'}">${otro.toUpperCase()}</button>
       </nav>`;
  }

  // ---------- Trabajos ----------
  function trabajos() {
    return `<h1 class="vh">Nicolás Valiero — ${esc(T('role'))}</h1>
      <ol class="covers">${D.proyectos.map((p, i) => `
        <li><a class="cover" href="#/${p.slug}">
          <img class="cover-img" src="${IMG}${p.portada}" alt="">
          <p class="cover-cap"><span class="mute">${p.num}</span><span class="cap-title"><i>${esc(p.titulo)}</i></span><span class="anio mute">${esc(p.anio[lang])}</span></p>
        </a></li>`).join('')}
      </ol>`;
  }

  // ---------- Galería ----------
  function galeria(p) {
    return `<section class="gallery" aria-label="${esc(p.titulo)}">
      <h1 class="vh">${esc(p.titulo)}</h1>
      <div class="stage">
        <img class="shot" alt="">
        <button type="button" class="hit hit-prev" data-go="-1" aria-label="${esc(U('fotoAnterior'))}"></button>
        <button type="button" class="hit hit-next" data-go="1" aria-label="${esc(U('fotoSiguiente'))}"></button>
      </div>
      <div class="bar">
        <div class="bar-l"><span class="count" aria-live="polite"></span><a class="t" href="#/${p.slug}/todo">${esc(U('verTodo'))}</a></div>
        <p class="bar-c"><i>${esc(p.titulo)}</i><span class="serie mute"></span></p>
        <div class="bar-r">
          <button type="button" class="t" data-info aria-haspopup="dialog">${esc(U('masInfo'))}</button>
          <button type="button" class="t pn" data-go="-1">${esc(U('anterior'))}</button>
          <button type="button" class="t pn" data-go="1">${esc(U('siguiente'))}</button>
        </div>
      </div>
    </section>`;
  }

  function mostrarFoto(n) {
    const p = gal.p, total = p.imagenes.length;
    n = ((n - 1 + total) % total) + 1;
    gal.n = n;
    const im = p.imagenes[n - 1];
    const shot = vista.querySelector('.shot');
    shot.classList.add('is-loading');
    shot.onload = () => shot.classList.remove('is-loading');
    shot.alt = im.alt;
    shot.src = IMG + im.src;
    vista.querySelector('.count').textContent = n + ' / ' + total;
    const sub = im.detalle ? T(im.detalle) : (im.serie ? T(im.serie) : '');
    vista.querySelector('.serie').textContent = sub ? ', ' + sub : '';
    history.replaceState(null, '', '#/' + p.slug + '/' + n);
    // Precarga las vecinas para que el paso sea instantáneo
    [n, n - 2].forEach((i) => { const v = p.imagenes[(i + total) % total]; if (v) new Image().src = IMG + v.src; });
  }

  // ---------- Ver todo ----------
  function todo(p) {
    const grupos = [];
    p.imagenes.forEach((im, i) => {
      const g = im.serie || '';
      if (!grupos.length || grupos[grupos.length - 1].g !== g) grupos.push({ g, items: [] });
      grupos[grupos.length - 1].items.push({ im, n: i + 1 });
    });
    return `<section class="overview">
      <div class="overview-head">
        <h1><i>${esc(p.titulo)}</i> <span class="mute">${p.imagenes.length}</span></h1>
        <a class="t" href="#/${p.slug}/1">${esc(U('verUna'))}</a>
      </div>
      ${grupos.map((gr) => `<div class="group">
        ${gr.g ? `<h2 class="group-title mute">${esc(T(gr.g))}</h2>` : ''}
        <ul class="thumbs">${gr.items.map(({ im, n }) =>
          `<li><a class="thumb" href="#/${p.slug}/${n}"><img src="${IMG}${im.src}" alt="${esc(im.alt)}" loading="lazy"></a></li>`).join('')}</ul>
      </div>`).join('')}
    </section>`;
  }

  // ---------- Panel de información ----------
  function abrirPanel(p) {
    const valor = (v) => (v.startsWith('=') ? v.slice(1) : T(v));
    const credito = ([tipo, txt]) => tipo === 'colab'
      ? `${esc(U('colab'))} <a href="https://instagram.com/${txt.slice(1)}" target="_blank" rel="noopener">${esc(txt)}</a>`
      : `${esc(U(tipo))} ${esc(txt)}`;
    panel.innerHTML = `<div class="panel-in">
      <div class="panel-head">
        <h2 id="panel-titulo"><i>${esc(p.titulo)}</i></h2>
        <button type="button" class="t" data-close>${esc(U('cerrar'))}</button>
      </div>
      <p class="panel-title mute">${esc(T(p.antetitulo))}</p>
      <p class="panel-text">${esc(T(p.texto))}</p>
      <dl class="facts">${p.ficha.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${esc(valor(v))}</dd></div>`).join('')}</dl>
      <p class="credits">${p.creditos.map(credito).join('<br>')}</p>
    </div>`;
    panel.showModal();
  }
  panel.addEventListener('click', (e) => {
    if (e.target === panel || e.target.closest('[data-close]')) panel.close();
  });

  // ---------- Info ----------
  function info() {
    const esp = ['k41', 'k42', 'k43', 'k44', 'k45', 'k46', 'k47', 'spEmb', 'spPrint', 'spShoe'].map(T).join(', ');
    const idiomas = [['lang_spanish', 'k53'], ['lang_english', 'k54'], ['lang_italian', 'k55'], ['lang_catalan', 'k55'], ['lang_portuguese', 'k56']];
    const edu = [['k49', 'Universidad de la República · Montevideo · 2018 — 2022'], ['k50', 'U.T.U. · Montevideo · 2017 — 2019'], ['k51', 'Instituto BIOS · 2017']];
    const fila = (titulo, html) => `<section class="row"><h2 class="lbl">${esc(titulo)}</h2><div class="val">${html}</div></section>`;
    return `<div class="cv">
      <h1 class="vh">Nicolás Valiero — Info</h1>
      ${fila(U('perfil'), `<p>${esc(T('role'))}</p><p class="statement">${esc(T('k38'))}</p><p>${esc(T('k39'))}</p>`)}
      ${fila(T('experience'), `<ol class="jobs">${C.experiencia[lang].map((j) => `<li class="job">
          <p class="job-dates mute">${esc(j.dates)}</p>
          <p><i>${esc(j.firm)}</i></p>
          <p class="mute">${esc(j.place)}</p>
          <p class="job-title">${esc(j.title)}</p>
          <p class="job-role">${esc(j.role)}</p></li>`).join('')}</ol>`)}
      ${fila(T('k40'), `<p>${esc(esp)}.</p>`)}
      ${fila(T('k48'), `<ul class="edu">${edu.map(([k, d]) => `<li><p>${esc(T(k))}</p><p class="mute">${esc(d)}</p></li>`).join('')}</ul>`)}
      ${fila(T('k52'), `<ul>${idiomas.map(([l, n]) => `<li>${esc(T(l))} <span class="mute">${esc(T(n))}</span></li>`).join('')}</ul>`)}
      ${fila(U('contacto'), `<p>${esc(T('k58'))}</p>
        <ul class="contact">
          <li><a href="mailto:nicolasdiazvaliero@gmail.com">nicolasdiazvaliero@gmail.com</a></li>
          <li><a href="tel:+34618502677">+34 618 502 677</a></li>
          <li><a href="https://www.linkedin.com/in/nicol%C3%A1s-valiero-2278892b0/" target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a href="https://instagram.com/_monasterio_" target="_blank" rel="noopener">Instagram</a></li>
        </ul>
        <p class="mute">${esc(T('available'))}</p>`)}
    </div>`;
  }

  // ---------- Pintar ----------
  function pintar(enfocar) {
    const r = leerRuta();
    document.documentElement.lang = lang;
    cabecera(r);
    if (panel.open) panel.close();
    document.body.classList.toggle('is-gallery', r.vista === 'galeria');
    // Info va en negativo: fondo negro y texto blanco
    document.documentElement.classList.toggle('is-dark', r.vista === 'info');
    document.querySelector('meta[name="theme-color"]').content = r.vista === 'info' ? '#000000' : '#ffffff';
    gal = null;
    if (r.vista === 'trabajos') { vista.innerHTML = trabajos(); document.title = 'Nicolás Valiero'; }
    if (r.vista === 'info') { vista.innerHTML = info(); document.title = 'Info — Nicolás Valiero'; }
    if (r.vista === 'todo') { vista.innerHTML = todo(r.p); document.title = r.p.titulo + ' — Nicolás Valiero'; }
    if (r.vista === 'galeria') {
      vista.innerHTML = galeria(r.p);
      document.title = r.p.titulo + ' — Nicolás Valiero';
      gal = { p: r.p, n: r.n };
      mostrarFoto(r.n);
    }
    ruta = r;
    if (enfocar) { window.scrollTo(0, 0); vista.focus({ preventScroll: true }); }
  }

  // ---------- Eventos ----------
  window.addEventListener('hashchange', () => pintar(true));

  let swipe = null, sinClick = false;
  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lang]');
    if (l) { lang = l.dataset.lang; localStorage.setItem('nv-lang', lang); pintar(false); return; }
    if (!gal) return;
    if (sinClick) { sinClick = false; return; }
    const go = e.target.closest('[data-go]');
    if (go) { mostrarFoto(gal.n + Number(go.dataset.go)); return; }
    if (e.target.closest('[data-info]')) abrirPanel(gal.p);
  });

  // Deslizar en pantallas táctiles
  vista.addEventListener('pointerdown', (e) => {
    if (gal && e.pointerType !== 'mouse' && e.target.closest('.stage')) swipe = { x: e.clientX, y: e.clientY };
  });
  vista.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { sinClick = true; mostrarFoto(gal.n + (dx < 0 ? 1 : -1)); setTimeout(() => { sinClick = false; }, 400); }
  });

  document.addEventListener('keydown', (e) => {
    if (!gal || panel.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrarFoto(gal.n + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrarFoto(gal.n - 1); }
    if (e.key === 'i' || e.key === 'I') abrirPanel(gal.p);
    if (e.key === 'Escape') location.hash = '#/';
  });

  pintar(false);
})();
