// VERSIÓN 2 — punto de partida.
// Lee los textos compartidos con la v1 desde ../js/contenido.js (window.CONTENIDO).
(function () {
  const t = window.CONTENIDO.textos.es;
  document.getElementById('rol').textContent = t.role;
})();
