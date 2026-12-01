/* Lake — efeitos do celular (até 979px). O desktop não usa nada daqui.
   Parallax vertical nas imagens dos projetos e nos vídeos do Sobre/Contato,
   e esconde a pílula "veja o portfolio" enquanto o contato está na tela. */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var celular = window.matchMedia("(max-width: 979px)");
  var btn = document.querySelector(".btn-portfolio");
  var contato = document.querySelector(".contact");
  var itens = [];

  document.querySelectorAll(".project").forEach(function (sec) {
    var m = sec.querySelector(".project__bg img, .project__bg video");
    if (m) itens.push({ el: m, box: sec, forca: 0.07, escala: 1.2 });
  });
  document.querySelectorAll(".contact .vid__in video").forEach(function (v) {
    itens.push({ el: v, box: v.parentNode, forca: 0.08, escala: 1.18 });
  });
  // vídeos de fundo do Sobre: cada um anda numa velocidade (data-par, como no desktop)
  var sobre = document.querySelector(".about");
  var fundos = sobre ? [].map.call(sobre.querySelectorAll(".vid"), function (v) {
    return { el: v, forca: Number(v.getAttribute("data-par") || 200) * 0.45 };
  }) : [];

  function limpar() {
    itens.forEach(function (it) { it.el.style.transform = ""; });
    fundos.forEach(function (f) { f.el.style.removeProperty("--my"); });
    if (btn) btn.classList.remove("m-escondido");
  }

  function atualizar() {
    if (!celular.matches) return;
    var vh = window.innerHeight;
    itens.forEach(function (it) {
      var r = it.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      var y = it.forca * r.height * (1 - 2 * p);
      it.el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0) scale(" + it.escala + ")";
    });
    if (sobre) {
      var rs = sobre.getBoundingClientRect();
      if (rs.bottom > -200 && rs.top < vh + 200) {
        var ps = Math.min(1, Math.max(0, (vh - rs.top) / (vh + rs.height)));
        fundos.forEach(function (f) { f.el.style.setProperty("--my", (f.forca * (1 - 2 * ps)).toFixed(1) + "px"); });
      }
    }
    if (btn && contato) {
      var c = contato.getBoundingClientRect();
      btn.classList.toggle("m-escondido", c.top < vh * 0.85 && c.bottom > vh * 0.3);
    }
  }

  var pendente = false;
  window.addEventListener("scroll", function () {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(function () { pendente = false; atualizar(); });
  }, { passive: true });
  window.addEventListener("resize", atualizar);
  var mudou = function () { if (celular.matches) atualizar(); else limpar(); };
  if (celular.addEventListener) celular.addEventListener("change", mudou); else celular.addListener(mudou);
  atualizar();
})();
