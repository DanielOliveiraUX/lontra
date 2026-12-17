/* Botão "atualizações": arrasta para qualquer lugar (a posição fica guardada neste navegador) e abre a lista de ajustes. */
(function () {
  "use strict";
  var b = document.querySelector(".atu-botao"), d = document.querySelector(".atu");
  if (!b || !d) return;
  var CHAVE = "lake-atualizacoes", M = 8, pos = null;   // pos = fração da área livre (0 a 1), para servir em qualquer tela
  try { pos = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
  if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) pos = null;
  function livre() { return { w: Math.max(1, window.innerWidth - b.offsetWidth - 2 * M), h: Math.max(1, window.innerHeight - b.offsetHeight - 2 * M) }; }
  function por(x, y) { b.style.left = x + "px"; b.style.top = y + "px"; b.style.bottom = "auto"; }
  function aplicar() { if (pos) { var l = livre(); por(M + pos.x * l.w, M + pos.y * l.h); } }
  function mover(x, y) {
    var l = livre();
    pos = { x: Math.min(1, Math.max(0, (x - M) / l.w)), y: Math.min(1, Math.max(0, (y - M) / l.h)) };
    aplicar();
  }
  function guardar() { try { localStorage.setItem(CHAVE, JSON.stringify(pos)); } catch (e) {} }
  aplicar();
  window.addEventListener("resize", aplicar);

  var ini = null, arrastou = false;
  b.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    var r = b.getBoundingClientRect();
    ini = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top }; arrastou = false;
    try { b.setPointerCapture(e.pointerId); } catch (err) {}
  });
  b.addEventListener("pointermove", function (e) {
    if (!ini) return;
    if (!arrastou && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 6) return;   // tremida de clique não é arrasto
    arrastou = true; b.classList.add("is-arrastando");
    mover(e.clientX - ini.dx, e.clientY - ini.dy);
  });
  function soltar() { if (!ini) return; ini = null; b.classList.remove("is-arrastando"); if (arrastou) guardar(); }
  b.addEventListener("pointerup", soltar);
  b.addEventListener("pointercancel", soltar);
  b.addEventListener("click", function (e) {
    if (arrastou && e.detail) { arrastou = false; return; }
    arrastou = false;
    d.showModal();
  });
  // teclado: Alt + setas também movem o botão
  b.addEventListener("keydown", function (e) {
    var v = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!v || !e.altKey) return;
    e.preventDefault(); var r = b.getBoundingClientRect(); mover(r.left + v[0], r.top + v[1]); guardar();
  });

  d.querySelector(".atu-fechar").addEventListener("click", function () { d.close(); });
  d.addEventListener("click", function (e) { if (e.target === d) d.close(); });   // clique fora da lista
  // a página atrás não pode rolar nem mudar de tela enquanto se usa a lista ou se arrasta o botão
  ["wheel", "touchstart", "touchmove", "touchend", "keydown"].forEach(function (ev) {
    d.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
  });
  ["touchstart", "touchmove", "touchend"].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
})();
