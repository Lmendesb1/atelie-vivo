# Ateliê Vivo 🎨

> Um playground de design interativo: o visitante muda cores, tipografia e formas
> e vê o design nascer em tempo real — depois copia os tokens de CSS e usa onde quiser.

**Criador:** Lucas Mendes — webdesigner e desenvolvedor front-end, Braga 🇵🇹
**Início do projeto:** 23/12/2026
**Estado:** em desenvolvimento ativo, com evolução diária

## O que dá para fazer aqui

- 🎨 **8 paletas de cores** completas, incluindo temas claros e escuros
  (as mais recentes: Oceano profundo, Terracota quente e Lavanda calma)
- 🔤 **6 estilos de tipografia** usando só fontes do sistema (funciona offline)
- 📐 **Sliders de forma e ritmo** — cantos arredondados e espaçamento ao vivo
- ✨ **Fundo de partículas** em canvas que reage ao mouse, ao toque e a cliques
- 🎲 **Botão "Surpreenda-me"** que gera uma combinação nova de design
- 📋 **Copiar tokens de CSS** — o bloco `:root` pronto para colar em outro projeto
- 🖼️ **Exportar o cartaz em PNG** — imagem de 1200×1500 desenhada em canvas,
  com a paleta, a tipografia e os cantos escolhidos, pronta para partilhar
- 🔗 **Partilhar o design por link** — as escolhas vivem na URL
  (`?paleta=2&tipografia=1&cantos=32&respiro=40&movimento=1`); quem abre
  o link vê exatamente o mesmo design, e valores mexidos à mão são
  validados antes de serem aplicados
- ♿ **Verificador de contraste WCAG** — o painel calcula a razão de contraste
  do texto, do texto suave e do destaque da paleta atual (fórmula da luminância
  relativa, sem bibliotecas) e mostra o nível AA/AAA de cada par
- 🖼️ **Galeria de combinações** — guarde até 12 designs favoritos no navegador,
  cada cartão com as cores e os cantos da combinação, e aplique ou apague
  com um clique; combinações repetidas não entram duas vezes
- 🖥️ **Modo apresentação em tela cheia** — o cartaz fica sozinho e grande no
  ecrã, para mostrar o design a alguém sem distrações; se o navegador não
  deixar entrar em tela cheia, o modo funciona na mesma
- ⌨️ **Atalhos de teclado** — `F` apresenta, `P`/`T` trocam paleta e tipografia
  (com `Shift` para trás, ou as setas), `S` surpresa, `G` guardar,
  `M` partículas, `C` copiar CSS, `L` copiar link, `E` exportar PNG;
  atalhos com Ctrl/Cmd/Alt continuam a ser do navegador
- ♿ **Acessibilidade a sério** — link de salto para os controles, setas do
  teclado dentro dos grupos de paletas/tipografias (com `Home`/`End`), foco
  que entra e sai do modo apresentação sem se perder, alvos de toque de
  44px, suporte a cores forçadas e a `prefers-reduced-motion`, e cada
  mudança de design anunciada em palavras para leitores de ecrã
  (a descrição falada acompanha sempre o visual)
- ⚡ **Performance adaptativa** — a quantidade de partículas ajusta-se ao
  tamanho da tela, à força do aparelho (núcleos/memória, poupança de dados)
  e à fluidez real dos quadros; a animação pausa sozinha quando a aba está
  escondida ou o fundo sai do ecrã, e o canvas desenha numa resolução
  limitada em ecrãs muito densos, para não gastar bateria à toa
- 💾 **Memória local** — as escolhas ficam guardadas no navegador do visitante
- 🧪 **Testes automatizados** das funções puras (validação, contraste WCAG,
  galeria, quebra de linhas, atalhos, acessibilidade e performance),
  sem bibliotecas: `node --test tests/testes.js` (24 testes)

## Como usar

Não precisa instalar nada nem de servidor: baixe o projeto e abra o `index.html`
no navegador. Também pode ser publicado gratuitamente no GitHub Pages.

```bash
git clone https://github.com/Lmendesb1/atelie-vivo.git
cd atelie-vivo
# abra o index.html no navegador — é só isso
```

## Tecnologias

- **HTML5** semântico e acessível (link de salto, marcos nomeados,
  `aria-pressed`, foco visível, `prefers-reduced-motion`, cores forçadas)
- **CSS3** com variáveis (design tokens), `color-mix()` e layout em grid responsivo
- **JavaScript puro** — sem frameworks, sem bibliotecas, sem APIs externas, sem custos

## Como o projeto está organizado

```
atelie-vivo/
├── index.html          → estrutura da página
├── assets/
│   ├── css/style.css   → o visual inteiro nasce de variáveis de CSS
│   └── js/app.js       → controles, estado e partículas do fundo
├── tests/
│   └── testes.js       → testes das funções puras (node --test)
└── README.md
```

A ideia central: o JavaScript nunca mexe no visual diretamente. Ele só troca os
valores das variáveis de CSS (`--destaque`, `--cantos`, `--respiro`...) e o design
inteiro acompanha. É assim que sistemas de design profissionais funcionam.

## Roteiro de evolução

Este projeto cresce um pouco todos os dias. Próximos passos planejados:

- [x] Exportar o cartaz como imagem PNG
- [x] Compartilhar o design por link (escolhas na URL)
- [x] Verificador de contraste (acessibilidade) das paletas
- [x] Galeria de combinações salvas pelo visitante
- [x] Novas paletas e tipografias, com testes das funções puras
- [x] Modo de apresentação em tela cheia, com atalhos de teclado
- [x] Acessibilidade: navegação por teclado, foco e leitores de ecrã
- [x] Performance: partículas adaptativas e pausa fora do ecrã
- [ ] Publicar no GitHub Pages com domínio próprio

## Sobre o autor

Sou o **Lucas Mendes**, webdesigner e desenvolvedor front-end em Braga, Portugal,
e professor de programação. Este projeto faz parte do meu portfólio público —
cada commit conta um passo da construção.

- GitHub: [@Lmendesb1](https://github.com/Lmendesb1)
- Site: [lucasmendes.pt](https://lucasmendes.pt)
- Instagram: [@lucasmendes.pt](https://www.instagram.com/lucasmendes.pt)

---

Feito com HTML, CSS e JavaScript puro. Sem pressa, um dia de cada vez. 🌱
