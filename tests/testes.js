/*
  Ateliê Vivo — testes das funções puras
  Criador: Lucas Mendes (webdesigner e desenvolvedor front-end, Braga)
  Início do projeto: 23/12/2026
  Como correr: node --test tests/testes.js
  Sem bibliotecas: usa o test runner que já vem com o Node.
*/

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

/* O app.js foi feito para o navegador e mexe no DOM ao arrancar.
   Para testar só a lógica, damos-lhe um navegador fingido, bem
   simples: elementos que aceitam tudo e não desenham nada. */
class ElementoFalso {
  constructor() {
    this.children = [];
    this.style = { setProperty() {} };
    this.dataset = {};
    this.textContent = "";
    this.innerHTML = "";
    this.hidden = false;
  }
  appendChild(filho) { this.children.push(filho); return filho; }
  append(...filhos) { this.children.push(...filhos); }
  addEventListener() {}
  setAttribute() {}
  getContext() {
    return { clearRect() {}, beginPath() {}, arc() {}, fill() {} };
  }
}

function carregarApp() {
  const elementos = new Map();
  const documento = {
    documentElement: new ElementoFalso(),
    getElementById(id) {
      if (!elementos.has(id)) elementos.set(id, new ElementoFalso());
      return elementos.get(id);
    },
    querySelectorAll: () => [],
    createElement: () => new ElementoFalso(),
  };
  const contexto = vm.createContext({
    document: documento,
    localStorage: { getItem: () => null, setItem() {} },
    location: { search: "", pathname: "/index.html", hash: "", href: "http://localhost/" },
    history: { replaceState() {} },
    matchMedia: () => ({ matches: true }), // sem partículas nos testes
    addEventListener() {},
    getComputedStyle: () => ({ getPropertyValue: () => "#ffffff" }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    innerWidth: 1200,
    innerHeight: 800,
    URLSearchParams,
    console,
  });

  const codigo = fs.readFileSync(path.join(__dirname, "..", "assets", "js", "app.js"), "utf8");
  // A última linha devolve as funções puras para os testes as usarem
  const devolver = "\n;({ PALETAS, TIPOGRAFIAS, MAXIMO_GALERIA, numeroEntre," +
    " escolhasValidas, razaoDeContraste, nivelDeContraste, mesmaCombinacao," +
    " galeriaValida, adicionarCombinacao, nomeDaCombinacao, quebrarLinhas," +
    " proximoIndice, acaoDoAtalho, descricaoDoDesign, indiceAposTecla," +
    " quantidadeDeParticulas, ajustarQuantidade, deveAnimar," +
    " MINIMO_PARTICULAS, MAXIMO_PARTICULAS });";
  return vm.runInContext(codigo + devolver, contexto);
}

const app = carregarApp();

/* ---------- Dados: paletas e tipografias ---------- */

test("há 8 paletas e 6 tipografias, sem nomes repetidos", () => {
  assert.equal(app.PALETAS.length, 8);
  assert.equal(app.TIPOGRAFIAS.length, 6);
  assert.equal(new Set(app.PALETAS.map((p) => p.nome)).size, 8);
  assert.equal(new Set(app.TIPOGRAFIAS.map((t) => t.nome)).size, 6);
});

test("todas as cores das paletas são hexadecimais válidos", () => {
  for (const paleta of app.PALETAS) {
    for (const cor of Object.values(paleta.cores)) {
      assert.match(cor, /^#[0-9a-f]{6}$/i, `${paleta.nome}: ${cor}`);
    }
  }
});

test("o texto principal de cada paleta atinge o nível AAA", () => {
  for (const paleta of app.PALETAS) {
    const razao = app.razaoDeContraste(paleta.cores.texto, paleta.cores.superficie);
    assert.ok(razao >= 7, `${paleta.nome}: ${razao.toFixed(2)}:1`);
  }
});

test("o texto suave de cada paleta atinge pelo menos o nível AA", () => {
  for (const paleta of app.PALETAS) {
    const razao = app.razaoDeContraste(paleta.cores.textoSuave, paleta.cores.superficie);
    assert.ok(razao >= 4.5, `${paleta.nome}: ${razao.toFixed(2)}:1`);
  }
});

/* ---------- Validação das escolhas ---------- */

test("numeroEntre arredonda, limita e usa o padrão quando o valor é lixo", () => {
  assert.equal(app.numeroEntre("32.6", 0, 48, 24), 33);
  assert.equal(app.numeroEntre(999, 0, 48, 24), 48);
  assert.equal(app.numeroEntre(-5, 0, 48, 24), 0);
  assert.equal(app.numeroEntre("abc", 0, 48, 24), 24);
});

test("escolhasValidas limita índices aos dados que existem", () => {
  const escolhas = app.escolhasValidas({ paleta: 99, tipografia: -1, cantos: 100, respiro: 1 });
  assert.equal(escolhas.paleta, app.PALETAS.length - 1);
  assert.equal(escolhas.tipografia, 0);
  assert.equal(escolhas.cantos, 48);
  assert.equal(escolhas.respiro, 12);
});

test("escolhasValidas aceita movimento como booleano ou texto da URL", () => {
  assert.equal(app.escolhasValidas({ movimento: "1" }).movimento, true);
  assert.equal(app.escolhasValidas({ movimento: "0" }).movimento, false);
  assert.equal(app.escolhasValidas({}).movimento, true); // padrão
});

/* ---------- Contraste WCAG ---------- */

test("preto sobre branco dá 21:1 e a razão é simétrica", () => {
  assert.ok(Math.abs(app.razaoDeContraste("#000000", "#ffffff") - 21) < 0.01);
  const ida = app.razaoDeContraste("#ffb454", "#0e1220");
  const volta = app.razaoDeContraste("#0e1220", "#ffb454");
  assert.equal(ida, volta);
});

test("nivelDeContraste respeita os limiares da WCAG", () => {
  assert.equal(app.nivelDeContraste(7), "AAA");
  assert.equal(app.nivelDeContraste(4.5), "AA");
  assert.equal(app.nivelDeContraste(3), "AA só para texto grande");
  assert.equal(app.nivelDeContraste(2.9), "insuficiente");
});

/* ---------- Galeria de combinações ---------- */

const combinacao = { paleta: 5, tipografia: 4, cantos: 16, respiro: 32, movimento: true };

test("galeriaValida descarta lixo e combinações repetidas", () => {
  const limpa = app.galeriaValida([combinacao, combinacao, null, "lixo", 42]);
  assert.equal(limpa.length, 1);
  assert.deepEqual({ ...limpa[0] }, combinacao);
  assert.equal(app.galeriaValida("não é lista").length, 0);
});

test("adicionarCombinacao põe a mais recente primeiro e recusa repetidas", () => {
  const outra = { ...combinacao, cantos: 8 };
  const galeria = app.adicionarCombinacao([outra], combinacao);
  assert.equal(galeria.length, 2);
  assert.equal(galeria[0].cantos, 16);
  assert.equal(app.adicionarCombinacao(galeria, combinacao), null);
});

test("a galeria nunca passa do limite máximo", () => {
  let galeria = [];
  for (let cantos = 0; cantos <= 48; cantos += 2) {
    galeria = app.adicionarCombinacao(galeria, { ...combinacao, cantos }) || galeria;
  }
  assert.equal(galeria.length, app.MAXIMO_GALERIA);
});

test("nomeDaCombinacao junta os nomes da paleta e da tipografia", () => {
  assert.equal(app.nomeDaCombinacao(combinacao), "Oceano profundo · Impacto");
  assert.ok(app.mesmaCombinacao(combinacao, { ...combinacao }));
  assert.ok(!app.mesmaCombinacao(combinacao, { ...combinacao, respiro: 40 }));
});

/* ---------- Quebra de linhas do cartaz ---------- */

test("quebrarLinhas parte o texto sem perder palavras", () => {
  // Contexto fingido: cada letra "mede" 10px
  const contexto = { measureText: (texto) => ({ width: texto.length * 10 }) };
  const linhas = app.quebrarLinhas(contexto, "Design que respira bem", 110);
  assert.deepEqual([...linhas], ["Design que", "respira bem"]);
});

/* ---------- Modo apresentação e atalhos ---------- */

test("proximoIndice dá a volta nas pontas da lista", () => {
  assert.equal(app.proximoIndice(0, 8, 1), 1);
  assert.equal(app.proximoIndice(7, 8, 1), 0); // depois da última, a primeira
  assert.equal(app.proximoIndice(0, 8, -1), 7); // e ao contrário também
});

test("acaoDoAtalho traduz as teclas documentadas", () => {
  assert.equal(app.acaoDoAtalho("f"), "apresentacao");
  assert.equal(app.acaoDoAtalho("p"), "paleta-seguinte");
  assert.equal(app.acaoDoAtalho("P", { shift: true }), "paleta-anterior");
  assert.equal(app.acaoDoAtalho("t"), "tipografia-seguinte");
  assert.equal(app.acaoDoAtalho("ArrowRight"), "paleta-seguinte");
  assert.equal(app.acaoDoAtalho("ArrowUp"), "tipografia-anterior");
  assert.equal(app.acaoDoAtalho("Escape"), "sair-apresentacao");
  assert.equal(app.acaoDoAtalho("s"), "surpresa");
  assert.equal(app.acaoDoAtalho("g"), "guardar");
  assert.equal(app.acaoDoAtalho("e"), "exportar");
});

test("acaoDoAtalho ignora teclas com Ctrl/Cmd/Alt e teclas sem atalho", () => {
  // Ctrl+C é copiar do navegador, não o nosso atalho de copiar tokens
  assert.equal(app.acaoDoAtalho("c", { ctrl: true }), null);
  assert.equal(app.acaoDoAtalho("f", { meta: true }), null);
  assert.equal(app.acaoDoAtalho("p", { alt: true }), null);
  assert.equal(app.acaoDoAtalho("x"), null);
  assert.equal(app.acaoDoAtalho("1"), null);
});

/* ---------- Acessibilidade ---------- */

test("descricaoDoDesign resume o design em palavras para o leitor de ecrã", () => {
  const descricao = app.descricaoDoDesign(
    { paleta: 2, tipografia: 1, cantos: 32, respiro: 40, movimento: false });
  assert.equal(descricao,
    "Paleta Areia clara, tipografia Editorial, cantos de 32px, respiro de 40px, partículas desligadas.");
  assert.match(app.descricaoDoDesign(
    { paleta: 0, tipografia: 0, cantos: 24, respiro: 28, movimento: true }), /partículas ligadas/);
});

test("indiceAposTecla anda com as setas e dá a volta nas pontas", () => {
  assert.equal(app.indiceAposTecla(0, 8, "ArrowRight"), 1);
  assert.equal(app.indiceAposTecla(7, 8, "ArrowDown"), 0);
  assert.equal(app.indiceAposTecla(0, 8, "ArrowLeft"), 7);
  assert.equal(app.indiceAposTecla(3, 8, "ArrowUp"), 2);
});

test("indiceAposTecla salta com Home/End e ignora outras teclas", () => {
  assert.equal(app.indiceAposTecla(5, 8, "Home"), 0);
  assert.equal(app.indiceAposTecla(5, 8, "End"), 7);
  assert.equal(app.indiceAposTecla(5, 8, "Enter"), null);
  assert.equal(app.indiceAposTecla(5, 8, "Tab"), null); // Tab continua do navegador
});

/* ---------- Performance: partículas adaptativas ---------- */

test("quantidadeDeParticulas cresce com a tela e respeita o teto", () => {
  const telemovel = app.quantidadeDeParticulas(390, 844);
  const portatil = app.quantidadeDeParticulas(1366, 768);
  const monitorGrande = app.quantidadeDeParticulas(3840, 2160);
  assert.ok(telemovel < portatil);
  assert.equal(monitorGrande, app.MAXIMO_PARTICULAS);
  assert.ok(telemovel >= app.MINIMO_PARTICULAS);
  assert.equal(app.quantidadeDeParticulas(0, 0), 0);
});

test("aparelho fraco ou poupança de dados reduz as partículas", () => {
  const normal = app.quantidadeDeParticulas(1920, 1080);
  const fraco = app.quantidadeDeParticulas(1920, 1080, { nucleos: 2, memoria: 2 });
  const poupanca = app.quantidadeDeParticulas(1920, 1080, { poupancaDados: true });
  assert.ok(fraco < normal, `${fraco} devia ser menos que ${normal}`);
  assert.ok(poupanca < normal, `${poupanca} devia ser menos que ${normal}`);
});

test("ajustarQuantidade tira partículas quando os quadros demoram", () => {
  assert.equal(app.ajustarQuantidade(100, 30, 110), 75); // lento: -25%
  assert.equal(app.ajustarQuantidade(100, 18, 110), 100); // aceitável: fica
  assert.equal(app.ajustarQuantidade(50, 10, 110), 55); // com folga: +10%
  assert.equal(app.ajustarQuantidade(110, 10, 110), 110); // nunca passa o limite
  assert.equal(app.ajustarQuantidade(13, 40, 110),
    app.MINIMO_PARTICULAS); // nem desce abaixo do mínimo
});

test("deveAnimar pausa com aba escondida, fundo fora do ecrã ou movimento reduzido", () => {
  const ligado = { movimento: true, movimentoReduzido: false, paginaVisivel: true, fundoVisivel: true };
  assert.equal(app.deveAnimar(ligado), true);
  assert.equal(app.deveAnimar({ ...ligado, movimento: false }), false);
  assert.equal(app.deveAnimar({ ...ligado, movimentoReduzido: true }), false);
  assert.equal(app.deveAnimar({ ...ligado, paginaVisivel: false }), false);
  assert.equal(app.deveAnimar({ ...ligado, fundoVisivel: false }), false);
});
