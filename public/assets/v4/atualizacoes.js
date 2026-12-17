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

  /* ---------------- "Ver ajuste" ---------------- */
  var raiz = document.documentElement, foco = document.querySelector(".atu-foco"), sombra = foco.querySelector(".atu-sombra");
  var nota = document.querySelector(".atu-nota"), previa = document.querySelector(".atu-previa");
  var embutido = window.self !== window.top && /[?&]previa=1/.test(location.search);   // esta página está dentro da prévia do celular
  if (embutido) raiz.classList.add("atu-embutido");
  var pagina = /\/portfolio\//.test(location.pathname) ? "portfolio" : "home";
  var alvos = [], aneis = [], rodada = 0;

  function cria(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function celular() { return window.innerWidth < 980; }
  function emPe() { return window.innerHeight > window.innerWidth; }

  // conteúdo da nota (a mesma para a página e para a prévia)
  function montarNota(caixa, a, o, aviso) {
    var li = a.closest("li"), g = li.parentNode.previousElementSibling;
    caixa.replaceChildren(cria("p", "atu-n-grupo", g.textContent), cria("p", "atu-n-titulo", li.querySelector("h4").textContent));
    if (o.aba) caixa.append(cria("span", "atu-n-aba", "🦦 " + o.aba));
    caixa.append(cria("p", "atu-n-texto", li.querySelector("p").textContent));
    if (o.dica && !(celular() && /mouse|teclado|janela/.test(o.dica))) caixa.append(cria("p", "atu-n-dica", o.dica));
    if (aviso) caixa.append(cria("p", "atu-n-texto", aviso));
    var ac = cria("div", "atu-n-acoes"), volta = cria("button", "is-pri", "Voltar à lista"), fecha = cria("button", "", "Fechar");
    volta.type = fecha.type = "button";
    volta.addEventListener("click", function () { sair(); abrirEm(li); });
    fecha.addEventListener("click", sair);
    ac.append(volta);
    if (o.painel) { var p = cria("a", "", "Abrir o painel"); p.href = "/gestao/"; p.target = "_blank"; p.rel = "noopener"; ac.append(p); }
    ac.append(fecha); caixa.append(ac);
  }
  function abrirEm(li) {
    d.querySelectorAll(".is-atual").forEach(function (x) { x.classList.remove("is-atual"); });
    li.classList.add("is-atual");
    d.showModal();
    li.scrollIntoView({ block: "center" });
    li.querySelector(".atu-ver").focus({ preventScroll: true });
  }
  function sair() {
    rodada++; alvos = []; aneis.forEach(function (x) { x.remove(); }); aneis = [];
    foco.hidden = nota.hidden = true; raiz.classList.remove("atu-vendo");
    if (previa.open) previa.close();
  }
  previa.addEventListener("close", function () { previa.querySelector("iframe").src = "about:blank"; });

  // contornos: acompanham os elementos quadro a quadro, porque a página rola e os vídeos se movem
  function retangulos() {
    var W = window.innerWidth, H = window.innerHeight, M = 5;
    return alvos.map(function (el) {
      if (el.matches(".is-hidden, .m-escondido")) return null;
      var r = el.getBoundingClientRect();
      var x0 = Math.max(M, r.left - 6), y0 = Math.max(M, r.top - 6), x1 = Math.min(raiz.clientWidth - M, r.right + 6), y1 = Math.min(H - M, r.bottom + 6);
      return r.width && x1 - x0 > 8 && y1 - y0 > 8 && x0 < W ? [x0, y0, x1, y1] : null;
    });
  }
  function desenhar() {
    var W = window.innerWidth, H = window.innerHeight, rs = retangulos();
    rs.forEach(function (r, i) {
      var s = aneis[i].style;
      s.display = r ? "" : "none";
      if (r) { s.transform = "translate(" + r[0] + "px," + r[1] + "px)"; s.width = r[2] - r[0] + "px"; s.height = r[3] - r[1] + "px"; }
    });
    // a sombra é cortada em volta de cada contorno (faixas sobrepostas não se anulam)
    var furos = rs.filter(Boolean);
    sombra.style.opacity = furos.length ? "1" : "0";
    var mk = "linear-gradient(#000 0 0)", im = [mk], ps = ["0 0"], sz = ["100% 100%"];
    furos.forEach(function (r) { im.push(mk); ps.push(r[0] + "px " + r[1] + "px"); sz.push(r[2] - r[0] + "px " + (r[3] - r[1]) + "px"); });
    var op = [furos.length ? "exclude" : "add"].concat(furos.map(function () { return "add"; })).join(",");   // tudo, menos a soma dos furos
    sombra.style.mask = im.map(function (g, i) { return g + " " + ps[i] + " / " + sz[i] + " no-repeat"; }).join(",");
    sombra.style.maskComposite = op;
    return furos;
  }
  // a nota fica no canto que menos cobre o ajuste
  function posicionar(furos) {
    var W = raiz.clientWidth, H = window.innerHeight, w = nota.offsetWidth, h = nota.offsetHeight, m = 12, melhor = null;
    var xs = celular() && emPe() ? [(W - w) / 2] : [W - w - 24, (W - w) / 2, 24], ys = [H - h - m - 8, (H - h) / 2, m + 8];
    ys.forEach(function (y, iy) { xs.forEach(function (x, ix) {
      var c = 0;
      furos.forEach(function (r) { c += Math.max(0, Math.min(x + w, r[2]) - Math.max(x, r[0])) * Math.max(0, Math.min(y + h, r[3]) - Math.max(y, r[1])); });
      c += (iy === 1 ? 400 : iy * 40) + ix * 10;
      if (!melhor || c < melhor.c) melhor = { c: c, x: x, y: y };
    }); });
    nota.style.left = melhor.x + "px"; nota.style.top = Math.max(8, melhor.y) + "px";
  }

  function mostrarAqui(a, o) {
    sair();
    var id = ++rodada;
    if (d.open) d.close();
    raiz.classList.add("atu-vendo");
    alvos = o.alvo ? [].slice.call(document.querySelectorAll(o.alvo)) : [];
    var destino = o.ir ? document.querySelector(o.ir) : alvos[0];
    aneis = alvos.map(function () { return foco.appendChild(cria("div", "atu-anel")); });
    if (!embutido) {
      var aviso = !o.modo && celular() ? "Você está no celular, e este ajuste é da versão do computador." :
        o.modo === "deitado" && celular() && emPe() ? "Vire o celular para ver este ajuste." :
        o.modo === "pe" && celular() && !emPe() ? "Deixe o celular em pé para ver este ajuste." : "";
      montarNota(nota, a, o, aviso);
      nota.hidden = false; nota.style.opacity = "0";
      nota.focus({ preventScroll: true });
    }
    foco.hidden = !alvos.length;
    if (destino && window.lakeIr) window.lakeIr(destino);
    // espera a página chegar e parar; só então posiciona a nota e repete a animação, se for o caso
    var t0 = performance.now(), antes = -1, paradoDesde = t0, pronto = false;
    (function quadro(t) {
      if (id !== rodada) return;
      var furos = desenhar();
      if (window.scrollY !== antes) { antes = window.scrollY; paradoDesde = t; }
      if (!pronto && t - t0 > 350 && (t - paradoDesde > 250 || t - t0 > 3000)) {
        pronto = true;
        if (!embutido) { if (o.aba) { nota.style.left = "24px"; nota.style.top = "20px"; } else posicionar(furos); nota.style.opacity = "1"; }
        if (o.anima) repetir(id);
      }
      requestAnimationFrame(quadro);
    })(t0);
  }
  function repetir(id) {
    var fx = alvos.filter(function (el) { return el.classList.contains("fx"); });
    setTimeout(function () {
      if (id !== rodada) return;
      fx.forEach(function (el) { el.classList.remove("is-in"); });
      setTimeout(function () { fx.forEach(function (el, n) { setTimeout(function () { el.classList.add("is-in"); }, n * 170); }); }, 750);
    }, 900);
  }

  // ajuste de celular visto no computador: abre o site numa moldura do tamanho do aparelho
  function mostrarPrevia(a, o) {
    sair();
    if (d.open) d.close();
    var w = o.modo === "deitado" ? 844 : 390, h = o.modo === "deitado" ? 390 : 844;
    var f = previa.querySelector("iframe"), c = previa.querySelector(".atu-cel");
    var e = Math.min(1, (window.innerHeight - 72) / h, (window.innerWidth - 440) / w);
    f.style.width = w + "px"; f.style.height = h + "px"; f.style.transform = "scale(" + e + ")";
    c.style.width = w * e + "px"; c.style.height = h * e + "px";
    montarNota(previa.querySelector(".atu-previa__nota"), a, o, "Prévia no tamanho de um celular. Você pode rolar dentro dela.");
    f.src = a.getAttribute("href") + "&previa=1";
    previa.showModal();
  }

  function ver(a) {
    var o = JSON.parse(a.getAttribute("data-onde"));
    if (o.modo && !celular() && !embutido) mostrarPrevia(a, o);
    else if ((o.pag || "home") === pagina) mostrarAqui(a, o);
    else location.href = a.href;
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".atu-ver");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); ver(a);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !nota.hidden) sair(); });
  window.addEventListener("resize", function () { if (!nota.hidden && alvos.length) posicionar(desenhar()); });

  // chegou por um link "Ver ajuste" vindo da outra página (ou compartilhado)
  var pedido = (location.search.match(/[?&]ajuste=([0-9a-f]+)/) || [])[1];
  var link = pedido && d.querySelector('.atu-ver[data-id="' + pedido + '"]');
  if (link) {
    if (!embutido) history.replaceState(null, "", location.pathname);
    var comecar = function () { setTimeout(function () { ver(link); }, 500); };
    if (document.readyState === "complete") comecar();
    else { var ja = false, uma = function () { if (!ja) { ja = true; comecar(); } }; window.addEventListener("load", uma); setTimeout(uma, 1200); }
  }
})();
