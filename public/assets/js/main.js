/* Lake — animações (rolagem suave: Lenis, em lenis.min.js) */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var vh = window.innerHeight;

  /* Rolagem "amanteigada": inércia na roda do mouse e no trackpad.
     No toque (celular) a rolagem continua a nativa do aparelho.
     Desligada para quem pede menos movimento. */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, allowNestedScroll: true, autoRaf: true, virtualScroll: paginar });
    window.lenis = lenis;
  }

  /* Desktop (≥980px): cada movimento da roda leva à próxima seção (ou à anterior).
     Seção bem mais alta que a tela (sobra > 150px): primeiro mostra o fim dela, depois passa para a próxima. */
  var secoes = [].slice.call(document.querySelectorAll("main > section"));
  var ocupado = false, esperarPausa = false, ultimaRoda = 0;
  function paradas() {
    var h = window.innerHeight, max = document.documentElement.scrollHeight - h, y = window.scrollY, lista = [0, max];
    secoes.forEach(function (sec) {
      var top = Math.round(sec.getBoundingClientRect().top + y);
      lista.push(top);
      if (sec.offsetHeight - h > 150) lista.push(top + sec.offsetHeight - h);
    });
    return lista.map(function (v) { return Math.min(max, Math.max(0, v)); })
      .sort(function (a, b) { return a - b; })
      .filter(function (v, i, a) { return i === 0 || v - a[i - 1] > 40; });
  }
  function paginar(data) {
    var e = data.event;
    if (!e || e.type !== "wheel" || e.ctrlKey || window.innerWidth < 980 || secoes.length < 2) return true;
    if (document.documentElement.classList.contains("has-pop")) return true; // artigo aberto: rola o artigo
    if (e.target.closest && e.target.closest(".pop, .ed-barra, [contenteditable='true']")) return true;
    if (Math.abs(data.deltaY) <= Math.abs(data.deltaX)) return true;
    if (e.cancelable) e.preventDefault();
    var agora = Date.now(), intervalo = agora - ultimaRoda;
    ultimaRoda = agora;
    if (ocupado) return false;
    // depois de uma troca, ignora o "embalo" do trackpad até o dedo parar
    if (esperarPausa) { if (intervalo < 220) return false; esperarPausa = false; }
    if (Math.abs(data.deltaY) < 3) return false;
    var y = window.scrollY, lista = paradas(), alvo = null, i;
    if (data.deltaY > 0) { for (i = 0; i < lista.length; i++) if (lista[i] > y + 8) { alvo = lista[i]; break; } }
    else { for (i = lista.length - 1; i >= 0; i--) if (lista[i] < y - 8) { alvo = lista[i]; break; } }
    if (alvo === null) return false;
    ocupado = true;
    setTimeout(function () { if (ocupado) { ocupado = false; esperarPausa = true; } }, 1600); // segurança
    lenis.scrollTo(alvo, {
      duration: 1.1,
      easing: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
      onComplete: function () { ocupado = false; esperarPausa = true; }
    });
    return false;
  }

  /* Entradas por tempo, disparadas quando o elemento aparece na tela */
  var fx = document.querySelectorAll(".fx");
  if (reduce || !("IntersectionObserver" in window)) {
    fx.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, d = Number(el.getAttribute("data-delay") || 0);
        setTimeout(function () { el.classList.add("is-in"); }, d);
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    fx.forEach(function (el) { io.observe(el); });
  }

  /* Efeitos ligados à rolagem */
  var par = [].map.call(document.querySelectorAll("[data-par]"), function (el) {
    return { el: el, a: Number(el.getAttribute("data-par")) };
  });
  var hpar = [].map.call(document.querySelectorAll("[data-hpar]"), function (el) {
    return { el: el, dir: Number(el.getAttribute("data-hpar")), sec: el.closest("section") };
  });
  var fades = [].map.call(document.querySelectorAll("[data-fadeout]"), function (el) {
    return { el: el, sec: el.closest("section") };
  });
  var dots = [].map.call(document.querySelectorAll(".dots a, .pnav a"), function (a) {
    return { a: a, sec: document.getElementById(a.getAttribute("data-target")) };
  });

  /* Botão do Portfolio: só aparece depois que a seção "Sobre" passou */
  var btnPort = document.querySelector(".btn-portfolio");
  var sobre = document.getElementById("sobre");
  if (!btnPort || !sobre) btnPort = null;

  // progresso do elemento na tela: 0 quando entra por baixo, 1 quando sai por cima
  function progress(top, h) { return clamp((vh - top) / (vh + h), 0, 1); }

  function onScroll() {
    var desk = window.innerWidth >= 980;
    if (!reduce) {
      if (desk) par.forEach(function (p) {
        // posição sem a transformação: usa o pai (grade) + offsetTop
        var top = p.el.offsetParent.getBoundingClientRect().top + p.el.offsetTop;
        var t = p.a * (1 - 2 * progress(top, p.el.offsetHeight));
        p.el.style.transform = "translate3d(0," + t.toFixed(1) + "px,0)";
      });
      hpar.forEach(function (p) {
        var r = p.sec.getBoundingClientRect();
        var shift = p.sec.offsetWidth * 0.044;
        var t = p.dir * (-shift + 2 * shift * progress(r.top, r.height));
        p.el.style.transform = "translate3d(" + t.toFixed(1) + "px,0,0)";
      });
      fades.forEach(function (f) {
        if (!desk) { f.el.style.opacity = ""; return; }
        var r = f.sec.getBoundingClientRect();
        var pr = progress(r.top, r.height);
        f.el.style.opacity = clamp(1 - 2 * (pr - 0.5), 0, 1).toFixed(3);
      });
    }
    if (btnPort) btnPort.classList.toggle("is-hidden", sobre.getBoundingClientRect().bottom > vh / 2);
    var mid = vh / 2, active = null;
    dots.forEach(function (d) {
      var r = d.sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) active = d;
    });
    dots.forEach(function (d) { d.a.classList.toggle("is-active", d === active); });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); }
  }, { passive: true });
  /* Seções de 95vh: o conteúdo encolhe se não couber na altura da tela */
  var ajustaveis = [].slice.call(document.querySelectorAll(".hero, .about, .project, .contact"));
  function encaixar() {
    ajustaveis.forEach(function (sec) {
      var h = parseFloat(getComputedStyle(sec).getPropertyValue("--h"));
      if (!h || window.innerWidth < 980) { sec.style.removeProperty("--fit"); return; }
      sec.style.setProperty("--fit", Math.min(1, sec.clientHeight / h).toFixed(4));
    });
  }
  encaixar();
  window.addEventListener("resize", function () { vh = window.innerHeight; encaixar(); onScroll(); });
  onScroll();

  /* Vídeos da lista de trabalhos: tocam só quando estão na tela */
  var lazy = document.querySelectorAll("video[data-lazyplay]");
  if (lazy.length && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { v.preload = "auto"; var r = v.play(); if (r && r.catch) r.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: "200px 0px" });
    lazy.forEach(function (v) { vio.observe(v); });
  }

  /* Artigos em sobreposição: "leia mais" abre, X / Esc / clique no fundo fecha */
  var openPop = null, lastFocus = null, popLenis = null;
  function closePop() {
    if (!openPop) return;
    var p = openPop; openPop = null;
    p.classList.remove("is-open");
    if (popLenis) { popLenis.destroy(); popLenis = null; }
    p.querySelectorAll("video").forEach(function (v) { v.pause(); });
    setTimeout(function () { p.hidden = true; document.documentElement.classList.remove("has-pop"); if (lenis) lenis.start(); }, reduce ? 0 : 400);
    if (lastFocus) lastFocus.focus();
  }
  function showPop(id) {
    var p = document.getElementById("popup-" + id);
    if (!p) return;
    lastFocus = document.activeElement;
    openPop = p;
    p.hidden = false;
    p.querySelector(".pop__scroll").scrollTop = 0;
    document.documentElement.classList.add("has-pop");
    if (lenis) {
      lenis.stop();
      // o artigo aberto ganha a mesma rolagem suave da página
      var box = p.querySelector(".pop__scroll");
      popLenis = new window.Lenis({ wrapper: box, content: box.firstElementChild, eventsTarget: box, lerp: 0.085, autoRaf: true });
    }
    p.querySelectorAll("video[autoplay]").forEach(function (v) { var r = v.play(); if (r && r.catch) r.catch(function () {}); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add("is-open"); }); });
    p.querySelector(".pop__close").focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-popup]").forEach(function (b) {
    b.addEventListener("click", function () { showPop(b.getAttribute("data-popup")); });
    // vídeo do Portfolio que abre o case: também abre com Enter/Espaço
    if (b.getAttribute("role") === "button") b.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showPop(b.getAttribute("data-popup")); }
    });
  });
  document.querySelectorAll(".pop").forEach(function (p) {
    p.querySelector(".pop__close").addEventListener("click", closePop);
    p.querySelector(".pop__scroll").addEventListener("click", function (e) { if (e.target === e.currentTarget) closePop(); });
    p.querySelectorAll("video[autoplay]").forEach(function (v) { v.pause(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  /* Vídeos com som nos artigos: o botão do centro dá o play e some; volta quando o vídeo pausa ou termina */
  document.querySelectorAll(".vplay").forEach(function (b) {
    var v = b.previousElementSibling, caixa = b.parentNode;
    if (!v || v.tagName !== "VIDEO") return;
    function tocar() { v.controls = true; var r = v.play(); if (r && r.catch) r.catch(function () {}); }
    b.addEventListener("click", tocar);
    // antes do primeiro play o vídeo ainda não tem controles: clicar em qualquer ponto dele também toca
    v.addEventListener("click", function () { if (!v.controls) tocar(); });
    v.addEventListener("play", function () { caixa.classList.add("is-tocando"); });
    v.addEventListener("pause", function () { if (!v.seeking) caixa.classList.remove("is-tocando"); });
    v.addEventListener("ended", function () { caixa.classList.remove("is-tocando"); });
  });

  /* Rolagem suave para as âncoras */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { duration: 1.4 });
      else window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: reduce ? "auto" : "smooth" });
    });
  });
})();
