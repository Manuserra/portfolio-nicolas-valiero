// ============================================================
//  NICOLÁS VALIERO — VERSIÓN 3
//  Pinta toda la web según la dirección (#/...):
//    #/                  home: un proyecto a la vez, foto grande
//    #/index             todas las fotos de todos los proyectos
//    #/<proyecto>/<n>    proyecto: fotos en vertical, empezando por la n
//    #/info              perfil del diseñador
//  Textos: ../js/contenido.js (compartidos) y js/datos.js.
// ============================================================
(function () {
  const C = window.CONTENIDO, D = window.V3;
  const IMG = '../img/';
  const DUR = 5000;                 // ms que se muestra cada proyecto en la home
  const top = document.getElementById('top');
  const vista = document.getElementById('vista');
  const panel = document.getElementById('panel');
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');

  let lang = (localStorage.getItem('nv-lang') === 'en') ? 'en' : 'es';
  let dens = Number(localStorage.getItem('nv-dens')) || 2;
  let limpiar = [];                 // tareas que deshacer al cambiar de vista
  let actual = null;                // proyecto abierto

  const T = (k) => (C.textos[lang][k] ?? k);
  const U = (k) => D.ui[lang][k];
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const dos = (n) => String(n).padStart(2, '0');
  const P = D.proyectos;
  const proyecto = (slug) => P.find((p) => p.slug === slug);
  // Rangos con guion corto y sin espacios: «2018–2023», «2018–hoy»
  const rango = (x) => String(x).replace(/\s*—\s*/g, '–');
  const anio = (p) => rango(p.anio[lang]);
  // "Serie 01 — Faces of the Future · 2020" -> "Faces of the Future / 2020"
  const serieCorta = (k) => T(k).replace(/^(Serie|Series)\s+\d+\s+—\s+/, '').replace(/ · /g, ' / ');
  const segunda = (p, im) => (im && im.serie) ? serieCorta(im.serie) : `${p.linea[lang]} / ${anio(p)}`;
  const altPortada = (p) => (p.imagenes.find((im) => im.src === p.portada) || {}).alt || '';

  // ---------- Rutas ----------
  function leerRuta() {
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!partes.length) return { vista: 'home' };
    if (partes[0] === 'index') return { vista: 'index' };
    if (partes[0] === 'info') return { vista: 'info' };
    const p = proyecto(partes[0]);
    if (!p) return { vista: 'home' };
    const n = Math.min(Math.max(parseInt(partes[1], 10) || 1, 1), p.imagenes.length);
    return { vista: 'proyecto', p, n };
  }

  // ---------- Cabecera ----------
  function cabecera(r) {
    const otro = lang === 'es' ? 'en' : 'es';
    top.innerHTML =
      `<a class="t top-name" href="#/">Nicolás Valiero</a>
       <nav class="top-nav" aria-label="Menú">
         <a href="#/index"${r.vista === 'index' ? ' class="t" aria-current="page"' : ' class="t is-dim"'}>${esc(U('index'))}</a>
         <a href="#/info"${r.vista === 'info' ? ' class="t" aria-current="page"' : ' class="t is-dim"'}>${esc(U('info'))}</a>
       </nav>
       <div class="top-mid">${r.vista === 'index' ? `<div class="dens cap" role="group" aria-label="${esc(U('tamano'))}">${[1, 2, 3].map((d) =>
         `<button type="button" data-dens="${d}" aria-pressed="${d === dens}">${d}</button>`).join('')}</div>` : ''}</div>
       <div class="top-end"><button type="button" class="t is-dim" data-lang="${otro}" lang="${otro}" aria-label="${otro === 'en' ? 'English' : 'Español'}">${otro.toUpperCase()}</button></div>`;
  }

  // ---------- Home: un proyecto a la vez ----------
  function home() {
    return `<section class="home" aria-label="${esc(U('proyectos'))}">
      <h1 class="vh">Nicolás Valiero — ${esc(T('role'))}</h1>
      <div class="stage">${P.map((p, i) => `
        <a class="slide${i === 0 ? ' is-on' : ''}" href="#/${p.slug}/1" data-i="${i}" aria-label="${esc(p.titulo)} — ${esc(U('abrir'))}"${i ? ' tabindex="-1" aria-hidden="true"' : ''}>
          <img src="${IMG}${p.portada}" alt="${esc(altPortada(p))}"${i ? ' loading="lazy"' : ''}>
        </a>`).join('')}
      </div>
      <ol class="ticker cap">${P.map((p, i) => `
        <li><a class="tick${i === 0 ? ' is-on' : ''}" href="#/${p.slug}/1" data-i="${i}">
          <span class="num">${p.num}</span><span>${esc(p.titulo)}<br>${esc(p.linea[lang])} / ${esc(anio(p))}</span>
        </a></li>`).join('')}
      </ol>
    </section>`;
  }

  function iniciarHome() {
    const caja = vista.querySelector('.home');
    const slides = [...caja.querySelectorAll('.slide')];
    const ticks = [...caja.querySelectorAll('.tick')];
    let i = 0, timer = null;
    caja.style.setProperty('--dur', DUR + 'ms');
    const mostrar = (n) => {
      i = (n + P.length) % P.length;
      slides.forEach((s, k) => {
        const on = k === i;
        s.classList.toggle('is-on', on);
        s.toggleAttribute('aria-hidden', !on);
        s.tabIndex = on ? 0 : -1;
        if (on) { const im = s.querySelector('img'); im.loading = 'eager'; }
      });
      ticks.forEach((t, k) => {
        t.classList.remove('is-on');
        if (k === i) { void t.offsetWidth; t.classList.add('is-on'); }   // reinicia la línea de progreso
      });
      // precarga la siguiente
      new Image().src = IMG + P[(i + 1) % P.length].portada;
    };
    const play = () => {
      if (calmo.matches) return;
      stop(); caja.classList.add('is-playing');
      mostrar(i);
      timer = setInterval(() => mostrar(i + 1), DUR);
    };
    const stop = () => { clearInterval(timer); timer = null; caja.classList.remove('is-playing'); };
    ticks.forEach((t, k) => {
      t.addEventListener('mouseenter', () => { stop(); mostrar(k); });
      t.addEventListener('focus', () => { stop(); mostrar(k); });
    });
    caja.addEventListener('mouseleave', play);
    const vis = () => (document.hidden ? stop() : play());
    document.addEventListener('visibilitychange', vis);
    play();
    limpiar.push(() => { stop(); document.removeEventListener('visibilitychange', vis); });
  }

  // ---------- Index: todas las fotos ----------
  function index() {
    let n = 0;
    return `<section class="index" data-d="${dens}" aria-label="${esc(U('index'))}">
      <h1 class="vh">${esc(U('index'))}</h1>
      ${P.map((p) => p.imagenes.map((im, k) => {
        n += 1;
        return `<a class="item" href="#/${p.slug}/${k + 1}">
          <img src="${IMG}${im.src}" alt="${esc(im.alt)}" loading="lazy" style="aspect-ratio:${im.r}">
          <span class="item-cap cap"><span class="num">${dos(n)}</span><span>${esc(p.titulo)}<br>${esc(segunda(p, im))}</span></span>
        </a>`;
      }).join('')).join('')}
    </section>`;
  }

  // ---------- Proyecto: fotos en vertical ----------
  function proyectoHTML(p) {
    const sig = P[(P.indexOf(p) + 1) % P.length];
    return `<section class="project" aria-label="${esc(p.titulo)}">
      <h1 class="vh">${esc(p.titulo)}</h1>
      <ol class="frames">${p.imagenes.map((im, k) => `
        <li class="frame" id="f${k + 1}" data-n="${k + 1}"><img src="${IMG}${im.src}" alt="${esc(im.alt)}"${k > 1 ? ' loading="lazy"' : ''} style="aspect-ratio:${im.r}"></li>`).join('')}
      </ol>
      <div class="next">
        <span class="cap mute">${esc(U('siguienteProyecto'))}</span>
        <a class="t" href="#/${sig.slug}/1">${esc(sig.titulo)}</a>
      </div>
    </section>
    <p class="count cap" aria-live="polite"></p>
    <div class="foot">
      <p class="foot-cap cap"><span class="num">${p.num}</span><span>${esc(p.titulo)}<span class="count-m mute"></span><br><span class="mute js-sub"></span></span></p>
      <button type="button" class="t foot-end cap" data-info aria-haspopup="dialog">${esc(U('infoProyecto'))}</button>
    </div>`;
  }

  function iniciarProyecto(p, n) {
    actual = { p, n };
    const total = p.imagenes.length;
    const cuenta = vista.querySelector('.count');
    const sub = vista.querySelector('.js-sub');
    const cuentaM = vista.querySelector('.count-m');
    const marcar = (k) => {
      actual.n = k;
      cuenta.textContent = k + ' / ' + total;
      cuentaM.textContent = '  ' + k + ' / ' + total;
      const im = p.imagenes[k - 1];
      sub.textContent = im.detalle ? T(im.detalle) : segunda(p, im);
      history.replaceState(null, '', '#/' + p.slug + '/' + k);
    };
    marcar(n);
    if (n > 1) document.getElementById('f' + n).scrollIntoView({ block: 'center' });
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) marcar(Number(e.target.dataset.n)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    vista.querySelectorAll('.frame').forEach((f) => obs.observe(f));
    limpiar.push(() => obs.disconnect());
  }

  function irFoto(delta) {
    const k = Math.min(Math.max(actual.n + delta, 1), actual.p.imagenes.length);
    document.getElementById('f' + k).scrollIntoView({ block: 'center', behavior: calmo.matches ? 'auto' : 'smooth' });
  }

  // ---------- Panel de información del proyecto ----------
  function abrirPanel(p) {
    const valor = (v) => (v.startsWith('=') ? v.slice(1) : T(v));
    const credito = ([tipo, txt]) => tipo === 'colab'
      ? `${esc(U('colab'))} <a href="https://instagram.com/${txt.slice(1)}" target="_blank" rel="noopener">${esc(txt)}</a>`
      : `${esc(U(tipo))} ${esc(txt)}`;
    panel.innerHTML = `<div class="panel-in" tabindex="-1" autofocus>
      <div class="panel-head">
        <h2 id="panel-titulo">${esc(p.titulo)}</h2>
        <button type="button" class="t is-dim" data-close>${esc(U('cerrar'))}</button>
      </div>
      <p class="cap mute">${esc(T(p.antetitulo))}</p>
      <p class="panel-text">${esc(T(p.texto))}</p>
      <dl class="facts cap">${p.ficha.map(([k, v]) => `<div><dt>${esc(T(k))}</dt><dd>${esc(valor(v))}</dd></div>`).join('')}</dl>
      <p class="credits cap">${p.creditos.map(credito).join('<br>')}</p>
    </div>`;
    panel.showModal();
  }
  panel.addEventListener('click', (e) => {
    if (e.target === panel || e.target.closest('[data-close]')) panel.close();
  });

  // ---------- Info ----------
  function info() {
    const esp = ['k41', 'k42', 'k43', 'k44', 'k45', 'k46', 'k47', 'spEmb', 'spPrint', 'spShoe'].map(T).join(', ');
    const edu = [['k49', 'Universidad de la República · Montevideo', '2018 — 2022'], ['k50', 'U.T.U. · Montevideo', '2017 — 2019'], ['k51', 'Instituto BIOS', '2017']];
    const idiomas = [['lang_spanish', 'k53'], ['lang_english', 'k54'], ['lang_italian', 'k55'], ['lang_catalan', 'k55'], ['lang_portuguese', 'k56']];
    const nivel = (k) => T(k).replace(/^·\s*/, '');
    const bloque = (titulo, html) => `<section class="block"><h2 class="lbl cap">${esc(titulo)}</h2><div class="body">${html}</div></section>`;
    return `<section class="info"><div class="info-grid">
      <h1 class="vh">Nicolás Valiero — ${esc(U('info'))}</h1>
      <div class="lead">
        <p class="cap mute">${esc(T('role'))}</p>
        <p>${esc(T('k38'))}</p>
        <p>${esc(T('k39'))}</p>
      </div>
      ${bloque(T('experience'), `<ol class="rows">${C.experiencia[lang].map((j) => `<li>
          <span class="c1 mute num">${esc(rango(j.dates))}</span>
          <span class="c2">${esc(j.firm)}<br><span class="mute">${esc(j.place)}</span></span>
          <span class="c3">${esc(j.title)}<span class="desc">${esc(j.role)}</span></span>
        </li>`).join('')}</ol>`)}
      ${bloque(T('k48'), `<ol class="rows">${edu.map(([k, d, y]) => `<li>
          <span class="c1 mute num">${esc(rango(y))}</span><span class="c2">${esc(T(k))}</span><span class="c3 mute">${esc(d)}</span>
        </li>`).join('')}</ol>`)}
      ${bloque(T('k40'), `<p class="plain">${esc(esp)}.</p>`)}
      ${bloque(T('k52'), `<ul class="rows">${idiomas.map(([l, n]) => `<li>
          <span class="c1">${esc(T(l))}</span><span class="c2 mute">${esc(nivel(n))}</span>
        </li>`).join('')}</ul>`)}
      ${bloque(U('contacto'), `<p class="plain">${esc(T('k58'))}</p>
        <p class="links" style="margin-top:var(--sp-4)">
          <a class="t" href="mailto:nicolasdiazvaliero@gmail.com">nicolasdiazvaliero@gmail.com</a>
          <a class="t" href="tel:+34618502677">+34 618 502 677</a>
          <a class="t" href="https://www.linkedin.com/in/nicol%C3%A1s-valiero-2278892b0/" target="_blank" rel="noopener">LinkedIn</a>
          <a class="t" href="https://instagram.com/_monasterio_" target="_blank" rel="noopener">Instagram</a>
        </p>
        <p class="cap mute">${esc(T('available'))}</p>`)}
    </div></section>`;
  }

  // ---------- Pintar ----------
  function pintar(enfocar) {
    limpiar.forEach((f) => f()); limpiar = [];
    actual = null;
    const r = leerRuta();
    document.documentElement.lang = lang;
    cabecera(r);
    if (panel.open) panel.close();
    document.body.classList.toggle('is-fixed', r.vista === 'home');
    window.scrollTo(0, 0);
    if (r.vista === 'home') { vista.innerHTML = home(); document.title = 'Nicolás Valiero'; iniciarHome(); }
    if (r.vista === 'index') { vista.innerHTML = index(); document.title = 'Index — Nicolás Valiero'; }
    if (r.vista === 'info') { vista.innerHTML = info(); document.title = 'Info — Nicolás Valiero'; }
    if (r.vista === 'proyecto') {
      vista.innerHTML = proyectoHTML(r.p);
      document.title = r.p.titulo + ' — Nicolás Valiero';
      iniciarProyecto(r.p, r.n);
    }
    if (enfocar) vista.focus({ preventScroll: true });
  }

  // ---------- Eventos ----------
  window.addEventListener('hashchange', () => pintar(true));

  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lang]');
    if (l) { lang = l.dataset.lang; localStorage.setItem('nv-lang', lang); pintar(false); return; }
    const d = e.target.closest('[data-dens]');
    if (d) {
      dens = Number(d.dataset.dens); localStorage.setItem('nv-dens', dens);
      vista.querySelector('.index').dataset.d = dens;
      top.querySelectorAll('[data-dens]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dens) === dens)));
      return;
    }
    if (actual && e.target.closest('[data-info]')) abrirPanel(actual.p);
  });

  document.addEventListener('keydown', (e) => {
    if (!actual || panel.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if (['ArrowDown', 'ArrowRight', 'j'].includes(e.key)) { e.preventDefault(); irFoto(1); }
    if (['ArrowUp', 'ArrowLeft', 'k'].includes(e.key)) { e.preventDefault(); irFoto(-1); }
    if (e.key === 'i' || e.key === 'I') abrirPanel(actual.p);
  });

  pintar(false);
})();
