// Monta as páginas a partir do conteúdo. O HTML do desktop é o mesmo da versão estática.
import home from "./templates/home.html";
import portfolio from "./templates/portfolio.html";
import homeV2 from "./templates/home-v2.html";
import portfolioV2 from "./templates/portfolio-v2.html";
import homeV3 from "./templates/home-v3.html";
import portfolioV3 from "./templates/portfolio-v3.html";
import homeV4 from "./templates/home-v4.html";
import portfolioV4 from "./templates/portfolio-v4.html";
import { htmlAtualizacoes } from "./atualizacoes.js";

export const VERSAO_ASSETS = "52";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const VIDEO = /\.(mp4|webm|mov|m4v)(\?|$)/i;
const ehVideo = (u) => VIDEO.test(String(u || ""));
const SVG_DOT = '<svg viewBox="0 0 48 48"><circle class="o" cx="24" cy="24" r="22"/><circle class="m" cx="24" cy="24" r="10"/><circle class="i" cx="24" cy="24" r="10"/></svg>';

const SVG_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.8v10.4c0 .6.7 1 1.2.6l7.6-5.2a.75.75 0 0 0 0-1.2L10.2 6.2c-.5-.4-1.2 0-1.2.6Z"/></svg>';

function media(u, { capa, auto, cls = "", alt = "" } = {}) {
  if (!u) return "";
  if (ehVideo(u)) {
    const a = auto ? "autoplay muted loop playsinline" : 'playsinline preload="none" data-play';
    const v = `<video class="${cls}" ${a}${capa ? ` poster="${esc(capa)}"` : ""}><source src="${esc(u)}"></video>`;
    // vídeo com som: botão de play grande no centro (os controles aparecem depois que começa a tocar)
    return auto ? v : v + `<button type="button" class="vplay" aria-label="Assistir ao vídeo">${SVG_PLAY}</button>`;
  }
  return `<img class="${cls}" src="${esc(u)}" alt="${esc(alt)}" loading="lazy">`;
}

// caminho editável (para o lápis do site)
const ed = (path, rich) => (path ? ` data-edit="${path}"${rich ? " data-rich" : ""}` : "");
const br = (s) => esc(s).replace(/\n/g, "<br>");

// blocos de um artigo (projetos da Home e trabalhos do Portfolio usam os mesmos)
function blocosHtml(lista, base, fixos, alt) {
  return (lista || []).map((b, j) => {
    const bp = `${base}.blocos.${j}`;
    const txt = `<div class="b-dupla__t"${ed(bp + ".texto", true)}>${b.texto || ""}</div>`;
    switch (b.tipo) {
      case "texto": return `      <div class="b b-texto"${ed(bp + ".texto", true)}>${b.texto || ""}</div>`;
      case "midia": return `      <div class="b b-midia">${media(b.midia, { capa: b.capa, auto: b.automatico, alt })}</div>`;
      case "texto-midia": return `      <div class="b b-dupla f-${esc(b.formato || "foto")} lado-${esc(b.lado || "esquerda")}">
        <div class="b-dupla__m">${media(b.midia, { capa: b.capa, auto: b.automatico, alt })}</div>
        ${txt}
      </div>`;
      case "midia-citacao": return `      <div class="b b-cita lado-${esc(b.lado || "esquerda")}">
        <div class="b-cita__m">${media(b.midia, { capa: b.capa, auto: b.automatico, alt })}</div>
        <div class="b-cita__t"${ed(bp + ".texto", true)}>${b.texto || ""}</div>
      </div>`;
      case "texto-duas-midias": return `      <div class="b b-pilha lado-${esc(b.lado || "esquerda")}">
        <div class="b-pilha__t"${ed(bp + ".texto", true)}>${b.texto || ""}</div>
        <div class="b-pilha__m"><div>${media(b.midia1, { capa: b.capa1, auto: b.automatico })}</div><div>${media(b.midia2, { capa: b.capa2, auto: b.automatico })}</div></div>
      </div>`;
      case "duas-horizontais": return `      <div class="b b-duash">
        <div>${media(b.midia1, { capa: b.capa1, auto: b.automatico })}</div>
        <div>${media(b.midia2, { capa: b.capa2, auto: b.automatico })}</div>
      </div>`;
      case "duas-verticais": return `      <div class="b b-duas">
        <div>${media(b.midia1, { capa: b.capa1, auto: b.automatico })}</div>
        <div>${media(b.midia2, { capa: b.capa2, auto: b.automatico })}</div>
      </div>`;
      case "logos": return `      <div class="b b-logos">${(b.imagens || []).map((u) => media(u)).join("")}</div>`;
      case "premios": return `      <div class="b b-premios">${(b.premios || []).map((pr, k) =>
        `\n        <div class="award"><img src="${esc(fixos.louro_esq)}" alt="" loading="lazy"><img src="${esc(fixos.louro_dir)}" alt="" loading="lazy"><strong${ed(`${bp}.premios.${k}.premio`)}>${br(pr.premio)}</strong><span${ed(`${bp}.premios.${k}.festival`)}>${br(pr.festival)}</span></div>`).join("")}
      </div>`;
      default: return "";
    }
  }).join("\n");
}

function caixaArtigo(id, cabecalho, blocos) {
  return `  <div class="pop" id="popup-${esc(id)}" role="dialog" aria-modal="true" aria-labelledby="t-${esc(id)}" hidden>
    <div class="pop__bg"></div>
    <button type="button" class="pop__close" aria-label="Voltar ao site"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M21 3L3 21"/></svg></button>
    <div class="pop__scroll" data-lenis-prevent><article class="pop__body">
${cabecalho}
${blocos}
    </article></div>
  </div>`;
}

function artigo(p, i, fixos) {
  const a = p.artigo || {};
  const base = `projetos.${i}.artigo`;
  const cab = `      ${p.categoria ? `<span class="pop__tag"${ed(`projetos.${i}.categoria`)}>${esc(p.categoria)}</span>` : ""}
      <h2 class="pop__title" id="t-${esc(p.id)}"${ed(base + ".titulo")}>${esc(a.titulo || p.titulo)}</h2>
      ${a.subtitulo ? `<p class="pop__sub"${ed(base + ".subtitulo")}>${esc(a.subtitulo)}</p>` : ""}`;
  return caixaArtigo(p.id, cab, blocosHtml(a.blocos, base, fixos, a.titulo));
}

// artigo de um trabalho do Portfolio: hashtags no alto, cliente pequeno e o projeto como título (como no Wix)
function artigoTrabalho(t, i, fixos) {
  const base = `trabalhos.${i}`;
  const tags = (t.hashtags || []).map((h, k) => `<span class="pop__tag"${ed(`${base}.hashtags.${k}`)}>${esc(h)}</span>`).join(" ");
  const cab = `      ${tags ? `<div class="pop__tags">${tags}</div>` : ""}
      ${t.projeto ? `<p class="pop__cliente"${ed(base + ".cliente")}>${esc(t.cliente)}</p>` : ""}
      <h2 class="pop__title pop__title--trab" id="t-${esc(t.id)}"${ed(base + (t.projeto ? ".projeto" : ".cliente"))}>${esc(t.projeto || t.cliente)}</h2>`;
  return caixaArtigo(t.id, cab, blocosHtml(t.artigo?.blocos, `${base}.artigo`, fixos, t.cliente));
}

// v4: dados gerais do site (hashtags, logo, títulos, imagem de compartilhamento)
function doSite(c, origem) {
  const s = c.site || {}, abs = (u) => (u && u.startsWith("/") ? origem + u : u);
  const espaco = "&nbsp;".repeat(7);
  const faixa = `<span>${(s.hashtags || []).map((t) => esc(t) + espaco).join("")}</span>`;
  return { ...s, logo: s.logo || c.fixos?.m4, logo_portfolio: s.logo || c.fixos?.m20, faixa: faixa + faixa,
    imagem: abs(s.imagem || c.fundos?.topo?.capa || c.fixos?.m1), origem, tel: String(c.textos?.contato_telefone || "").replace(/[^\d+]/g, "") };
}

function preencher(tpl, c, extra) {
  const s = extra.site || {};
  return tpl
    .replace("{{faixa}}", () => s.faixa ?? "")
    .replace(/\{\{s:(\w+)\}\}/g, (_, k) => esc(s[k] ?? ""))
    .replace(/\{\{m:(\w+)\}\}/g, (_, k) => esc(c.fixos?.[k] ?? ""))
    .replace(/\{\{f:(\w+)\.(video|capa)\}\}/g, (_, k, q) => esc(c.fundos?.[k]?.[q] ?? ""))
    .replace(/\{\{t:(\w+)\}\}/g, (_, k) => esc(c.textos?.[k] ?? ""))
    .replace(/\{\{r:(\w+)\}\}/g, (_, k) => c.textos?.[k] ?? "")
    .replace(/\{\{v\}\}/g, VERSAO_ASSETS)
    .replace(/<!--@(\w+)-->/g, (_, k) => extra[k] ?? "");
}

// posição original de cada item (para o lápis apontar o item certo mesmo com itens escondidos)
const visiveis = (lista) => (lista || []).map((x, i) => [x, i]).filter(([x]) => x.publicado !== false);

// v2: enquadramento da imagem (ponto de foco) e escurecimento, definidos na gestão
const num = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
function fundoV2(p) {
  const e = num(p.escurecer, 0, 70, 0);
  const foco = p.foco ? `--fx:${num(p.foco.x, 0, 100, 50)}%;--fy:${num(p.foco.y, 0, 100, 50)}%;` : "";
  return foco || e ? ` style="${foco}--esc:${(e / 100).toFixed(2)}"` : "";
}

export function renderHome(c, { head = "", editor = "", v2 = false, origem = "" } = {}) {
  // v4: corrige a grafia "portifolio" que veio do Wix (o texto salvo na gestão é o mesmo das versões antigas)
  if (v2 === 4 && c.textos?.sobre_link) c = { ...c, textos: { ...c.textos, sobre_link: c.textos.sobre_link.replace(/portifolio/gi, "portfolio") } };
  const ps = visiveis(c.projetos);
  const PROJETOS = ps.map(([p, i], n) => `    <section class="sec project${p.id === "prenuncio" ? " project--short" : ""}" id="${esc(p.id)}">
      <div class="project__bg" data-hpar="${n % 2 ? "-1" : "1"}"${v2 ? fundoV2(p) : ""}>${media(p.fundo, { alt: p.titulo })}</div>
      <div class="grid"><div class="project__col"${v2 ? "" : " data-fadeout"}>
        ${p.categoria ? `<span class="project__tag fx fx-clip"${ed(`projetos.${i}.categoria`)}>${esc(p.categoria)}</span>` : ""}
        <h2 class="project__title fx fx-blur25"${ed(`projetos.${i}.titulo`)}>${esc(p.titulo)}</h2>
        <p class="project__desc fx fx-fade" data-delay="${v2 >= 3 ? 520 : 200}"${ed(`projetos.${i}.resumo`)}>${esc(p.resumo)}</p>
        ${(p.artigo?.blocos || []).length ? `<button type="button" class="link-arrow link-arrow--light project__more${v2 ? ' fx fx-fade" data-delay="450' : ""}" data-popup="${esc(p.id)}" aria-haspopup="dialog"><span>leia mais</span><svg viewBox="0 0 200 200" aria-hidden="true"><use href="#icon-play"/></svg></button>` : ""}
      </div></div>
    </section>`).join("\n");
  const DOTS = ps.map(([p]) => `    <a href="#${esc(p.id)}" data-target="${esc(p.id)}" aria-label="${esc(p.titulo)}">${SVG_DOT}</a>\n`).join("");
  const ARTIGOS = ps.filter(([p]) => (p.artigo?.blocos || []).length).map(([p, i]) => artigo(p, i, c.fixos || {})).join("\n");
  return preencher(v2 === 4 ? homeV4 : v2 === 3 ? homeV3 : v2 ? homeV2 : home, c, { site: v2 === 4 ? doSite(c, origem) : null, PROJETOS, DOTS, ARTIGOS, HEAD: head, EDITOR: editor, ATUALIZACOES: v2 === 4 ? htmlAtualizacoes(VERSAO_ASSETS) : "" });
}

const temArtigo = (t) => (t.artigo?.blocos || []).length > 0;

export function renderPortfolio(c, { head = "", editor = "", v2 = false, origem = "" } = {}) {
  const ts = visiveis(c.trabalhos);
  const TRABALHOS = ts.map(([t, i]) => {
    const v = ehVideo(t.video)
      ? `<video data-lazyplay muted loop playsinline preload="none"${t.capa ? ` poster="${esc(t.capa)}"` : ""}><source src="${esc(t.video)}"></video>`
      : media(t.video, { alt: t.cliente });
    const tags = (t.hashtags || []).slice(0, 3).map((h, k) =>
      `<span class="work__tag fx ${v2 >= 3 ? "fx-rtl" : "fx-fade"}" data-delay="${v2 >= 3 ? 260 + k * 110 : 300 + k * 150}"><span${ed(`trabalhos.${i}.hashtags.${k}`)}>${esc(h)}</span></span>`).join("");
    return `    <section class="sec work${t.fonte === "arredondada" ? " work--round" : ""}" id="${esc(t.id)}">
      <div class="grid">
        <div class="work__media fx fx-fade"${temArtigo(t) ? ` data-popup="${esc(t.id)}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Ver o case ${esc(t.cliente)}"` : ""}>${v}</div>
        <h2 class="work__title fx ${v2 >= 3 ? "fx-ltr" : "fx-clip"}"><span${ed(`trabalhos.${i}.cliente`)}>${esc(t.cliente)}</span></h2>
        ${t.projeto ? `<p class="work__sub fx ${v2 >= 3 ? "fx-ltr" : "fx-clip"}" data-delay="${v2 >= 3 ? 130 : 150}"><span${ed(`trabalhos.${i}.projeto`)}>${esc(t.projeto)}</span></p>` : ""}
        <div class="work__tags">${tags}</div>
      </div>
    </section>`;
  }).join("\n");
  const ARTIGOS = ts.filter(([t]) => temArtigo(t)).map(([t, i]) => artigoTrabalho(t, i, c.fixos || {})).join("\n");
  const MENU = ts.map(([t]) => `    <a href="#${esc(t.id)}" data-target="${esc(t.id)}"><span>${esc(t.menu || t.cliente)}</span><i></i></a>\n`).join("");
  return preencher(v2 === 4 ? portfolioV4 : v2 === 3 ? portfolioV3 : v2 ? portfolioV2 : portfolio, c, { site: v2 === 4 ? doSite(c, origem) : null, TRABALHOS, MENU, ARTIGOS, HEAD: head, EDITOR: editor, ATUALIZACOES: v2 === 4 ? htmlAtualizacoes(VERSAO_ASSETS) : "" });
}
