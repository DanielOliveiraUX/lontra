/* Lake v2 — rolagem por telas, animações ligadas à rolagem e efeitos de fundo.
   Ajustes pedidos pelo cliente em 06/12/2026 (Notion "Considerações Site Lake").

   Como funciona:
   - A página é dividida em "telas" (cada seção da Home; no celular o "Sobre" vira duas telas).
   - Desktop com mouse/trackpad: cada movimento da roda, ou as setas / PageUp / PageDown / espaço,
     leva à tela seguinte ou anterior (Lenis faz a animação). Nunca trava: se algo interromper,
     a página volta sozinha para a tela mais próxima.
   - Celular / tablet (toque): o próprio navegador encaixa as telas (CSS scroll-snap).
   - Ao chegar numa tela, os textos dela aparecem; ao sair, as animações tocam ao contrário.
     Exceção: os textos do "Sobre" só se desfazem quando se volta para cima. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toque = root.classList.contains("toque");
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var vh = window.innerHeight;
  var ehPortfolio = document.body.classList.contains("page-portfolio");
  var desktopLargura = function () { return window.innerWidth >= 980; };
  var modoTelas = function () { return !toque && desktopLargura(); };          // paginação pela roda
  var paginado = function () { return modoTelas() || toque; };                 // roda (desktop) ou gesto (toque)
  var aberto = function () { return root.classList.contains("has-pop"); };
  /* Ordem de entrada dos textos do "Sobre":
     "blocos"   = coluna da esquerda de cima para baixo, depois a da direita (v3);
     "original" = os atrasos de cada texto definidos no template (como na v2). */
  var ORDEM_SOBRE = "blocos";
  if (ORDEM_SOBRE === "blocos") root.classList.add("sobre-blocos");
  var easing = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* ---------------- Rolagem suave (só mouse/trackpad) ---------------- */
  var lenis = null;
  if (!reduce && !toque && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, allowNestedScroll: true, autoRaf: true, virtualScroll: roda });
    window.lenis = lenis;
  }

  /* ---------------- Cabeçalho do Portfolio: fixo, encolhe ao rolar ---------------- */
  var phero = ehPortfolio ? document.querySelector(".phero") : null;
  function alturaCabecalho() {
    if (!phero) return 0;
    if (!desktopLargura()) return phero.offsetHeight;   // celular: barra fixa de altura única
    return 180;                                         // desktop: altura do cabeçalho já encolhido
  }
  function encolherCabecalho() {
    if (!phero || !desktopLargura()) { if (phero) phero.style.removeProperty("--k"); return; }
    phero.style.setProperty("--k", clamp(window.scrollY / 221, 0, 1).toFixed(4));
  }

  /* ---------------- Telas ---------------- */
  var telas = [];   // { el, tipo, fx: [...], timers: [] }
  function montarTelas() {
    var lista = [];
    if (ehPortfolio) {
      // celular: o cabeçalho é só uma barra fixa, não conta como tela (senão o primeiro gesto não sai do lugar)
      if (desktopLargura()) lista.push({ el: document.querySelector(".phero-espaco") || phero, tipo: "topo" });
      document.querySelectorAll(".work").forEach(function (w) { lista.push({ el: w, tipo: "trabalho" }); });
      var fim = document.querySelector(".pback");
      if (fim) lista.push({ el: fim, tipo: "fim" });
    } else {
      document.querySelectorAll("main > section").forEach(function (sec) {
        if (sec.classList.contains("strip")) return;  // a faixa final faz parte da última tela (contato)
        if (sec.classList.contains("about") && !desktopLargura()) {
          sec.querySelectorAll(".about__tela").forEach(function (t) { lista.push({ el: t, tipo: "sobre" }); });
        } else {
          lista.push({ el: sec, tipo: sec.classList.contains("about") ? "sobre" : sec.classList.contains("hero") ? "topo" : "secao" });
        }
      });
    }
    document.querySelectorAll("[data-snap]").forEach(function (el) { el.removeAttribute("data-snap"); });
    lista.forEach(function (t) {
      t.el.setAttribute("data-snap", "");
      t.fx = [].slice.call(t.el.querySelectorAll(".fx"));
      t.timers = [];
    });
    // efeitos que não ficam dentro de nenhuma tela (ex.: cabeçalho do Portfolio) aparecem logo
    document.querySelectorAll(".fx").forEach(function (el) {
      if (!lista.some(function (t) { return t.fx.indexOf(el) >= 0; }) && !el.classList.contains("is-in"))
        setTimeout(function () { el.classList.add("is-in"); }, reduce ? 0 : 60 + Number(el.getAttribute("data-delay") || 0));
    });
    // ao trocar de layout, desfaz as telas antigas sem perder o estado
    telas.forEach(function (t) { t.timers.forEach(clearTimeout); });
    telas = lista;
  }
  function topoDe(t) {
    var y = t.el.getBoundingClientRect().top + window.scrollY - (t.tipo === "trabalho" || t.tipo === "fim" ? alturaCabecalho() : 0);
    if (t.tipo === "topo" && ehPortfolio) y = 0;
    return y;
  }
  function paradas() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return telas.map(function (t, i) { return i === telas.length - 1 ? max : clamp(Math.round(topoDe(t)), 0, max); });
  }
  function maisProxima(y) {
    var p = paradas(), m = 0;
    for (var i = 1; i < p.length; i++) if (Math.abs(p[i] - y) < Math.abs(p[m] - y)) m = i;
    return m;
  }

  /* ---------------- Animações ligadas às telas ---------------- */
  var atual = -1;
  // Portfolio: as caixas de texto esperam a tela quase parar para entrar (em ms, somado ao data-delay de cada uma);
  // o vídeo continua entrando junto com o movimento
  var ATRASO_TEXTO = toque ? 780 : 620;
  function mostrar(t, extra, soVisiveis) {
    t.timers.forEach(clearTimeout); t.timers = [];
    var blocos = t.tipo === "sobre" && ORDEM_SOBRE === "blocos";
    t.fx.forEach(function (el, n) {
      if (el.classList.contains("is-in")) return;
      var caixa = t.tipo === "trabalho" && !el.classList.contains("work__media");
      if (soVisiveis && caixa && el.getBoundingClientRect().bottom > vh) return;   // ainda fora da janela: anima ao chegar nela
      var espera = caixa ? ATRASO_TEXTO : 0;
      var d = (blocos ? n * 170 : Number(el.getAttribute("data-delay") || 0)) + (extra || 0) + espera;
      t.timers.push(setTimeout(function () { el.classList.add("is-in"); }, reduce ? 0 : d));
    });
  }
  function esconder(t) {
    t.timers.forEach(clearTimeout); t.timers = [];
    t.fx.forEach(function (el) { if (!el.classList.contains("fx-fica")) el.classList.remove("is-in"); });
  }
  function ativar(i, extra) {
    if (i === atual || !telas[i]) return;
    var antes = atual; atual = i;
    if (antes >= 0 && telas[antes]) {
      var t = telas[antes], subindo = i < antes;
      // "Sobre": só se desfaz quando a página volta para cima
      // Portfolio: o primeiro trabalho já aparece com o cabeçalho; voltar ao topo não o esconde
      var primeiroComTopo = ehPortfolio && antes === 1 && telas[i].tipo === "topo";
      if ((t.tipo !== "sobre" || subindo) && !primeiroComTopo) esconder(t);
    }
    // telas do "Sobre": as que ficaram para trás (acima) continuam montadas; as que ficaram abaixo,
    // ao voltar para cima, se desfazem — inclusive se a página pular várias telas de uma vez
    telas.forEach(function (t, k) {
      if (t.tipo !== "sobre" || k === i) return;
      if (k < i) { t.timers.forEach(clearTimeout); t.fx.forEach(function (el) { el.classList.add("is-in"); }); }
      else if (antes < 0 || i < antes) esconder(t);
    });
    pintarLaterais(telas[i]);
    mostrar(telas[i], extra);
    if (ehPortfolio && telas[i].tipo === "topo" && telas[1]) mostrar(telas[1], extra, true);   // amostra do primeiro trabalho desde o início
    marcarPontos(i);
  }

  /* ---------------- Faixas ao lado da câmera (celular deitado) ----------------
     Fora do Safari, o iPhone deitado deixa uma faixa de cada lado da página, pintada com a cor de fundo
     da página. Para ela não aparecer branca, a cor acompanha a borda da imagem/vídeo da tela atual. */
  var corPadrao = "#f9f9f9", amostra = document.createElement("canvas");
  amostra.width = 4; amostra.height = 24;
  function corDaBorda(midia) {
    try {
      var iw = midia.videoWidth || midia.naturalWidth, ih = midia.videoHeight || midia.naturalHeight;
      if (!iw || !ih) return null;
      var r = midia.getBoundingClientRect(), W = r.width || innerWidth, H = r.height || innerHeight;
      var esc = Math.max(W / iw, H / ih), vw = W / esc, vh2 = H / esc;
      var pos = (getComputedStyle(midia).objectPosition || "50% 50%").split(" ");
      var px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || "50%") / 100;
      if (!isFinite(px)) px = 0.5; if (!isFinite(py)) py = 0.5;
      var x0 = (iw - vw) * px, y0 = (ih - vh2) * py, faixa = Math.max(2, vw * 0.03);
      var c = amostra.getContext("2d", { willReadFrequently: true });
      c.drawImage(midia, x0, y0, faixa, vh2, 0, 0, 2, 24);                 // borda esquerda
      c.drawImage(midia, x0 + vw - faixa, y0, faixa, vh2, 2, 0, 2, 24);    // borda direita
      var d = c.getImageData(0, 0, 4, 24).data, t = [0, 0, 0];
      for (var k = 0; k < d.length; k += 4) { t[0] += d[k]; t[1] += d[k + 1]; t[2] += d[k + 2]; }
      var n = d.length / 4;
      return "rgb(" + Math.round(t[0] / n) + "," + Math.round(t[1] / n) + "," + Math.round(t[2] / n) + ")";
    } catch (e) { return null; }
  }
  function pintarLaterais(t) {
    if (!root.classList.contains("ios-app") || !t) return;
    var cor = corPadrao, midia = null;
    if (t.tipo === "topo" && !ehPortfolio) midia = document.querySelector(".hero .fixed-bg video, .hero .fixed-bg img");
    else if (t.el.classList && t.el.classList.contains("project")) midia = t.el.querySelector(".project__bg video, .project__bg img");
    if (midia) {
      var c = corDaBorda(midia);
      if (c) cor = c;
      else {
        cor = t.tipo === "topo" ? "#6c8e93" : "#2b2b2b";
        var tentar = function () { if (telas[atual] === t) pintarLaterais(t); };
        midia.addEventListener(midia.tagName === "VIDEO" ? "loadeddata" : "load", tentar, { once: true });
      }
    }
    root.style.backgroundColor = cor;
    document.body.style.backgroundColor = cor;
  }

  /* ---------------- Paginação (desktop) ---------------- */
  var animando = false, gestoUsado = false, ultimoEvento = 0, ultimaForca = 0, seguranca = null;
  function irPara(i, duracao) {
    var p = paradas();
    i = clamp(i, 0, p.length - 1);
    ativar(i, toque ? 120 : 280);   // a animação começa junto com o movimento
    if (Math.abs(window.scrollY - p[i]) < 2) { animando = false; return; }
    animando = true;
    clearTimeout(seguranca);
    seguranca = setTimeout(function () { animando = false; }, (duracao || 1.1) * 1000 + 500);
    var fim = function () { animando = false; clearTimeout(seguranca); };
    if (lenis) lenis.scrollTo(p[i], { duration: duracao || 1.1, easing: easing, lock: true, force: true, onComplete: fim });
    else if (reduce) { window.scrollTo(0, p[i]); fim(); }
    else deslizar(p[i], (duracao || 1.1) * 1000, fim);
  }
  // celular: a mesma rolagem "amanteigada" do desktop, quadro a quadro
  var deslizando = 0;
  function deslizar(y, ms, fim) {
    var y0 = window.scrollY, t0 = performance.now(), id = ++deslizando;
    (function passo(agora) {
      if (id !== deslizando) return;
      var k = clamp((agora - t0) / ms, 0, 1);
      window.scrollTo(0, y0 + (y - y0) * easing(k));
      if (k < 1) requestAnimationFrame(passo); else fim();
    })(t0);
  }
  // chamada pelo Lenis a cada evento da roda / trackpad
  function roda(data) {
    var e = data.event;
    if (!e || e.type !== "wheel" || e.ctrlKey || !modoTelas() || telas.length < 2) return true;
    if (aberto()) return true;
    if (e.target.closest && e.target.closest(".pop, .ed-barra, [contenteditable='true']")) return true;
    if (Math.abs(data.deltaY) <= Math.abs(data.deltaX)) return true;
    if (e.cancelable) e.preventDefault();
    var agora = Date.now(), forca = Math.abs(data.deltaY);
    // gesto novo: pausa de mais de 160 ms, ou o trackpad volta a acelerar (dedo de novo) no meio do embalo
    var novo = agora - ultimoEvento > 160 || (forca > ultimaForca * 1.5 && forca > 18 && agora - ultimoEvento > 40);
    ultimoEvento = agora; ultimaForca = forca;
    if (novo) gestoUsado = false;
    if (animando || gestoUsado || forca < 2) return false;
    gestoUsado = true;
    irPara(atualReal() + (data.deltaY > 0 ? 1 : -1));
    return false;
  }
  function atualReal() { return atual >= 0 ? atual : maisProxima(window.scrollY); }

  // toque: um deslizar do dedo leva à tela seguinte/anterior (sem o encaixe brusco do navegador)
  var tY = 0, tX = 0, tAtivo = false;
  document.addEventListener("touchstart", function (e) {
    tAtivo = toque && !aberto() && e.touches.length === 1 && !(e.target.closest && e.target.closest(".pop, .ed-barra, [contenteditable='true']"));
    if (tAtivo) { tY = e.touches[0].clientY; tX = e.touches[0].clientX; }
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!tAtivo || e.touches.length > 1) { tAtivo = false; return; }
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener("touchend", function (e) {
    if (!tAtivo) return;
    tAtivo = false;
    var t = e.changedTouches[0], dy = tY - t.clientY, dx = tX - t.clientX;
    if (Math.abs(dy) < 36 || Math.abs(dy) < Math.abs(dx) || animando) return;
    irPara(atualReal() + (dy > 0 ? 1 : -1), 1.05);
  }, { passive: true });

  // teclado: setas, PageUp/PageDown, espaço, Home/End
  document.addEventListener("keydown", function (e) {
    if (!modoTelas() || aberto() || e.altKey || e.ctrlKey || e.metaKey) return;
    var alvo = e.target;
    if (alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(alvo.tagName))) return;
    var k = e.key, d = 0;
    if (k === " " && alvo && /^(BUTTON|A)$/.test(alvo.tagName)) return;   // espaço aciona o próprio botão
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) d = 1;
    else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) d = -1;
    else if (k === "Home") { e.preventDefault(); irPara(0); return; }
    else if (k === "End") { e.preventDefault(); irPara(telas.length - 1); return; }
    if (!d) return;
    e.preventDefault();
    if (!animando) irPara(atualReal() + d);
  });

  // se a página parar entre duas telas (barra de rolagem, redimensionar, etc.), encaixa na mais próxima
  var parado = null;
  function aoParar() {
    clearTimeout(parado);
    parado = setTimeout(function () {
      if (animando || aberto()) return;
      var i = maisProxima(window.scrollY);
      if (paginado()) {
        if (Math.abs(window.scrollY - paradas()[i]) > 2) irPara(i, 0.7); else ativar(i);
      } else ativar(i);
    }, 180);
  }

  /* ---------------- Pontos (Home) e menu (Portfolio) ---------------- */
  var pontos = [].map.call(document.querySelectorAll(".dots a, .pnav a"), function (a) {
    return { a: a, alvo: document.getElementById(a.getAttribute("data-target")) };
  });
  function marcarPontos(i) {
    var t = telas[i] && telas[i].el;
    pontos.forEach(function (p) { p.a.classList.toggle("is-active", !!t && (p.alvo === t || p.alvo.contains(t) || t.contains(p.alvo))); });
  }
  function indiceDe(el) {
    for (var i = 0; i < telas.length; i++) if (telas[i].el === el || el.contains(telas[i].el) || telas[i].el.contains(el)) return i;
    return -1;
  }
  // leva até a tela onde está um elemento (usado pelo "Ver ajuste" da lista de atualizações)
  window.lakeIr = function (el) {
    var i = el.closest(".strip") ? telas.length - 1 : el.closest(".phero") ? 0 : indiceDe(el);
    if (i < 0) { var sec = el.closest("section"); i = sec ? indiceDe(sec) : -1; }
    if (i < 0) return;
    if (paginado()) irPara(i, 1.1);
    else window.scrollTo({ top: paradas()[i], behavior: reduce ? "auto" : "smooth" });
  };
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var alvo = document.querySelector(a.getAttribute("href"));
      if (!alvo) return;
      e.preventDefault();
      var i = indiceDe(alvo);
      if (i >= 0) {
        if (paginado()) irPara(i, 1.3);
        else window.scrollTo({ top: paradas()[i], behavior: reduce ? "auto" : "smooth" });
      }
    });
  });

  /* ---------------- Efeitos de fundo com inércia ---------------- */
  // vídeos do Sobre/Contato: cada um anda numa velocidade e continua deslizando um pouco depois que a tela encaixa
  var par = [].map.call(document.querySelectorAll("[data-par]"), function (el, k) {
    return { el: el, a: Number(el.getAttribute("data-par")), y: null, suave: 0.045 + (k % 3) * 0.012 };
  });
  var hpar = [].map.call(document.querySelectorAll("[data-hpar]"), function (el) {
    return { el: el, dir: Number(el.getAttribute("data-hpar")), sec: el.closest("section"), x: null };
  });
  function progresso(top, h) { return clamp((vh - top) / (vh + h), 0, 1); }
  function quadro() {
    var desk = desktopLargura();
    if (!reduce) {
      // celular: os vídeos do Sobre/Contato também andam (via --my, usado no CSS do celular)
      par.forEach(function (p) {
        var top = p.el.getBoundingClientRect().top - (Number(p.y) || 0);
        var alvo = p.a * (desk ? 1 : 0.6) * (1 - 2 * progresso(top, p.el.offsetHeight));
        if (p.y === null) p.y = alvo;
        p.y += (alvo - p.y) * (desk ? p.suave : p.suave * 1.6);
        if (Math.abs(alvo - p.y) < 0.05) p.y = alvo;
        if (desk) { p.el.style.removeProperty("--my"); p.el.style.transform = "translate3d(0," + p.y.toFixed(2) + "px,0)"; }
        else { p.el.style.transform = ""; p.el.style.setProperty("--my", p.y.toFixed(2) + "px"); }
      });
    }
    if (!reduce && desk) {
      hpar.forEach(function (p) {
        var r = p.sec.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        var shift = p.sec.offsetWidth * 0.044;
        var alvo = p.dir * (-shift + 2 * shift * progresso(r.top, r.height));
        if (p.x === null) p.x = alvo;
        p.x += (alvo - p.x) * 0.08;
        p.el.style.transform = "translate3d(" + p.x.toFixed(2) + "px,0,0)";
      });
    }
    requestAnimationFrame(quadro);
  }
  if (!reduce) requestAnimationFrame(quadro);

  /* Botão do Portfolio: aparece depois que o "Sobre" passou */
  var btnPort = document.querySelector(".btn-portfolio");
  var sobre = document.getElementById("sobre");
  function aoRolar() {
    if (btnPort && sobre) btnPort.classList.toggle("is-hidden", sobre.getBoundingClientRect().bottom > vh / 2);
    encolherCabecalho();
    aoParar();
  }
  var tick = false;
  window.addEventListener("scroll", function () {
    if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; aoRolar(); }); }
  }, { passive: true });

  /* ---------------- Encaixe do conteúdo na altura da tela ---------------- */
  var ajustaveis = [].slice.call(document.querySelectorAll(".hero, .about, .project, .contact, .work"));
  function encaixar() {
    var menuCurto = false;
    ajustaveis.forEach(function (sec) {
      var h = parseFloat(getComputedStyle(sec).getPropertyValue("--h"));
      if (!h || !desktopLargura()) { sec.style.removeProperty("--fit"); return; }
      var fit = Math.min(1, sec.clientHeight / h);
      // Portfolio: o vídeo e as caixas que vazam dele cabem sempre na largura da janela (765 = metade do conjunto)
      if (sec.classList.contains("work")) fit = Math.min(fit, (window.innerWidth / 2 - 8) / 765);
      sec.style.setProperty("--fit", fit.toFixed(4));
      // se o vídeo chegar perto do menu da direita, o menu mostra só as bolinhas
      if (sec.classList.contains("work") && window.innerWidth / 2 + 655 * fit > window.innerWidth - 185) menuCurto = true;
    });
    root.classList.toggle("menu-curto", menuCurto);
  }

  /* Celular: os textos do "Sobre" diminuem um pouco se não couberem numa tela */
  function ajustarSobre() {
    document.querySelectorAll(".about__tela").forEach(function (t) {
      if (desktopLargura()) { t.style.removeProperty("--s"); return; }
      var s = 1;
      t.style.setProperty("--s", "1");
      while (t.scrollHeight > t.clientHeight + 1 && s > 0.5) { s -= 0.04; t.style.setProperty("--s", s.toFixed(2)); }
    });
  }

  /* ---------------- Faixa de hashtags: sem buraco no fim e sem "pulo" ---------------- */
  function montarFaixa(mq) {
    var trilho = mq.querySelector(".marquee__track");
    if (!trilho) return;
    var base = trilho.__base || (trilho.__base = trilho.firstElementChild.cloneNode(true));
    trilho.style.animation = "none";
    trilho.replaceChildren(base.cloneNode(true));
    var w = trilho.firstElementChild.getBoundingClientRect().width;
    if (!w) return;
    // cópias suficientes para cobrir a tela inteira mais uma volta
    var copias = Math.ceil(mq.offsetWidth / w) + 1;
    for (var i = 0; i < copias; i++) trilho.appendChild(base.cloneNode(true));
    trilho.style.setProperty("--mq-dist", (-w).toFixed(2) + "px");
    trilho.style.setProperty("--mq-dur", (w / 70).toFixed(2) + "s");   // ~70 px por segundo, igual em qualquer tela
    void trilho.offsetWidth;
    trilho.style.animation = "";
  }
  function montarFaixas() { document.querySelectorAll(".marquee").forEach(montarFaixa); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(montarFaixas);
  montarFaixas();

  /* ---------------- Vídeos de fundo: sempre tocando, sem botão de play ---------------- */
  var fundos = [].slice.call(document.querySelectorAll(".fixed-bg video, .vid video, .project__bg video"));
  function tocar(v) {
    v.muted = true; v.defaultMuted = true; v.setAttribute("muted", ""); v.playsInline = true;
    v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.disablePictureInPicture = true; v.setAttribute("disablepictureinpicture", ""); v.setAttribute("disableremoteplayback", "");
    if (v.paused) { var r = v.play(); if (r && r.catch) r.catch(function () {}); }
  }
  fundos.forEach(function (v) { v.controls = false; tocar(v); v.addEventListener("pause", function () { if (!document.hidden && visivel(v)) tocar(v); }); });
  function visivel(v) { var r = v.getBoundingClientRect(); return r.bottom > -200 && r.top < vh + 200; }
  // alguns navegadores só deixam tocar depois do primeiro toque / rolagem: tenta de novo nessa hora
  var destravar = function () { fundos.forEach(function (v) { if (v.paused && visivel(v)) tocar(v); }); };
  ["touchstart", "touchend", "click", "scroll"].forEach(function (ev) { window.addEventListener(ev, destravar, { passive: true }); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) destravar(); });

  /* Vídeos da lista de trabalhos: tocam só quando estão na tela */
  var lazy = document.querySelectorAll("video[data-lazyplay]");
  if (lazy.length && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { v.preload = "auto"; tocar(v); }
        else v.pause();
      });
    }, { rootMargin: "200px 0px" });
    lazy.forEach(function (v) { v.muted = true; vio.observe(v); });
  }

  /* ---------------- Artigos em sobreposição ---------------- */
  var openPop = null, lastFocus = null, popLenis = null;
  function closePop() {
    if (!openPop) return;
    var p = openPop; openPop = null;
    p.classList.remove("is-open");
    if (popLenis) { popLenis.destroy(); popLenis = null; }
    p.querySelectorAll("video").forEach(function (v) { v.pause(); });
    setTimeout(function () { p.hidden = true; root.classList.remove("has-pop"); if (lenis) lenis.start(); }, reduce ? 0 : 400);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function showPop(id) {
    var p = document.getElementById("popup-" + id);
    if (!p) return;
    lastFocus = document.activeElement;
    openPop = p;
    p.hidden = false;
    p.querySelector(".pop__scroll").scrollTop = 0;
    root.classList.add("has-pop");
    if (lenis) {
      lenis.stop();
      var box = p.querySelector(".pop__scroll");
      popLenis = new window.Lenis({ wrapper: box, content: box.firstElementChild, eventsTarget: box, lerp: 0.085, autoRaf: true });
    }
    p.querySelectorAll("video[autoplay]").forEach(function (v) { var r = v.play(); if (r && r.catch) r.catch(function () {}); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add("is-open"); }); });
    p.querySelector(".pop__close").focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-popup]").forEach(function (b) {
    b.addEventListener("click", function () { showPop(b.getAttribute("data-popup")); });
    if (b.getAttribute("role") === "button") b.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); showPop(b.getAttribute("data-popup")); }
    });
  });
  document.querySelectorAll(".pop").forEach(function (p) {
    p.querySelector(".pop__close").addEventListener("click", closePop);
    p.querySelector(".pop__scroll").addEventListener("click", function (e) { if (e.target === e.currentTarget) closePop(); });
    p.querySelectorAll("video[autoplay]").forEach(function (v) { v.pause(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  /* Vídeos com som nos artigos: botão de play no centro */
  document.querySelectorAll(".vplay").forEach(function (b) {
    var v = b.previousElementSibling, caixa = b.parentNode;
    if (!v || v.tagName !== "VIDEO") return;
    function play() { v.controls = true; var r = v.play(); if (r && r.catch) r.catch(function () {}); }
    b.addEventListener("click", play);
    v.addEventListener("click", function () { if (!v.controls) play(); });
    v.addEventListener("play", function () { caixa.classList.add("is-tocando"); });
    v.addEventListener("pause", function () { if (!v.seeking) caixa.classList.remove("is-tocando"); });
    v.addEventListener("ended", function () { caixa.classList.remove("is-tocando"); });
  });

  /* ---------------- Nunca deslocar para o lado ----------------
     No iPhone deitado a página ocupa a tela inteira (até a área da câmera). Se, por qualquer motivo,
     ela for empurrada para o lado (arrasto, rotação), volta na hora para a posição certa. */
  function semDeslocamento() { if (window.scrollX !== 0) window.scrollTo(0, window.scrollY); }
  window.addEventListener("scroll", semDeslocamento, { passive: true });
  window.addEventListener("orientationchange", function () { setTimeout(semDeslocamento, 250); setTimeout(semDeslocamento, 700); });
  window.addEventListener("resize", semDeslocamento);

  /* ---------------- Início e redimensionamento ---------------- */
  var larguraAntes = window.innerWidth;
  function medirTela() { root.style.setProperty("--tela", window.innerHeight + "px"); }
  medirTela();
  function iniciar() {
    vh = window.innerHeight;
    medirTela();
    encaixar();
    ajustarSobre();
    montarTelas();
    encolherCabecalho();
    atual = -1;
    ativar(maisProxima(window.scrollY), 150);
    aoRolar();
  }
  iniciar();
  window.addEventListener("resize", function () {
    // celular: a barra do navegador some/aparece ao rolar e muda só a altura — não refaz nada
    if (toque && window.innerWidth === larguraAntes && Math.abs(window.innerHeight - vh) < 120) return;
    vh = window.innerHeight;
    medirTela();
    encaixar();
    ajustarSobre();
    var cruzou = (larguraAntes >= 980) !== (window.innerWidth >= 980);
    larguraAntes = window.innerWidth;
    if (cruzou) { iniciar(); montarFaixas(); return; }
    montarFaixas();
    if (paginado() && atual >= 0 && !animando) {
      var p = paradas();
      if (lenis) lenis.scrollTo(p[atual], { immediate: true, force: true }); else window.scrollTo(0, p[atual]);
    }
  });
  window.addEventListener("load", function () { encaixar(); ajustarSobre(); montarFaixas(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarSobre);
})();
