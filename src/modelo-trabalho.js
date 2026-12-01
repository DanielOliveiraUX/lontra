// Case padrão de um trabalho do Portfolio: o case da LG (Refrigeradores) como está no Wix.
// Trabalhos que ainda não têm case recebem uma cópia deste para o cliente adaptar pela gestão.
const V = (id) => `https://video.wixstatic.com/video/afd2d5_${id}/720p/mp4/file.mp4`;
const CAPA = "https://static.wixstatic.com/media/afd2d5_9ebca048807145009b00f7b6e9d8f9a4~mv2.png";
const P1 = "Ressignificar a imagem de um exército é uma missão complexa. No Líbano, a TBWA/RAAD teve a ousadia de reinventar a tradicional estampa de camuflagem, trocando manchas desformes por um novo design feito de silhuetas de soldados em ações pacíficas.";
const P2 = "O uniforme, símbolo máximo da força militar, transformou-se em manifesto de paz.";

export const MODELO_TRABALHO = {
  blocos: [
    { tipo: "midia-citacao", midia: V("a6869211ec3f4ad899eb0218877ecc26"), capa: CAPA, automatico: false, lado: "esquerda", texto: P2 },
    {
      tipo: "texto-duas-midias", lado: "esquerda", automatico: true,
      texto: `<p>${P1}</p><p>${P2}</p><p>${P1}</p><p>${P2}</p>`,
      midia1: V("a6869211ec3f4ad899eb0218877ecc26"), capa1: "",
      midia2: V("de91fb27a623472fb151b52847762613"), capa2: "",
    },
    { tipo: "texto", texto: `<p>${P1} ${P2}</p>` },
    {
      tipo: "duas-horizontais", automatico: true,
      midia1: V("a6869211ec3f4ad899eb0218877ecc26"), capa1: "",
      midia2: V("6d244122968a4eb39421b68ff533c484"), capa2: "",
    },
  ],
};
