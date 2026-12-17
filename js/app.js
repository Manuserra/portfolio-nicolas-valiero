// ============================================================
//  MOTOR DE LA WEB (no hace falta tocarlo para cambiar textos o fotos)
//  - Lee la plantilla <template id="plantilla"> de index.html
//  - Sustituye {{...}} con los textos de js/contenido.js
//  - <sc-for list="{{jobs}}" as="job"> repite un bloque por cada puesto
//  - <sc-if value="{{showXX}}"> muestra el bloque solo si es verdadero
//  - data-act="..." ejecuta una acción al hacer clic
//  - data-zoom: la foto se puede ampliar en el visor
// ============================================================
(function () {
  const C = window.CONTENIDO;
  const state = { lang: 'es', abiertos: {}, lb: null };
  const TPL = document.getElementById('plantilla').innerHTML;
  const root = document.getElementById('app');
  let V = {}, galeria = [];

  function valores() {
    const L = state.lang === 'en' ? 'en' : 'es';
    const t = C.textos[L];
    const v = {
      ground: '#F3F1EC', t, jobs: C.experiencia[L],
      setEs: () => set({ lang: 'es' }), setEn: () => set({ lang: 'en' }),
      esOp: L === 'es' ? '1' : '0.6', enOp: L === 'en' ? '1' : '0.6',
      esDec: L === 'es' ? 'underline' : 'none', enDec: L === 'en' ? 'underline' : 'none',
      esPressed: String(L === 'es'), enPressed: String(L === 'en'),
      lbOpen: state.lb !== null,
      lbSrc: state.lb !== null ? galeria[state.lb].src : '',
      lbAlt: state.lb !== null ? galeria[state.lb].alt : '',
      lbCount: state.lb !== null ? (state.lb + 1) + ' / ' + galeria.length : '',
      lbClose: () => set({ lb: null }),
      lbPrev: () => set({ lb: (state.lb - 1 + galeria.length) % galeria.length }),
      lbNext: () => set({ lb: (state.lb + 1) % galeria.length })
    };
    for (const [k, n] of Object.entries(C.desplegables)) {
      const on = !!state.abiertos[k];
      v['show' + k] = on;
      v['t' + k] = () => { state.abiertos[k] = !on; render(); };
      v['l' + k] = on ? t.less : t.more + ' · +' + n + ' ↓';
    }
    return v;
  }
  function set(o) { Object.assign(state, o); render(); }
  const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function render() {
    V = valores();
    let h = TPL;
    h = h.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (m, l, as, inner) =>
      (get(V, l) || []).map((it) => inner.replace(new RegExp('\\{\\{' + as + '\\.(\\w+)\\}\\}', 'g'), (_, k) => esc(it[k] ?? ''))).join(''));
    h = h.replace(/<sc-if value="\{\{(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (m, k, inner) => (get(V, k) ? inner : ''));
    h = h.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, p) => { const x = get(V, p); return typeof x === 'function' ? '' : esc(x ?? ''); });
    root.innerHTML = h;
    document.documentElement.lang = state.lang;
    document.body.style.overflow = V.lbOpen ? 'hidden' : '';
    if (state.lb === null) galeria = [...root.querySelectorAll('[data-zoom] img')].map((i) => ({ src: i.getAttribute('src'), alt: i.alt }));
  }

  root.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (z) { const src = z.querySelector('img').getAttribute('src'); set({ lb: Math.max(0, galeria.findIndex((g) => g.src === src)) }); return; }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const f = get(V, b.dataset.act);
    if (typeof f === 'function') { e.preventDefault(); f(); }
  });
  document.addEventListener('keydown', (e) => {
    if (state.lb === null) return;
    if (e.key === 'Escape') V.lbClose();
    if (e.key === 'ArrowRight') V.lbNext();
    if (e.key === 'ArrowLeft') V.lbPrev();
  });
  render();
})();
