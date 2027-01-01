/*
  Ateliê Vivo — comportamento e interação
  Criador: Lucas Mendes (webdesigner e desenvolvedor front-end, Braga)
  Início do projeto: 23/12/2026
  JavaScript puro, sem bibliotecas e sem chamadas externas.
  As escolhas do visitante ficam guardadas no navegador (localStorage),
  então o design continua do jeito que ele deixou quando voltar.
  Elas também vivem na URL: quem abre um link partilhado vê exatamente
  o mesmo design de quem o enviou.
*/

"use strict";

/* ---------- Dados do ateliê ---------- */

// Cada paleta é um conjunto completo de variáveis de cor
const PALETAS = [
  {
    nome: "Noite âmbar",
    cores: { fundo: "#0e1220", superficie: "#171d31", texto: "#f2f4ff", textoSuave: "#aab3d6", destaque: "#ffb454", destaque2: "#4dd8c3" },
  },
  {
    nome: "Mata viva",
    cores: { fundo: "#0c1a14", superficie: "#14281e", texto: "#eef7ef", textoSuave: "#a7c4ae", destaque: "#ffd166", destaque2: "#7bd88f" },
  },
  {
    nome: "Areia clara",
    cores: { fundo: "#f6efe6", superficie: "#fffaf2", texto: "#2b2118", textoSuave: "#7a6a58", destaque: "#e4572e", destaque2: "#1d7874" },
  },
  {
    nome: "Uva elétrica",
    cores: { fundo: "#180b2b", superficie: "#261243", texto: "#f6efff", textoSuave: "#c3aee6", destaque: "#ff5da2", destaque2: "#57c7ff" },
  },
  {
    nome: "Papel e tinta",
    cores: { fundo: "#f4f4f2", superficie: "#ffffff", texto: "#16161a", textoSuave: "#5c5c66", destaque: "#16161a", destaque2: "#c81d25" },
  },
  {
    nome: "Oceano profundo",
    cores: { fundo: "#06202b", superficie: "#0b3040", texto: "#eaf7fb", textoSuave: "#a9cdd8", destaque: "#ffcf70", destaque2: "#39d0c4" },
  },
  {
    nome: "Terracota quente",
    cores: { fundo: "#f7e8dd", superficie: "#fff7f0", texto: "#3a2115", textoSuave: "#7c5a44", destaque: "#b5441c", destaque2: "#2f6f5e" },
  },
  {
    nome: "Lavanda calma",
    cores: { fundo: "#efeaf8", superficie: "#fbf9ff", texto: "#2c2145", textoSuave: "#665a86", destaque: "#6d28d9", destaque2: "#0f766e" },
  },
];

// Só fontes do sistema: o projeto funciona offline e sem custos
const TIPOGRAFIAS = [
  { nome: "Moderna", titulo: '"Segoe UI", system-ui, sans-serif', peso: 800, espaco: "-0.02em" },
  { nome: "Editorial", titulo: 'Georgia, "Times New Roman", serif', peso: 700, espaco: "0" },
  { nome: "Terminal", titulo: '"Cascadia Code", Consolas, monospace', peso: 700, espaco: "-0.04em" },
  { nome: "Suave", titulo: '"Trebuchet MS", Verdana, sans-serif', peso: 700, espaco: "0.01em" },
  { nome: "Impacto", titulo: '"Arial Black", Arial, sans-serif', peso: 900, espaco: "-0.01em" },
  { nome: "Estreita", titulo: '"Arial Narrow", "Liberation Sans Narrow", sans-serif', peso: 700, espaco: "0.02em" },
];

const PADRAO = { paleta: 0, tipografia: 0, cantos: 24, respiro: 28, movimento: true };
const CHAVE = "atelie-vivo-escolhas";
const CHAVE_GALERIA = "atelie-vivo-galeria";
const MAXIMO_GALERIA = 12;

/* ---------- Estado ---------- */

// Garante um número inteiro dentro do intervalo; fora disso, volta ao padrão
function numeroEntre(valor, minimo, maximo, padrao) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return padrao;
  return Math.min(maximo, Math.max(minimo, Math.round(numero)));
}

// Limpa escolhas vindas da URL ou do navegador: um link mexido à mão
// nunca quebra a página, só cai para valores seguros
function escolhasValidas(brutas = {}) {
  return {
    paleta: numeroEntre(brutas.paleta, 0, PALETAS.length - 1, PADRAO.paleta),
    tipografia: numeroEntre(brutas.tipografia, 0, TIPOGRAFIAS.length - 1, PADRAO.tipografia),
    cantos: numeroEntre(brutas.cantos, 0, 48, PADRAO.cantos),
    respiro: numeroEntre(brutas.respiro, 12, 56, PADRAO.respiro),
    movimento: brutas.movimento === undefined
      ? PADRAO.movimento
      : brutas.movimento === true || brutas.movimento === "1" || brutas.movimento === "true",
  };
}

// Lê só os parâmetros conhecidos, para o resto da URL não interferir
function lerEscolhasDaUrl() {
  const parametros = new URLSearchParams(location.search);
  const daUrl = {};
  for (const nome of ["paleta", "tipografia", "cantos", "respiro", "movimento"]) {
    if (parametros.has(nome)) daUrl[nome] = parametros.get(nome);
  }
  return daUrl;
}

function carregarEscolhas() {
  let guardadas = {};
  try {
    guardadas = JSON.parse(localStorage.getItem(CHAVE)) || {};
  } catch {
    guardadas = {};
  }
  // O link partilhado manda: quem abre vê o design de quem enviou,
  // não o que tinha guardado no próprio navegador
  return escolhasValidas({ ...guardadas, ...lerEscolhasDaUrl() });
}

// O design atual em formato de URL, legível e fácil de partilhar:
// ?paleta=2&tipografia=1&cantos=32&respiro=40&movimento=1
function parametrosDoDesign() {
  return new URLSearchParams({
    paleta: String(escolhas.paleta),
    tipografia: String(escolhas.tipografia),
    cantos: String(escolhas.cantos),
    respiro: String(escolhas.respiro),
    movimento: escolhas.movimento ? "1" : "0",
  });
}

// Mantém a barra de endereços sempre com o design atual, sem recarregar a página
function atualizarUrl() {
  try {
    const url = `${location.pathname}?${parametrosDoDesign()}${location.hash}`;
    history.replaceState(null, "", url);
  } catch {
    // Alguns navegadores bloqueiam isto em ficheiro local; o resto continua
  }
}

let escolhas = carregarEscolhas();
const raiz = document.documentElement;

// Resumo do design em palavras, para quem usa leitor de ecrã:
// a cor e a forma veem-se, mas também têm de se poder ouvir
function descricaoDoDesign(atual) {
  const movimento = atual.movimento ? "partículas ligadas" : "partículas desligadas";
  return `Paleta ${PALETAS[atual.paleta].nome}, tipografia ${TIPOGRAFIAS[atual.tipografia].nome}, ` +
    `cantos de ${atual.cantos}px, respiro de ${atual.respiro}px, ${movimento}.`;
}

function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(escolhas)); } catch { /* navegador sem espaço: segue o jogo */ }
}

/* ---------- Aplicar o design ---------- */

function aplicar() {
  const paleta = PALETAS[escolhas.paleta].cores;
  const tipo = TIPOGRAFIAS[escolhas.tipografia];

  raiz.style.setProperty("--fundo", paleta.fundo);
  raiz.style.setProperty("--superficie", paleta.superficie);
  raiz.style.setProperty("--texto", paleta.texto);
  raiz.style.setProperty("--texto-suave", paleta.textoSuave);
  raiz.style.setProperty("--destaque", paleta.destaque);
  raiz.style.setProperty("--destaque-2", paleta.destaque2);
  raiz.style.setProperty("--fonte-titulo", tipo.titulo);
  raiz.style.setProperty("--peso-titulo", tipo.peso);
  raiz.style.setProperty("--espaco-letras", tipo.espaco);
  raiz.style.setProperty("--cantos", escolhas.cantos + "px");
  raiz.style.setProperty("--respiro", escolhas.respiro + "px");

  // Reflete o estado nos controles, para tudo ficar coerente
  document.querySelectorAll("#paletas .opcao").forEach((botao, i) =>
    botao.setAttribute("aria-pressed", String(i === escolhas.paleta)));
  document.querySelectorAll("#tipografias .opcao").forEach((botao, i) =>
    botao.setAttribute("aria-pressed", String(i === escolhas.tipografia)));

  const cantos = document.getElementById("cantos");
  const respiro = document.getElementById("respiro");
  cantos.value = escolhas.cantos;
  respiro.value = escolhas.respiro;
  document.getElementById("cantos-valor").textContent = escolhas.cantos + "px";
  document.getElementById("respiro-valor").textContent = escolhas.respiro + "px";
  document.getElementById("movimento").checked = escolhas.movimento;

  // A descrição falada acompanha o visual, sempre que ele muda
  const descricao = document.getElementById("descricao-design");
  if (descricao) descricao.textContent = descricaoDoDesign(escolhas);
  const cartaz = document.getElementById("cartaz");
  if (cartaz) cartaz.setAttribute("aria-label", `Pré-visualização do design. ${descricaoDoDesign(escolhas)}`);

  guardar();
  atualizarUrl();
  atualizarContraste();
}

/* ---------- Contraste (WCAG) ---------- */

// Converte "#rrggbb" nos três canais de 0 a 255
function canaisDaCor(hex) {
  const limpo = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(limpo.slice(i, i + 2), 16));
}

// Luminância relativa da fórmula WCAG: primeiro tira a correção gama
// de cada canal, depois pesa verde mais que vermelho e azul,
// porque o olho humano é mais sensível ao verde
function luminancia(hex) {
  const [r, g, b] = canaisDaCor(hex).map((canal) => {
    const s = canal / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Razão de contraste entre duas cores: 1:1 (iguais) até 21:1 (preto no branco)
function razaoDeContraste(corA, corB) {
  const a = luminancia(corA);
  const b = luminancia(corB);
  const maior = Math.max(a, b);
  const menor = Math.min(a, b);
  return (maior + 0.05) / (menor + 0.05);
}

// Níveis da WCAG para texto normal: AA pede 4.5:1, AAA pede 7:1;
// 3:1 só chega para títulos grandes
function nivelDeContraste(razao) {
  if (razao >= 7) return "AAA";
  if (razao >= 4.5) return "AA";
  if (razao >= 3) return "AA só para texto grande";
  return "insuficiente";
}

// Mostra no painel se a paleta atual se lê bem: texto e texto suave
// sobre a superfície do cartaz, e o destaque sobre o fundo
function atualizarContraste() {
  const lista = document.getElementById("contraste-lista");
  const selo = document.getElementById("contraste-selo");
  if (!lista || !selo) return; // painel antigo, sem a zona de contraste

  const cores = PALETAS[escolhas.paleta].cores;
  const pares = [
    ["Texto principal", cores.texto, cores.superficie],
    ["Texto suave", cores.textoSuave, cores.superficie],
    ["Destaque no fundo", cores.destaque, cores.fundo],
  ];

  lista.innerHTML = "";
  let piorRazao = Infinity;
  for (const [rotulo, frente, fundo] of pares) {
    const razao = razaoDeContraste(frente, fundo);
    piorRazao = Math.min(piorRazao, razao);
    const item = document.createElement("li");
    item.textContent = `${rotulo}: ${razao.toFixed(2).replace(".", ",")}:1 · ${nivelDeContraste(razao)}`;
    lista.appendChild(item);
  }

  // O selo resume pelo par mais fraco: é ele que manda na leitura.
  // O aria-label traduz a sigla, para não ser só "AAA" solto no ar
  selo.textContent = nivelDeContraste(piorRazao);
  selo.setAttribute("aria-label", `Nível geral de contraste: ${nivelDeContraste(piorRazao)}`);
  selo.dataset.nivel = piorRazao >= 4.5 ? "bom" : piorRazao >= 3 ? "medio" : "fraco";
}

/* ---------- Galeria de combinações guardadas ---------- */

// Duas combinações são a mesma quando todas as escolhas coincidem
function mesmaCombinacao(a, b) {
  return a.paleta === b.paleta && a.tipografia === b.tipografia &&
    a.cantos === b.cantos && a.respiro === b.respiro && a.movimento === b.movimento;
}

// Limpa a galeria vinda do navegador: descarta o que não for uma
// combinação válida, tira repetidas e respeita o limite máximo
function galeriaValida(bruta) {
  if (!Array.isArray(bruta)) return [];
  const limpa = [];
  for (const item of bruta) {
    if (!item || typeof item !== "object") continue;
    const combinacao = escolhasValidas(item);
    if (!limpa.some((guardada) => mesmaCombinacao(guardada, combinacao))) {
      limpa.push(combinacao);
    }
    if (limpa.length >= MAXIMO_GALERIA) break;
  }
  return limpa;
}

// Acrescenta uma combinação no início da lista (a mais recente primeiro).
// Devolve null quando ela já lá está, para a interface poder avisar.
function adicionarCombinacao(galeria, combinacao) {
  const nova = escolhasValidas(combinacao);
  if (galeria.some((guardada) => mesmaCombinacao(guardada, nova))) return null;
  return [nova, ...galeria].slice(0, MAXIMO_GALERIA);
}

function carregarGaleria() {
  try {
    return galeriaValida(JSON.parse(localStorage.getItem(CHAVE_GALERIA)));
  } catch {
    return [];
  }
}

let galeria = carregarGaleria();

function guardarGaleria() {
  try { localStorage.setItem(CHAVE_GALERIA, JSON.stringify(galeria)); } catch { /* sem espaço: a galeria vive só nesta visita */ }
}

// Nome legível da combinação, para a pessoa reconhecer o que guardou
function nomeDaCombinacao(combinacao) {
  return `${PALETAS[combinacao.paleta].nome} · ${TIPOGRAFIAS[combinacao.tipografia].nome}`;
}

function guardarCombinacaoAtual() {
  const atualizada = adicionarCombinacao(galeria, escolhas);
  if (!atualizada) {
    avisar("Essa combinação já está na sua galeria.");
    return;
  }
  galeria = atualizada;
  guardarGaleria();
  desenharGaleria();
  avisar("Combinação guardada na galeria.");
}

function aplicarCombinacao(indice) {
  if (!galeria[indice]) return;
  escolhas = escolhasValidas(galeria[indice]);
  aplicar();
  sincronizarParticulas();
  avisar(`Combinação aplicada: ${nomeDaCombinacao(escolhas)}.`);
}

function apagarCombinacao(indice) {
  if (!galeria[indice]) return;
  const nome = nomeDaCombinacao(galeria[indice]);
  galeria = galeria.filter((_, i) => i !== indice);
  guardarGaleria();
  desenharGaleria();
  avisar(`Combinação apagada: ${nome}.`);
  // O botão que foi clicado deixou de existir: sem isto, quem navega
  // pelo teclado perdia o foco e voltava ao início da página
  const guardarBotao = document.getElementById("guardar-combinacao");
  if (guardarBotao && typeof guardarBotao.focus === "function") guardarBotao.focus();
}

// Desenha os cartões da galeria: amostras de cor, nome e ações.
// Tudo com textContent e elementos criados à mão, sem HTML injetado.
function desenharGaleria() {
  const lista = document.getElementById("galeria-lista");
  const vazia = document.getElementById("galeria-vazia");
  if (!lista) return; // painel antigo, sem a zona da galeria
  if (vazia) vazia.hidden = galeria.length > 0;

  lista.innerHTML = "";
  galeria.forEach((combinacao, indice) => {
    const cores = PALETAS[combinacao.paleta].cores;
    const cartao = document.createElement("li");
    cartao.className = "galeria-cartao";
    cartao.style.background = cores.superficie;
    cartao.style.color = cores.texto;
    cartao.style.borderRadius = combinacao.cantos + "px";

    const amostras = document.createElement("span");
    amostras.className = "amostra";
    amostras.setAttribute("aria-hidden", "true");
    for (const cor of [cores.destaque, cores.destaque2, cores.texto]) {
      const bolinha = document.createElement("i");
      bolinha.style.background = cor;
      amostras.appendChild(bolinha);
    }

    const nome = document.createElement("strong");
    nome.textContent = nomeDaCombinacao(combinacao);

    const detalhe = document.createElement("span");
    detalhe.className = "galeria-detalhe";
    detalhe.textContent = `cantos ${combinacao.cantos}px · respiro ${combinacao.respiro}px`;

    const acoes = document.createElement("span");
    acoes.className = "galeria-acoes";
    const aplicarBotao = document.createElement("button");
    aplicarBotao.type = "button";
    aplicarBotao.textContent = "Aplicar";
    aplicarBotao.setAttribute("aria-label", `Aplicar combinação ${nomeDaCombinacao(combinacao)}`);
    aplicarBotao.addEventListener("click", () => aplicarCombinacao(indice));
    const apagarBotao = document.createElement("button");
    apagarBotao.type = "button";
    apagarBotao.className = "secundario";
    apagarBotao.textContent = "Apagar";
    apagarBotao.setAttribute("aria-label", `Apagar combinação ${nomeDaCombinacao(combinacao)}`);
    apagarBotao.addEventListener("click", () => apagarCombinacao(indice));
    acoes.append(aplicarBotao, apagarBotao);

    cartao.append(amostras, nome, detalhe, acoes);
    lista.appendChild(cartao);
  });
}

/* ---------- Montar os botões de opção ---------- */

// Para onde vai o foco dentro de um grupo de opções, conforme a tecla:
// setas andam (dando a volta nas pontas), Home/End saltam para os extremos.
// Devolve null para teclas que não são de navegação.
function indiceAposTecla(atual, total, tecla) {
  switch (tecla) {
    case "ArrowRight":
    case "ArrowDown": return (atual + 1) % total;
    case "ArrowLeft":
    case "ArrowUp": return (atual - 1 + total) % total;
    case "Home": return 0;
    case "End": return total - 1;
    default: return null;
  }
}

// Setas dentro do grupo movem o foco entre os botões, como num menu.
// stopPropagation impede que o atalho global de setas também dispare:
// uma tecla, uma ação só.
function ligarSetasDoGrupo(caixa) {
  caixa.addEventListener("keydown", (evento) => {
    const botoes = [...caixa.querySelectorAll(".opcao")];
    const atual = botoes.indexOf(document.activeElement);
    if (atual === -1) return;
    const destino = indiceAposTecla(atual, botoes.length, evento.key);
    if (destino === null) return;
    evento.preventDefault();
    evento.stopPropagation();
    botoes[destino].focus();
  });
}

function montarOpcoes() {
  const caixaPaletas = document.getElementById("paletas");
  PALETAS.forEach((paleta, i) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "opcao";
    const amostras = [paleta.cores.destaque, paleta.cores.destaque2, paleta.cores.superficie]
      .map((cor) => `<i style="background:${cor}"></i>`).join("");
    botao.innerHTML = `<span class="amostra" aria-hidden="true">${amostras}</span>${paleta.nome}`;
    botao.addEventListener("click", () => {
      escolhas.paleta = i;
      aplicar();
      avisar(`Paleta: ${paleta.nome}.`);
    });
    caixaPaletas.appendChild(botao);
  });
  ligarSetasDoGrupo(caixaPaletas);

  const caixaTipos = document.getElementById("tipografias");
  TIPOGRAFIAS.forEach((tipo, i) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "opcao";
    botao.textContent = tipo.nome;
    botao.style.fontFamily = tipo.titulo;
    botao.addEventListener("click", () => {
      escolhas.tipografia = i;
      aplicar();
      avisar(`Tipografia: ${tipo.nome}.`);
    });
    caixaTipos.appendChild(botao);
  });
  ligarSetasDoGrupo(caixaTipos);
}

/* ---------- Controles ---------- */

function ligarControles() {
  document.getElementById("cantos").addEventListener("input", (evento) => {
    escolhas.cantos = Number(evento.target.value);
    aplicar();
  });
  document.getElementById("respiro").addEventListener("input", (evento) => {
    escolhas.respiro = Number(evento.target.value);
    aplicar();
  });
  // O anúncio sai no fim do ajuste ("change"), não a cada pixel do
  // arrasto — senão o leitor de ecrã não parava de falar
  document.getElementById("cantos").addEventListener("change", () =>
    avisar(`Cantos arredondados: ${escolhas.cantos}px.`));
  document.getElementById("respiro").addEventListener("change", () =>
    avisar(`Respiro: ${escolhas.respiro}px.`));
  document.getElementById("movimento").addEventListener("change", (evento) => {
    escolhas.movimento = evento.target.checked;
    aplicar();
    sincronizarParticulas();
    avisar(escolhas.movimento ? "Partículas ligadas." : "Partículas desligadas.");
  });

  document.getElementById("botao-surpresa").addEventListener("click", gerarSurpresa);

  document.getElementById("repor").addEventListener("click", () => {
    escolhas = { ...PADRAO };
    aplicar();
    sincronizarParticulas();
    avisar("Design reposto para o padrão.");
  });

  document.getElementById("copiar-css").addEventListener("click", copiarTokens);

  const botaoExportar = document.getElementById("exportar-png");
  if (botaoExportar) botaoExportar.addEventListener("click", exportarCartaz);

  const botaoLink = document.getElementById("copiar-link");
  if (botaoLink) botaoLink.addEventListener("click", copiarLinkDoDesign);

  const botaoGuardar = document.getElementById("guardar-combinacao");
  if (botaoGuardar) botaoGuardar.addEventListener("click", guardarCombinacaoAtual);

  const botaoApresentar = document.getElementById("apresentar");
  if (botaoApresentar) botaoApresentar.addEventListener("click", alternarApresentacao);

  const botaoSair = document.getElementById("sair-apresentacao");
  if (botaoSair) botaoSair.addEventListener("click", sairDaApresentacao);
}

// Combinação aleatória, para quem quer ser surpreendido.
// Fica numa função própria porque o botão e o atalho S fazem o mesmo.
function gerarSurpresa() {
  escolhas.paleta = Math.floor(Math.random() * PALETAS.length);
  escolhas.tipografia = Math.floor(Math.random() * TIPOGRAFIAS.length);
  escolhas.cantos = Math.floor(Math.random() * 25) * 2;
  escolhas.respiro = 12 + Math.floor(Math.random() * 23) * 2;
  aplicar();
  avisar("Nova combinação gerada. Gostou?");
  onda(innerWidth / 2, innerHeight / 2);
}

function avisar(texto) {
  document.getElementById("aviso").textContent = texto;
}

// Gera o bloco :root com as escolhas atuais, pronto para colar em outro projeto
async function copiarTokens() {
  const paleta = PALETAS[escolhas.paleta];
  const tipo = TIPOGRAFIAS[escolhas.tipografia];
  const css = [
    "/* Tokens gerados no Ateliê Vivo, de Lucas Mendes */",
    ":root {",
    `  --fundo: ${paleta.cores.fundo};`,
    `  --superficie: ${paleta.cores.superficie};`,
    `  --texto: ${paleta.cores.texto};`,
    `  --texto-suave: ${paleta.cores.textoSuave};`,
    `  --destaque: ${paleta.cores.destaque};`,
    `  --destaque-2: ${paleta.cores.destaque2};`,
    `  --fonte-titulo: ${tipo.titulo};`,
    `  --cantos: ${escolhas.cantos}px;`,
    `  --respiro: ${escolhas.respiro}px;`,
    "}",
  ].join("\n");

  try {
    await navigator.clipboard.writeText(css);
    avisar("Tokens copiados. É só colar no seu CSS.");
  } catch {
    avisar("O navegador bloqueou a cópia automática desta vez.");
  }
}

// Copia o link com o design atual; quem abrir restaura as mesmas escolhas
async function copiarLinkDoDesign() {
  atualizarUrl();
  try {
    await navigator.clipboard.writeText(location.href);
    avisar("Link copiado. Quem abrir vê exatamente este design.");
  } catch {
    avisar("Não consegui copiar; copie o link da barra de endereços.");
  }
}

/* ---------- Modo apresentação e atalhos de teclado ---------- */

// Índice seguinte (ou anterior) numa lista, dando a volta nas pontas:
// depois da última paleta vem a primeira, e vice-versa
function proximoIndice(atual, total, direcao = 1) {
  return (atual + direcao + total) % total;
}

// Traduz uma tecla na ação correspondente, ou null se não for atalho.
// Com Ctrl, Cmd ou Alt a tecla é do navegador/sistema, nunca nossa.
function acaoDoAtalho(tecla, modificadores = {}) {
  if (modificadores.ctrl || modificadores.meta || modificadores.alt) return null;
  const shift = Boolean(modificadores.shift);
  switch (tecla) {
    case "ArrowRight": return "paleta-seguinte";
    case "ArrowLeft": return "paleta-anterior";
    case "ArrowDown": return "tipografia-seguinte";
    case "ArrowUp": return "tipografia-anterior";
    case "Escape": return "sair-apresentacao";
  }
  switch (String(tecla).toLowerCase()) {
    case "f": return "apresentacao";
    case "p": return shift ? "paleta-anterior" : "paleta-seguinte";
    case "t": return shift ? "tipografia-anterior" : "tipografia-seguinte";
    case "s": return "surpresa";
    case "g": return "guardar";
    case "c": return "copiar-css";
    case "l": return "copiar-link";
    case "e": return "exportar";
    case "m": return "movimento";
    default: return null;
  }
}

let apresentando = false;
let telaCheiaAtiva = false;
let focoAntesDaApresentacao = null;

// Liga/desliga o modo apresentação: o CSS esconde tudo menos o cartaz
// (e o botão de sair), para mostrar o design a alguém sem distrações.
// O foco acompanha: entra para o botão de sair (o único visível) e,
// ao sair, volta para onde estava — ninguém fica "perdido" na página.
function atualizarModoApresentacao(ativo) {
  apresentando = ativo;
  if (document.body) document.body.classList.toggle("modo-apresentacao", ativo);
  const botao = document.getElementById("apresentar");
  if (botao) botao.setAttribute("aria-pressed", String(ativo));

  if (ativo) {
    focoAntesDaApresentacao = document.activeElement || null;
    const sair = document.getElementById("sair-apresentacao");
    if (sair && typeof sair.focus === "function") sair.focus();
  } else if (focoAntesDaApresentacao && typeof focoAntesDaApresentacao.focus === "function") {
    focoAntesDaApresentacao.focus();
    focoAntesDaApresentacao = null;
  }
}

async function alternarApresentacao() {
  if (apresentando) {
    sairDaApresentacao();
    return;
  }
  atualizarModoApresentacao(true);
  try {
    // Tela cheia a sério quando o navegador deixa; se não deixar
    // (por exemplo dentro de um iframe), o modo apresentação fica na mesma
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch { /* sem tela cheia: o cartaz continua sozinho no ecrã */ }
  avisar("Modo apresentação: P troca a paleta, T a tipografia, Esc sai.");
}

async function sairDaApresentacao() {
  if (!apresentando) return;
  atualizarModoApresentacao(false);
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch { /* já saiu da tela cheia por outra via */ }
}

// Se a pessoa sair da tela cheia com Esc, o modo apresentação sai também
if (typeof document.addEventListener === "function") {
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) {
      telaCheiaAtiva = true;
    } else if (telaCheiaAtiva) {
      telaCheiaAtiva = false;
      atualizarModoApresentacao(false);
    }
  });
}

// Executa a ação de um atalho; cada ação reutiliza o que os botões já fazem
function executarAcao(acao) {
  switch (acao) {
    case "apresentacao": alternarApresentacao(); break;
    case "sair-apresentacao": sairDaApresentacao(); break;
    case "paleta-seguinte":
    case "paleta-anterior":
      escolhas.paleta = proximoIndice(escolhas.paleta, PALETAS.length,
        acao === "paleta-seguinte" ? 1 : -1);
      aplicar();
      avisar(`Paleta: ${PALETAS[escolhas.paleta].nome}.`);
      break;
    case "tipografia-seguinte":
    case "tipografia-anterior":
      escolhas.tipografia = proximoIndice(escolhas.tipografia, TIPOGRAFIAS.length,
        acao === "tipografia-seguinte" ? 1 : -1);
      aplicar();
      avisar(`Tipografia: ${TIPOGRAFIAS[escolhas.tipografia].nome}.`);
      break;
    case "surpresa": gerarSurpresa(); break;
    case "guardar": guardarCombinacaoAtual(); break;
    case "copiar-css": copiarTokens(); break;
    case "copiar-link": copiarLinkDoDesign(); break;
    case "exportar": exportarCartaz(); break;
    case "movimento":
      escolhas.movimento = !escolhas.movimento;
      aplicar();
      sincronizarParticulas();
      avisar(escolhas.movimento ? "Partículas ligadas." : "Partículas desligadas.");
      break;
  }
}

addEventListener("keydown", (evento) => {
  // Quem está a escrever ou a mexer num controle não quer atalhos por cima
  const alvo = evento.target;
  if (alvo && (alvo.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(alvo.tagName))) return;

  const acao = acaoDoAtalho(evento.key, {
    ctrl: evento.ctrlKey, meta: evento.metaKey,
    alt: evento.altKey, shift: evento.shiftKey,
  });
  if (!acao) return;
  if (acao === "sair-apresentacao" && !apresentando) return;
  evento.preventDefault();
  executarAcao(acao);
});

/* ---------- Exportar o cartaz como PNG ---------- */

// Quebra um texto em linhas que cabem na largura dada
function quebrarLinhas(contexto, texto, larguraMaxima) {
  const linhas = [];
  let linha = "";
  for (const palavra of texto.split(" ")) {
    const tentativa = linha ? linha + " " + palavra : palavra;
    if (contexto.measureText(tentativa).width > larguraMaxima && linha) {
      linhas.push(linha);
      linha = palavra;
    } else {
      linha = tentativa;
    }
  }
  if (linha) linhas.push(linha);
  return linhas;
}

// Retângulo com cantos arredondados, desenhado à mão para funcionar em todo o lado
function caminhoArredondado(contexto, x, y, largura, altura, raio) {
  const r = Math.min(raio, largura / 2, altura / 2);
  contexto.beginPath();
  contexto.moveTo(x + r, y);
  contexto.lineTo(x + largura - r, y);
  contexto.arcTo(x + largura, y, x + largura, y + r, r);
  contexto.lineTo(x + largura, y + altura - r);
  contexto.arcTo(x + largura, y + altura, x + largura - r, y + altura, r);
  contexto.lineTo(x + r, y + altura);
  contexto.arcTo(x, y + altura, x, y + altura - r, r);
  contexto.lineTo(x, y + r);
  contexto.arcTo(x, y, x + r, y, r);
  contexto.closePath();
}

// Redesenha o cartaz num canvas grande, com as escolhas atuais, e baixa como PNG.
// Sem bibliotecas: é o mesmo design, só que pintado com a API de canvas.
function exportarCartaz() {
  const paleta = PALETAS[escolhas.paleta];
  const cores = paleta.cores;
  const tipo = TIPOGRAFIAS[escolhas.tipografia];

  const largura = 1200;
  const altura = 1500;
  const desenho = document.createElement("canvas");
  desenho.width = largura;
  desenho.height = altura;
  const ctx = desenho.getContext("2d");

  // Fundo na cor da paleta, com dois brilhos suaves nos cantos
  ctx.fillStyle = cores.fundo;
  ctx.fillRect(0, 0, largura, altura);
  for (const [x, y, cor] of [[180, 160, cores.destaque], [1040, 1340, cores.destaque2]]) {
    const brilho = ctx.createRadialGradient(x, y, 0, x, y, 520);
    brilho.addColorStop(0, cor + "55"); // o "55" é a transparência em hexadecimal
    brilho.addColorStop(1, cor + "00");
    ctx.fillStyle = brilho;
    ctx.fillRect(0, 0, largura, altura);
  }

  // O cartão do cartaz, com os cantos que o visitante escolheu
  const margem = 90;
  const respiro = escolhas.respiro * 2;
  caminhoArredondado(ctx, margem, margem, largura - margem * 2, altura - margem * 2, escolhas.cantos * 2);
  ctx.fillStyle = cores.superficie;
  ctx.fill();
  ctx.strokeStyle = cores.destaque;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;

  const x = margem + respiro;
  const larguraTexto = largura - margem * 2 - respiro * 2;
  let y = margem + respiro + 30;

  // Etiqueta pequena no topo
  ctx.fillStyle = cores.destaque2;
  ctx.font = "700 34px system-ui, sans-serif";
  ctx.fillText("C O L E Ç Ã O   2 0 2 6", x, y);
  y += 70;

  // Título na tipografia escolhida
  ctx.fillStyle = cores.texto;
  ctx.font = `${tipo.peso} 124px ${tipo.titulo}`;
  for (const linha of quebrarLinhas(ctx, "Design que respira", larguraTexto)) {
    y += 128;
    ctx.fillText(linha, x, y);
  }
  y += 80;

  // Texto de apoio
  ctx.fillStyle = cores.textoSuave;
  ctx.font = "42px system-ui, sans-serif";
  const apoio = "Cores, ritmo e forma trabalhando juntos. Este cartaz nasceu no Ateliê Vivo, com as escolhas de quem o desenhou.";
  for (const linha of quebrarLinhas(ctx, apoio, larguraTexto)) {
    y += 60;
    ctx.fillText(linha, x, y);
  }
  y += 90;

  // Botão e selo, como na página
  caminhoArredondado(ctx, x, y, 380, 92, 46);
  ctx.fillStyle = cores.destaque;
  ctx.fill();
  ctx.fillStyle = "#1a1206";
  ctx.font = "700 40px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Surpreenda-me", x + 190, y + 60);
  ctx.textAlign = "left";
  ctx.fillStyle = cores.destaque2;
  ctx.font = "72px system-ui, sans-serif";
  ctx.fillText("✦", x + 430, y + 68);

  // Rodapé do cartaz: as cores da paleta e a assinatura
  const yRodape = altura - margem - respiro;
  [cores.destaque, cores.destaque2, cores.texto, cores.textoSuave].forEach((cor, i) => {
    ctx.beginPath();
    ctx.arc(x + 24 + i * 64, yRodape - 70, 24, 0, Math.PI * 2);
    ctx.fillStyle = cor;
    ctx.fill();
  });
  ctx.fillStyle = cores.textoSuave;
  ctx.font = "36px system-ui, sans-serif";
  ctx.fillText(`Paleta “${paleta.nome}” · Ateliê Vivo, de Lucas Mendes`, x, yRodape);

  // Baixa o PNG com um nome que diz qual foi a paleta usada
  const nomePaleta = paleta.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/\s+/g, "-");
  desenho.toBlob((blob) => {
    if (!blob) {
      avisar("Não consegui gerar a imagem desta vez.");
      return;
    }
    const ligacao = document.createElement("a");
    ligacao.href = URL.createObjectURL(blob);
    ligacao.download = `atelie-vivo-${nomePaleta}.png`;
    ligacao.click();
    setTimeout(() => URL.revokeObjectURL(ligacao.href), 4000);
    avisar("Cartaz exportado em PNG. É só partilhar!");
  }, "image/png");
}

/* ---------- Partículas do fundo (com modo leve automático) ---------- */

const canvas = document.getElementById("fundo");
const contexto = canvas.getContext("2d");
let particulas = [];
let animacao = null;
const rato = { x: -9999, y: -9999 };

// Estado para decidir se vale a pena animar: animar o que ninguém vê
// só gasta bateria e processador
let paginaVisivel = true;
let fundoVisivel = true;
let movimentoReduzido = false;
let limiteParticulas = 0;
let larguraTela = 0;
let alturaTela = 0;

const MINIMO_PARTICULAS = 12;
const MAXIMO_PARTICULAS = 110;

// Quantas partículas o aparelho aguenta bem: proporcional à tela, mas
// menos em aparelhos fracos ou com a poupança de dados ligada —
// o efeito continua bonito, só fica mais leve
function quantidadeDeParticulas(largura, altura, aparelho = {}) {
  const area = largura * altura;
  if (!Number.isFinite(area) || area <= 0) return 0;
  let fator = 1;
  if (aparelho.poupancaDados) fator *= 0.5;
  if (aparelho.nucleos && aparelho.nucleos <= 2) fator *= 0.7;
  else if (aparelho.nucleos && aparelho.nucleos <= 4) fator *= 0.85;
  if (aparelho.memoria && aparelho.memoria <= 2) fator *= 0.7;
  const total = Math.round((area / 16000) * fator);
  return Math.min(MAXIMO_PARTICULAS, Math.max(MINIMO_PARTICULAS, total));
}

// Ajuste pela fluidez real: se os quadros demoram (abaixo de ~50fps),
// tira partículas; se sobra folga, devolve aos poucos até ao limite
// do aparelho. É assim que o fundo se adapta sozinho a cada máquina.
function ajustarQuantidade(atual, duracaoMediaMs, limite) {
  if (!Number.isFinite(duracaoMediaMs) || atual <= 0) return atual;
  if (duracaoMediaMs > 20) {
    return Math.max(MINIMO_PARTICULAS, Math.floor(atual * 0.75));
  }
  if (duracaoMediaMs <= 17 && atual < limite) {
    return Math.min(limite, atual + Math.max(1, Math.round(atual * 0.1)));
  }
  return atual;
}

// Só anima quando faz sentido: a pessoa ligou o movimento, não pediu
// menos movimento no sistema, a página está visível e o fundo está no ecrã
function deveAnimar(estado) {
  return Boolean(estado.movimento && !estado.movimentoReduzido &&
    estado.paginaVisivel !== false && estado.fundoVisivel !== false);
}

// O que o navegador conta sobre o aparelho, quando conta alguma coisa
function dadosDoAparelho() {
  if (typeof navigator === "undefined") return {};
  return {
    nucleos: navigator.hardwareConcurrency,
    memoria: navigator.deviceMemory,
    poupancaDados: Boolean(navigator.connection && navigator.connection.saveData),
  };
}

function dimensionar() {
  larguraTela = innerWidth;
  alturaTela = innerHeight;
  // Em ecrãs muito densos, desenhar em resolução total custa caro e
  // quase não se nota num fundo desfocado: 1.5x chega e sobra
  const densidade = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  const escala = Math.min(densidade, 1.5);
  canvas.width = Math.round(larguraTela * escala);
  canvas.height = Math.round(alturaTela * escala);
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  if (typeof contexto.setTransform === "function") {
    contexto.setTransform(escala, 0, 0, escala, 0, 0);
  }
  limiteParticulas = quantidadeDeParticulas(larguraTela, alturaTela, dadosDoAparelho());
}

function criarUmaParticula() {
  return {
    x: Math.random() * larguraTela,
    y: Math.random() * alturaTela,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    raio: 1 + Math.random() * 2.2,
    tom: Math.random() < 0.5 ? "destaque" : "destaque2",
  };
}

// Chega ao total pedido sem deitar fora as partículas que já existem:
// quem está a ver não nota saltos quando a janela muda de tamanho
function ajustarParticulasPara(total) {
  if (particulas.length > total) particulas.length = total;
  while (particulas.length < total) particulas.push(criarUmaParticula());
}

// Medição da fluidez: média da duração dos últimos quadros.
// Saltos grandes (troca de aba, janela minimizada) não contam,
// porque não dizem nada sobre a velocidade do aparelho.
let ultimoQuadro = null;
let somaDuracoes = 0;
let quadrosMedidos = 0;

function medirFluidez(agora) {
  if (typeof agora !== "number") return;
  if (ultimoQuadro !== null) {
    const duracao = agora - ultimoQuadro;
    if (duracao > 0 && duracao <= 250) {
      somaDuracoes += duracao;
      quadrosMedidos += 1;
    }
  }
  ultimoQuadro = agora;
  // Avalia de ~1,5 em 1,5 segundos: reagir a cada quadro era nervosismo
  if (quadrosMedidos >= 90) {
    const media = somaDuracoes / quadrosMedidos;
    ajustarParticulasPara(ajustarQuantidade(particulas.length, media, limiteParticulas));
    somaDuracoes = 0;
    quadrosMedidos = 0;
  }
}

function desenhar(agora) {
  medirFluidez(agora);
  contexto.clearRect(0, 0, larguraTela, alturaTela);
  // As cores já estão nos dados da paleta: lê-las daqui evita pedir
  // os estilos calculados ao navegador 60 vezes por segundo
  const cores = PALETAS[escolhas.paleta].cores;

  for (const p of particulas) {
    // As partículas fogem de leve do cursor, como poeira ao vento
    const dx = p.x - rato.x;
    const dy = p.y - rato.y;
    const distancia = Math.hypot(dx, dy);
    if (distancia < 130 && distancia > 0) {
      p.vx += (dx / distancia) * 0.045;
      p.vy += (dy / distancia) * 0.045;
    }

    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.985; // atrito, para o movimento acalmar sozinho
    p.vy *= 0.985;

    // Saiu de um lado, volta pelo outro
    if (p.x < -10) p.x = larguraTela + 10;
    if (p.x > larguraTela + 10) p.x = -10;
    if (p.y < -10) p.y = alturaTela + 10;
    if (p.y > alturaTela + 10) p.y = -10;

    contexto.beginPath();
    contexto.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
    contexto.fillStyle = cores[p.tom];
    contexto.globalAlpha = 0.55;
    contexto.fill();
  }
  contexto.globalAlpha = 1;
  animacao = requestAnimationFrame(desenhar);
}

// Um clique empurra as partículas para fora, em onda
function onda(x, y) {
  for (const p of particulas) {
    const dx = p.x - x;
    const dy = p.y - y;
    const distancia = Math.max(Math.hypot(dx, dy), 1);
    const forca = Math.min(420 / distancia, 5);
    p.vx += (dx / distancia) * forca;
    p.vy += (dy / distancia) * forca;
  }
}

function iniciarParticulas() {
  if (animacao !== null) return;
  dimensionar();
  if (!particulas.length) ajustarParticulasPara(limiteParticulas);
  ultimoQuadro = null; // recomeça a medição, sem contar o tempo parado
  desenhar();
}

function pararParticulas() {
  if (animacao !== null) cancelAnimationFrame(animacao);
  animacao = null;
  ultimoQuadro = null;
  somaDuracoes = 0;
  quadrosMedidos = 0;
  contexto.clearRect(0, 0, larguraTela, alturaTela);
}

// Um só sítio decide ligar ou desligar, juntando todas as condições:
// interruptor da página, preferência do sistema e visibilidade
function sincronizarParticulas() {
  if (deveAnimar({
    movimento: escolhas.movimento,
    movimentoReduzido,
    paginaVisivel,
    fundoVisivel,
  })) {
    iniciarParticulas();
  } else {
    pararParticulas();
  }
}

// Redimensionar dispara dezenas de eventos seguidos ao arrastar a janela:
// espera a poeira assentar antes de redimensionar o canvas
let temporizadorResize = null;
addEventListener("resize", () => {
  clearTimeout(temporizadorResize);
  temporizadorResize = setTimeout(() => {
    dimensionar();
    if (particulas.length) {
      ajustarParticulasPara(Math.min(particulas.length, limiteParticulas));
    }
    if (animacao === null) sincronizarParticulas();
  }, 150);
});
// passive: estes ouvintes nunca travam o scroll, e o navegador agradece
addEventListener("pointermove", (evento) => { rato.x = evento.clientX; rato.y = evento.clientY; }, { passive: true });
addEventListener("pointerdown", (evento) => onda(evento.clientX, evento.clientY), { passive: true });

// Aba escondida ou janela minimizada: pausa, e retoma ao voltar
if (typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", () => {
    paginaVisivel = !document.hidden;
    sincronizarParticulas();
  });
}

// Fundo fora do ecrã (ou escondido por cores forçadas): também pausa
if (typeof IntersectionObserver === "function") {
  const observador = new IntersectionObserver((entradas) => {
    fundoVisivel = entradas.some((entrada) => entrada.isIntersecting);
    sincronizarParticulas();
  });
  observador.observe(canvas);
}

/* ---------- Arranque ---------- */

montarOpcoes();
ligarControles();
aplicar();
desenharGaleria();

// Chegou por um link partilhado? Avisa, para a pessoa saber de onde veio o design
if (Object.keys(lerEscolhasDaUrl()).length) {
  avisar("Design carregado a partir do link partilhado. Mexa à vontade!");
}

// Quem pediu menos movimento no sistema começa com as partículas paradas.
// Se a preferência mudar com a página aberta, as partículas obedecem na hora.
const consultaCalma = matchMedia("(prefers-reduced-motion: reduce)");
movimentoReduzido = consultaCalma.matches;
paginaVisivel = typeof document.hidden === "boolean" ? !document.hidden : true;
sincronizarParticulas();
if (typeof consultaCalma.addEventListener === "function") {
  consultaCalma.addEventListener("change", (evento) => {
    movimentoReduzido = evento.matches;
    sincronizarParticulas();
    if (evento.matches) {
      avisar("Movimento reduzido detetado: partículas paradas.");
    }
  });
}
