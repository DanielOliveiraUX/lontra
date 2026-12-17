// Lista do botão "atualizações" da v4: cada ajuste aponta para o trecho do Notion de onde ele saiu.
// Depois da aprovação, basta tirar <!--@ATUALIZACOES--> dos templates home-v4.html e portfolio-v4.html.
const NOTION = "https://app.notion.com/p/Considera-es-Site-Lake-42e9e4b1c76b8034b114e1cc7d68c2da#";

// [título, descrição, id do trecho no Notion, mostrar a onda?]
export const ATUALIZACOES = [
  ["Home · Computador", [
    ["Título da aba", "A aba do navegador agora mostra \"Lake | Home\".", "42e9e4b1c76b80bbb4eae1b05e50110f"],
    ["Lontra como favicon", "O emoji da lontra aparece no ícone da aba.", "42e9e4b1c76b80fc9fb7dac82d3d8203"],
    ["Telas inteiras", "Cada seção ocupa toda a janela, sem a próxima vazar embaixo. Textos e logo também se ajustam a janelas mais estreitas, sem corte.", "42e9e4b1c76b80b6a810d8368feb0e07"],
    ["Sem parar entre duas telas", "Se a rolagem for interrompida no meio, a página volta sozinha para a tela mais próxima.", "42e9e4b1c76b80cd80f1d54c26ff5a7d"],
    ["Rolagem destravada", "Depois de encaixar numa tela, a rolagem continua respondendo sem precisar mexer o mouse.", "42e9e4b1c76b80248a7bcc347bfa95fb"],
    ["Setas do teclado", "As setas passam de tela em tela, igual à rolagem. Page Up, Page Down e espaço também.", "42e9e4b1c76b803a9300e43291f4061e"],
    ["Animações ligadas à rolagem", "Os textos aparecem ao chegar na tela e saem com a animação ao contrário, descendo ou subindo a página.", "42e9e4b1c76b80fea544fabb3521b451"],
  ]],
  ["Home · Tela inicial", [
    ["Faixa de hashtags contínua", "A faixa roda sem espaço vazio e sem salto no fim da lista.", "42e9e4b1c76b80169e9ac40647818f79"],
    ["Logo e tagline animados", "O logo da Lake e \"a human sound craft shop\" entram com animação ao abrir o site.", "42e9e4b1c76b80b6830cdf3eb12c6b89"],
    ["Desenho do separador de onda", "Este é o desenho usado entre o vídeo de água e o fundo branco:", "42e9e4b1c76b80e4aca8c133b3592550", true],
  ]],
  ["Home · About", [
    ["Botão \"veja o portfolio\"", "A bolinha começa apontando para baixo e gira até virar um play. O texto não fica mais sublinhado.", "42e9e4b1c76b8092adbefee37fb36df7"],
    ["Assinatura menor", "A assinatura voltou à proporção do Wix, com o logo da Lake no lugar do nome escrito.", "42e9e4b1c76b8011b423de09fb601a48"],
    ["Espaçamento dos textos", "Margens e distâncias entre os blocos foram refeitas com as medidas do Wix.", "42e9e4b1c76b80ac9fbcdf6bbbd81c60"],
    ["Vídeos de fundo com inércia", "Cada vídeo se move numa velocidade, mais devagar, e desliza um pouco depois que a tela encaixa.", "42e9e4b1c76b806d95e6e946f1005e71"],
    ["Cadência dos textos", "Os blocos entram um depois do outro, com transição mais suave.", "42e9e4b1c76b800a919ee261ad6ca4f1"],
    ["Textos continuam montados", "Seguindo para as matérias, os textos permanecem na tela. Só se desfazem ao voltar para o início.", "42e9e4b1c76b80e3aad1d95355265600"],
    ["Edição do texto pelo painel", "Os textos do About são editados em /gestao, na aba \"Textos do site\".", "42e9e4b1c76b80b486d6c19a1a6938c3"],
    ["Seleção bloqueada", "Textos e vídeos de fundo não podem mais ser selecionados.", "42e9e4b1c76b80c0a49cc5d53174405e"],
  ]],
  ["Home · Matérias", [
    ["\"Leia mais\" sem sublinhado", "Ao passar o mouse, só a bolinha gira. O sublinhado saiu.", "42e9e4b1c76b807a886ece2fe41b16a3"],
    ["Enquadramento e distância do topo", "O texto subiu para ficar mais perto do topo, como no Wix. O enquadramento de cada imagem é ajustado em /gestao, ao editar a matéria.", "42e9e4b1c76b80e0a067da18be5b81ee"],
    ["Texto legível sobre a imagem", "Um escurecimento suave atrás do texto dá contraste nas imagens claras. Em /gestao dá para escurecer mais, imagem por imagem.", "42e9e4b1c76b8090bbd0de93a3ad87c9"],
  ]],
  ["Home · Contato", [
    ["Seleção bloqueada", "Textos e vídeos de fundo do contato não podem mais ser selecionados.", "42e9e4b1c76b80a3898ad1221fb10dcf"],
    ["Rodapé de água", "A rolagem termina com o rodapé de água na parte de baixo e o botão do portfolio por cima dele.", "42e9e4b1c76b80888a6ad8ee4c58401d"],
    ["Edição do texto e links", "O texto é editado em /gestao, em \"Textos do site\". Para criar um link, selecione a palavra e clique no botão de link.", "42e9e4b1c76b8065812ed2b6183d921d"],
    ["Linha fina removida", "A linha que aparecia entre o contato e o rodapé foi corrigida.", "42e9e4b1c76b8038962fd93bdc347583"],
  ]],
  ["Portfolio · Computador", [
    ["Título da aba", "A aba do navegador agora mostra \"Lake | Portfolio\", sem acento.", "42e9e4b1c76b80b6b475ec445ce58d47"],
    ["Lontra como favicon", "O emoji da lontra também aparece na aba do Portfolio.", "42e9e4b1c76b804383fef5db538308cd"],
    ["Faixa de hashtags contínua", "A mesma correção da Home: sem espaço vazio e sem salto.", "42e9e4b1c76b80b29085e729e56d44cd"],
    ["Onda no cabeçalho", "O separador em onda foi colocado entre o cabeçalho e o fundo branco.", "42e9e4b1c76b8065b400ebd1d69b4547"],
    ["Caixas de texto alinhadas", "As caixas agora cruzam a borda do vídeo. O \"LG\" não fica mais solto do lado de fora.", "42e9e4b1c76b80bf8febc9982597e986"],
    ["Cabeçalho fixo", "O cabeçalho com o logo fica no topo enquanto os trabalhos rolam no fundo branco.", "42e9e4b1c76b8060ae90eee02036d851"],
  ]],
  ["Home · Celular em pé", [
    ["Rolagem por seção", "Cada movimento do dedo leva à seção seguinte, com deslize suave.", "42e9e4b1c76b801f9d80f11dae076363"],
    ["Vídeos sem botão de play", "Os vídeos de fundo foram configurados para tocar sozinhos e sem o botão de play nas versões novas do Chrome.", "42e9e4b1c76b8005830ed192927db740"],
    ["Hashtags sem flicker", "A faixa foi refeita para não piscar nem dar a batida na hora do loop.", "42e9e4b1c76b801dbdf8cbb50ead1025"],
    ["Logo e tagline separados", "O logo diminuiu, ganhou distância da tagline, e a tagline ficou numa linha só.", "42e9e4b1c76b80108b41f421ee8e0d07"],
    ["About em duas telas", "O conteúdo do About foi dividido em duas telas.", "42e9e4b1c76b80bd8eb3e291658bde58"],
    ["Textos se desfazem ao voltar", "Subindo da segunda tela do About para a primeira, e dela para o início, os textos se desfazem.", "42e9e4b1c76b80f5af00ca82b6f50556"],
    ["Imagens na tela inteira", "As imagens das matérias preenchem toda a tela do celular.", "42e9e4b1c76b8084b9d7e4b03d196073"],
  ]],
  ["Portfolio · Celular em pé", [
    ["Layout refeito", "A página ganhou um layout próprio para o celular, com um trabalho por tela.", "42e9e4b1c76b8090a13ac21a77a07a59"],
    ["Vídeo vertical", "O vídeo ficou mais vertical, com as caixas de texto nas laterais do quadro, como no computador.", "42e9e4b1c76b80cda3b2de3649a3784c"],
  ]],
  ["Home e Portfolio · Celular deitado", [
    ["Layout para o celular deitado", "As duas páginas ganharam um layout próprio para essa posição, sem rolagem para os lados.", "42e9e4b1c76b80aea165e5065a355332"],
  ]],
];

// "Ver ajuste": onde cada item aparece no site.
//   pag: página (home se não disser) · alvo: o que fica contornado · ir: tela a abrir, se for outra que não a do alvo
//   modo: "pe" ou "deitado" = ajuste do celular (no computador abre numa prévia) · anima: repete a animação de entrada
//   aba: ajuste na aba do navegador · painel: mostra o link para /gestao · dica: como conferir
const ONDE = {
  "42e9e4b1c76b80bbb4eae1b05e50110f": {"aba": "Lake | Home", "dica": "Olhe o nome na aba do navegador, no topo da janela."},
  "42e9e4b1c76b80fc9fb7dac82d3d8203": {"aba": "Lake | Home", "dica": "Olhe o ícone na aba do navegador, no topo da janela."},
  "42e9e4b1c76b80b6a810d8368feb0e07": {"alvo": ".about + .project", "dica": "A seção vai de ponta a ponta. Mude o tamanho da janela para testar."},
  "42e9e4b1c76b80cd80f1d54c26ff5a7d": {"alvo": ".about + .project + .project", "dica": "Arraste a barra de rolagem e solte entre duas seções: a página se ajusta sozinha."},
  "42e9e4b1c76b80248a7bcc347bfa95fb": {"alvo": ".about + .project + .project", "dica": "Role várias vezes seguidas sem mexer o mouse."},
  "42e9e4b1c76b803a9300e43291f4061e": {"alvo": "#sobre", "dica": "Aperte as setas para baixo e para cima no teclado."},
  "42e9e4b1c76b80fea544fabb3521b451": {"alvo": ".about + .project .project__tag, .about + .project .project__title, .about + .project .project__desc", "anima": 1, "dica": "Role para a próxima seção e volte para ver a animação nos dois sentidos."},
  "42e9e4b1c76b80169e9ac40647818f79": {"alvo": "#topo .marquee", "dica": "Acompanhe a faixa até as palavras se repetirem."},
  "42e9e4b1c76b80b6830cdf3eb12c6b89": {"alvo": ".hero__logo, .hero__tagline", "anima": 1},
  "42e9e4b1c76b80e4aca8c133b3592550": {"alvo": "#topo .wave"},
  "42e9e4b1c76b8092adbefee37fb36df7": {"alvo": ".about .link-arrow", "dica": "Passe o mouse por cima."},
  "42e9e4b1c76b8011b423de09fb601a48": {"alvo": ".about__lake, .about__shop"},
  "42e9e4b1c76b80ac9fbcdf6bbbd81c60": {"alvo": ".about__tela > *"},
  "42e9e4b1c76b806d95e6e946f1005e71": {"alvo": ".about .vid", "dica": "Role para outra seção e volte, reparando no movimento dos vídeos."},
  "42e9e4b1c76b800a919ee261ad6ca4f1": {"alvo": ".about__tela > *", "anima": 1},
  "42e9e4b1c76b80e3aad1d95355265600": {"alvo": ".about__tela > *", "dica": "Desça para as matérias e volte: os textos continuam aqui."},
  "42e9e4b1c76b80b486d6c19a1a6938c3": {"alvo": ".about [data-edit]", "painel": 1, "dica": "Todos os textos marcados podem ser editados."},
  "42e9e4b1c76b80c0a49cc5d53174405e": {"alvo": ".about__lead, .about__p4, .about .vid", "dica": "Tente selecionar com o mouse."},
  "42e9e4b1c76b807a886ece2fe41b16a3": {"alvo": ".about + .project .project__more", "dica": "Passe o mouse por cima."},
  "42e9e4b1c76b80e0a067da18be5b81ee": {"alvo": "#prenuncio .project__tag, #prenuncio .project__title", "painel": 1},
  "42e9e4b1c76b8090bbd0de93a3ad87c9": {"alvo": "#content .project__title, #content .project__desc", "painel": 1},
  "42e9e4b1c76b80a3898ad1221fb10dcf": {"alvo": ".contact__lead, .contact__info, .contact .vid", "dica": "Tente selecionar com o mouse."},
  "42e9e4b1c76b80888a6ad8ee4c58401d": {"alvo": ".strip, .btn-portfolio"},
  "42e9e4b1c76b8065812ed2b6183d921d": {"alvo": ".contact__lead", "painel": 1},
  "42e9e4b1c76b8038962fd93bdc347583": {"alvo": ".strip .wave", "dica": "A linha aparecia no encontro do fundo branco com a onda."},
  "42e9e4b1c76b80b6b475ec445ce58d47": {"pag": "portfolio", "aba": "Lake | Portfolio", "dica": "Olhe o nome na aba do navegador, no topo da janela."},
  "42e9e4b1c76b804383fef5db538308cd": {"pag": "portfolio", "aba": "Lake | Portfolio", "dica": "Olhe o ícone na aba do navegador, no topo da janela."},
  "42e9e4b1c76b80b29085e729e56d44cd": {"pag": "portfolio", "alvo": "#topo .marquee", "dica": "Acompanhe a faixa até as palavras se repetirem."},
  "42e9e4b1c76b8065b400ebd1d69b4547": {"pag": "portfolio", "alvo": "#topo .wave"},
  "42e9e4b1c76b80bf8febc9982597e986": {"pag": "portfolio", "alvo": ".phero-espaco + .work .work__title span, .phero-espaco + .work .work__sub span"},
  "42e9e4b1c76b8060ae90eee02036d851": {"pag": "portfolio", "ir": ".phero-espaco + .work + .work", "alvo": "#topo", "dica": "Role pelos trabalhos: o cabeçalho continua no lugar."},
  "42e9e4b1c76b801f9d80f11dae076363": {"modo": "pe", "alvo": ".about + .project", "dica": "No celular, deslize o dedo para cima ou para baixo."},
  "42e9e4b1c76b8005830ed192927db740": {"modo": "pe", "alvo": "#topo"},
  "42e9e4b1c76b801dbdf8cbb50ead1025": {"modo": "pe", "alvo": "#topo .marquee"},
  "42e9e4b1c76b80108b41f421ee8e0d07": {"modo": "pe", "alvo": ".hero__logo, .hero__tagline"},
  "42e9e4b1c76b80bd8eb3e291658bde58": {"modo": "pe", "alvo": ".about__tela", "dica": "Role para ver a segunda tela."},
  "42e9e4b1c76b80f5af00ca82b6f50556": {"modo": "pe", "ir": "[data-tela=\"sobre-2\"]", "alvo": ".about__tela > *", "anima": 1, "dica": "Suba para a tela anterior e desça de novo."},
  "42e9e4b1c76b8084b9d7e4b03d196073": {"modo": "pe", "alvo": ".about + .project"},
  "42e9e4b1c76b8090a13ac21a77a07a59": {"pag": "portfolio", "modo": "pe", "alvo": ".phero-espaco + .work"},
  "42e9e4b1c76b80cda3b2de3649a3784c": {"pag": "portfolio", "modo": "pe", "alvo": ".phero-espaco + .work .work__media"},
  "42e9e4b1c76b80aea165e5065a355332": {"modo": "deitado", "alvo": ".about + .project"},
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const link = (id) => `/v4/${ONDE[id]?.pag === "portfolio" ? "portfolio/" : ""}?ajuste=${id}`;

export function htmlAtualizacoes(v) {
  const total = ATUALIZACOES.reduce((n, [, l]) => n + l.length, 0);
  const grupos = ATUALIZACOES.map(([nome, lista]) => `      <h3>${esc(nome)}</h3>
      <ul>
${lista.map(([t, d, id, onda]) => `        <li><h4>${esc(t)}</h4><p>${esc(d)}</p>${onda ? '<span class="atu-onda" role="img" aria-label="Desenho do separador de onda"></span>' : ""}<div class="atu-links"><a class="atu-ver" href="${link(id)}" data-id="${id}" data-onde="${esc(JSON.stringify(ONDE[id] || {}))}" aria-label="Ver ajuste: ${esc(t)}">Ver ajuste</a><a href="${NOTION}${id}" target="_blank" rel="noopener" aria-label="Ver no Notion: ${esc(t)}">Ver no Notion</a></div></li>`).join("\n")}
      </ul>`).join("\n");
  return `  <!-- Botão "atualizações": só para a aprovação da v4 -->
  <link rel="stylesheet" href="/assets/v4/atualizacoes.css?v=${v}">
  <button type="button" class="atu-botao" aria-haspopup="dialog" title="Arraste para mudar de lugar">atualizações</button>
  <dialog class="atu" aria-labelledby="atu-titulo">
    <header><div><h2 id="atu-titulo">Atualizações</h2><p>${total} itens do documento "Considerações Site Lake"</p></div><button type="button" class="atu-fechar" aria-label="Fechar">×</button></header>
    <div class="atu-lista" tabindex="0" role="region" aria-label="Lista de atualizações">
${grupos}
    </div>
  </dialog>
  <div class="atu-foco" hidden aria-hidden="true"><div class="atu-sombra"></div></div>
  <div class="atu-nota" role="status" tabindex="-1" hidden></div>
  <dialog class="atu-previa" aria-label="Prévia no celular"><div class="atu-cel"><iframe title="Prévia do site no celular"></iframe></div><div class="atu-previa__nota"></div></dialog>
  <script src="/assets/v4/atualizacoes.js?v=${v}" defer></script>`;
}
