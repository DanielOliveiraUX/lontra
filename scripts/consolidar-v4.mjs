// Consolida a v4 como o site principal e apaga as versões anteriores (v1, v2, v3 e o site estático do GitHub Pages).
// Só rodar DEPOIS da aprovação do cliente:   node scripts/consolidar-v4.mjs
// Não mexe no conteúdo publicado nem nas fotos e vídeos. Não publica: confira e depois faça commit e push.
// Antes de publicar, guarde um ponto de retorno:   git push origin HEAD:refs/heads/backup-antes-da-consolidacao
import { readFileSync as ler, writeFileSync as gravar, rmSync, renameSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

process.chdir(new URL("..", import.meta.url).pathname);
if (execSync("git status --porcelain", { encoding: "utf8" }).trim()) throw new Error("Há alterações sem commit. Salve antes de consolidar.");
if (!existsSync("src/templates/home-v4.html")) throw new Error("A v4 já foi consolidada.");

const apagar = (...l) => l.forEach((p) => rmSync(p, { recursive: true, force: true }));
// troca um trecho e para tudo se ele não existir (nada fica pela metade sem aviso)
function editar(arq, trocas) {
  let s = ler(arq, "utf8");
  for (const [de, para] of trocas) {
    const achou = de instanceof RegExp ? s.search(de) >= 0 : s.includes(de);
    if (!achou) throw new Error(`${arq}: trecho não encontrado: ${de}`);
    s = de instanceof RegExp ? s.replace(de, para) : s.replaceAll(de, () => para);
  }
  gravar(arq, s);
}

// 1. versões antigas
apagar("src/templates/home.html", "src/templates/home-v2.html", "src/templates/home-v3.html",
  "src/templates/portfolio.html", "src/templates/portfolio-v2.html", "src/templates/portfolio-v3.html",
  "public/assets/v2", "public/assets/v3", "public/assets/css/style.css", "public/assets/css/mobile.css",
  "public/assets/js/main.js", "public/assets/js/mobile.js",
  "_config.yml", "_includes", "_projetos", "_trabalhos", "_layouts", ".pages.yml", "assets", "index.html", "portfolio");

// 2. botão "atualizações" (era só para a aprovação)
apagar("src/atualizacoes.js", "public/assets/v4/atualizacoes.css", "public/assets/v4/atualizacoes.js");

// 3. a v4 vira a página principal
renameSync("public/assets/v4", "public/assets/site");
for (const q of ["home", "portfolio"]) {
  renameSync(`src/templates/${q}-v4.html`, `src/templates/${q}.html`);
  editar(`src/templates/${q}.html`, [["<!--@ATUALIZACOES-->\n", ""], ["/assets/v4/", "/assets/site/"], ["/v4/", "/"], [" || /[?&]previa=1/.test(location.search)", ""]]);
}
editar("src/render.js", [
  [/import homeV2 [^\n]*\n/, ""], [/import portfolioV2 [^\n]*\n/, ""], [/import homeV3 [^\n]*\n/, ""], [/import portfolioV3 [^\n]*\n/, ""],
  [/import homeV4 [^\n]*\n/, ""], [/import portfolioV4 [^\n]*\n/, ""], [/import \{ htmlAtualizacoes \}[^\n]*\n/, ""],
  ["v2 === 4 ? homeV4 : v2 === 3 ? homeV3 : v2 ? homeV2 : home", "home"],
  ["v2 === 4 ? portfolioV4 : v2 === 3 ? portfolioV3 : v2 ? portfolioV2 : portfolio", "portfolio"],
  [', ATUALIZACOES: v2 === 4 ? htmlAtualizacoes(VERSAO_ASSETS) : ""', ""],
  ["v2 = false", "v2 = 4"],
  [/VERSAO_ASSETS = "(\d+)"/, (_, n) => `VERSAO_ASSETS = "${Number(n) + 1}"`],
]);
editar("src/worker.js", [
  [/ \|\| p\.startsWith\("\/v2"\) \|\| p\.startsWith\("\/v3"\) \|\| p\.startsWith\("\/v4"\)/, ""],
  [/      \/\/ v2: vers[\s\S]*?(?=      if \(p === "\/gestao")/, `      // endereços das versões de teste levam ao site
      if (/^\\/v[234](\\/|$)/.test(p)) return Response.redirect(url.origin + (/portfolio/.test(p) ? "/portfolio/" : "/"), 301);
`],
  ["async function pagina(req, env, qual, v2 = false)", "async function pagina(req, env, qual, v2 = 4)"],
  ['/href="(\\/v4\\/(?:portfolio\\/)?)"/g', '/href="(\\/(?:portfolio\\/)?)"/g'],
  [/, \.\.\.\(v2 \? \{ "X-Robots-Tag": "noindex" \} : \{\}\) \} \}\);[^\n]*/, " } });"],
]);
editar("public/gestao/gestao.js", [[/const SITE = "\/v4\/";[^\n]*/, 'const SITE = "/";   // página que o painel abre e edita']]);
editar("public/gestao/index.html", [[/\?v=(\d+)/g, (_, n) => `?v=${Number(n) + 1}`]]);
editar("README.md", [["public/assets/css/style.css", "public/assets/site/base.css"]]);
apagar("scripts/consolidar-v4.mjs");
console.log("Pronto. Teste com `npm run dev`, faça o commit e publique.");
