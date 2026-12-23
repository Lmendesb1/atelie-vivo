/*
  Ateliê Vivo — comportamento e interação
  Criador: Lucas Mendes (webdesigner e desenvolvedor front-end, Braga)
  Início do projeto: 23/12/2026
  JavaScript puro, sem bibliotecas e sem chamadas externas.
  As escolhas do visitante ficam guardadas no navegador (localStorage),
  então o design continua do jeito que ele deixou quando voltar.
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
];

// Só fontes do sistema: o projeto funciona offline e sem custos
const TIPOGRAFIAS = [
  { nome: "Moderna", titulo: '"Segoe UI", system-ui, sans-serif', peso: 800, espaco: "-0.02em" },
  { nome: "Editorial", titulo: 'Georgia, "Times New Roman", serif', peso: 700, espaco: "0" },
  { nome: "Terminal", titulo: '"Cascadia Code", Consolas, monospace', peso: 700, espaco: "-0.04em" },
  { nome: "Suave", titulo: '"Trebuchet MS", Verdana, sans-serif', peso: 700, espaco: "0.01em" },
];

const PADRAO = { paleta: 0, tipografia: 0, cantos: 24, respiro: 28, movimento: true };
const CHAVE = "atelie-vivo-escolhas";

/* ---------- Estado ---------- */

function carregarEscolhas() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE));
    return { ...PADRAO, ...guardado };
  } catch {
    return { ...PADRAO };
  }
}

let escolhas = carregarEscolhas();
const raiz = document.documentElement;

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

  guardar();
}

/* ---------- Montar os botões de opção ---------- */

function montarOpcoes() {
  const caixaPaletas = document.getElementById("paletas");
  PALETAS.forEach((paleta, i) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "opcao";
    const amostras = [paleta.cores.destaque, paleta.cores.destaque2, paleta.cores.superficie]
      .map((cor) => `<i style="background:${cor}"></i>`).join("");
    botao.innerHTML = `<span class="amostra" aria-hidden="true">${amostras}</span>${paleta.nome}`;
    botao.addEventListener("click", () => { escolhas.paleta = i; aplicar(); });
    caixaPaletas.appendChild(botao);
  });

  const caixaTipos = document.getElementById("tipografias");
  TIPOGRAFIAS.forEach((tipo, i) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "opcao";
    botao.textContent = tipo.nome;
    botao.style.fontFamily = tipo.titulo;
    botao.addEventListener("click", () => { escolhas.tipografia = i; aplicar(); });
    caixaTipos.appendChild(botao);
  });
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
  document.getElementById("movimento").addEventListener("change", (evento) => {
    escolhas.movimento = evento.target.checked;
    aplicar();
    if (escolhas.movimento) iniciarParticulas(); else pararParticulas();
  });

  // Combinação aleatória, para quem quer ser surpreendido
  document.getElementById("botao-surpresa").addEventListener("click", () => {
    escolhas.paleta = Math.floor(Math.random() * PALETAS.length);
    escolhas.tipografia = Math.floor(Math.random() * TIPOGRAFIAS.length);
    escolhas.cantos = Math.floor(Math.random() * 25) * 2;
    escolhas.respiro = 12 + Math.floor(Math.random() * 23) * 2;
    aplicar();
    avisar("Nova combinação gerada. Gostou?");
    onda(innerWidth / 2, innerHeight / 2);
  });

  document.getElementById("repor").addEventListener("click", () => {
    escolhas = { ...PADRAO };
    aplicar();
    avisar("Design reposto para o padrão.");
  });

  document.getElementById("copiar-css").addEventListener("click", copiarTokens);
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

/* ---------- Partículas do fundo ---------- */

const canvas = document.getElementById("fundo");
const contexto = canvas.getContext("2d");
let particulas = [];
let animacao = null;
const rato = { x: -9999, y: -9999 };

function dimensionar() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}

// Quantidade proporcional à tela, com teto para não pesar no telemóvel
function criarParticulas() {
  const total = Math.min(110, Math.floor((innerWidth * innerHeight) / 16000));
  particulas = Array.from({ length: total }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    raio: 1 + Math.random() * 2.2,
    tom: Math.random() < 0.5 ? "--destaque" : "--destaque-2",
  }));
}

function desenhar() {
  contexto.clearRect(0, 0, canvas.width, canvas.height);
  const cores = {
    "--destaque": getComputedStyle(raiz).getPropertyValue("--destaque").trim(),
    "--destaque-2": getComputedStyle(raiz).getPropertyValue("--destaque-2").trim(),
  };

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
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;
    if (p.y < -10) p.y = canvas.height + 10;
    if (p.y > canvas.height + 10) p.y = -10;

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
  if (!particulas.length) criarParticulas();
  desenhar();
}

function pararParticulas() {
  if (animacao !== null) cancelAnimationFrame(animacao);
  animacao = null;
  contexto.clearRect(0, 0, canvas.width, canvas.height);
}

addEventListener("resize", () => { dimensionar(); criarParticulas(); });
addEventListener("pointermove", (evento) => { rato.x = evento.clientX; rato.y = evento.clientY; });
addEventListener("pointerdown", (evento) => onda(evento.clientX, evento.clientY));

/* ---------- Arranque ---------- */

montarOpcoes();
ligarControles();
aplicar();

// Quem pediu menos movimento no sistema começa com as partículas paradas
const prefereCalma = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (escolhas.movimento && !prefereCalma) iniciarParticulas();
