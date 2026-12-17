// Independência do Wix: copia para o armazenamento do site todo arquivo que o conteúdo ainda busca no Wix.
// Roda sozinho no servidor (cron). Primeiro copia tudo; só quando não falta nada troca os endereços, numa única publicação,
// para não encher o Histórico. O original de cada cópia fica em midia.origem, o que permite corrigir versões antigas ao restaurar.
const WIX = /^https:\/\/(static|video)\.wixstatic\.com\//;
const TENTATIVAS = 5, LOTE = 3, TRAVA = 4 * 60 * 1000;

export function urlsDoWix(c) {
  const s = new Set();
  JSON.stringify(c, (k, v) => { if (typeof v === "string" && WIX.test(v)) s.add(v); return v; });
  return [...s];
}
export const trocarUrls = (c, mapa) => JSON.parse(JSON.stringify(c), (k, v) => (typeof v === "string" && mapa[v] ? mapa[v] : v));

export async function mapaDoWix(env) {
  const r = await env.DB.prepare("SELECT chave, origem FROM midia WHERE origem <> ''").all();
  return Object.fromEntries(r.results.map((m) => [m.origem, `/media/${m.chave}`]));
}
const lerConfig = async (env, k) => (await env.DB.prepare("SELECT valor FROM config WHERE chave = ?").bind(k).first())?.valor;
const guardarConfig = (env, k, v) => env.DB.prepare("INSERT OR REPLACE INTO config (chave, valor) VALUES (?, ?)").bind(k, v).run();

export async function situacao(env, c) {
  const urls = urlsDoWix(c);
  if (!urls.length) return { noWix: 0 };
  const mapa = await mapaDoWix(env), falhas = JSON.parse((await lerConfig(env, "wix_falhas")) || "{}");
  return { noWix: urls.length, jaCopiados: urls.filter((u) => mapa[u]).length,
    falhas: urls.filter((u) => !mapa[u] && falhas[u]).map((u) => `${u.split("/").slice(4, 5)}: ${falhas[u].erro} (${falhas[u].n}x)`) };
}

// deps: { lerConteudo, gravar, guardarMidia, chaveDe }
export async function copiarDoWix(env, deps) {
  const agora = Date.now();
  if (agora - Number((await lerConfig(env, "wix_trava")) || 0) < TRAVA) return;   // outra rodada ainda está copiando
  let c = await deps.lerConteudo(env);
  if (!urlsDoWix(c).length) return;
  await guardarConfig(env, "wix_trava", String(agora));
  try {
    const mapa = await mapaDoWix(env), falhas = JSON.parse((await lerConfig(env, "wix_falhas")) || "{}");
    const faltam = urlsDoWix(c).filter((u) => !mapa[u] && (falhas[u]?.n || 0) < TENTATIVAS);
    for (const origem of faltam.slice(0, LOTE)) {
      try {
        const r = await fetch(origem, { headers: { Accept: "image/jpeg,image/png,image/gif,video/mp4,*/*;q=0.5" } });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const tipo = (r.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
        if (!/^(image|video)\//.test(tipo)) throw new Error(`tipo inesperado: ${tipo}`);
        const esperado = r.headers.get("Content-Encoding") ? 0 : Number(r.headers.get("Content-Length") || 0);
        await deps.guardarMidia(env, await deps.chaveDe(origem, tipo), r.body, { nome: nomeDe(origem), tipo, autor: "sistema", origem, esperado });
        delete falhas[origem];
      } catch (e) { falhas[origem] = { n: (falhas[origem]?.n || 0) + 1, erro: String(e.message).slice(0, 120) }; }
    }
    await guardarConfig(env, "wix_falhas", JSON.stringify(falhas));
    // lê de novo: alguém pode ter publicado enquanto os arquivos eram copiados
    c = await deps.lerConteudo(env);
    const pronto = await mapaDoWix(env), urls = urlsDoWix(c);
    if (urls.length && urls.every((u) => pronto[u])) {
      const { _versao, ...limpo } = trocarUrls(c, pronto);
      await deps.gravar(env, limpo, "Sistema", `Site independente do Wix (${urls.length} arquivos copiados)`);
    }
  } finally { await guardarConfig(env, "wix_trava", "0"); }
}
const nomeDe = (u) => { const p = u.split("/"); let n = /^f(ile)?\.(mp4|jpg)$/.test(p.at(-1)) ? p[4] + "-" + p.at(-1) : p.at(-1); try { n = decodeURIComponent(n); } catch {} return n.slice(0, 120); };
