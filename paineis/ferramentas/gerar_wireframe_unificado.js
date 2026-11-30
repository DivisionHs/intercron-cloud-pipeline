// Gera o wireframe do painel unificado (Desempenho das Redes + Campanha de Vendas + Informativo Socios).
// Uso: node gerar_wireframe_unificado.js <saida.pptx>
const pptxgen = require("pptxgenjs");
const SKILL = "C:/Users/davih/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/47783398-ff16-4739-a747-b6e35e6c8906/1f2da017-cbc1-4f4e-b4a4-02697f51dfc5/skills/pptx";
const { applyTheme } = require(SKILL + "/scripts/apply_theme.js");

const SAIDA = process.argv[2] || "wireframe.pptx";

const THEME = {
  name: "Intercron Wireframe",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0F172A", lt1: "FFFFFF", dk2: "0F2A43", lt2: "F1F5F9",
    accent1: "2563EB", accent2: "0F766E", accent3: "6D28D9", accent4: "C2410C",
    accent5: "64748B", accent6: "16A34A", hlink: "2563EB", folHlink: "6D28D9",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Painel unificado: wireframe v1";
pres.author = "Nexus Intelligence";

const C = pres.SchemeColor;
const NAVY = "0F2A43", BLUE = "2563EB", INK = "0F172A", MUTED = "475569";
const TAGS = {
  Redes: "0F766E", Campanha: "1D4ED8", "Sócios": "6D28D9", Novo: "C2410C",
};
const TAGW = { Redes: 0.52, Campanha: 0.82, "Sócios": 0.6, Novo: 0.5 };

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "CAPA",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.2, w: 11.7, h: 1.5, fontSize: 44, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 1.5, fontSize: 20, color: "CADCFC", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTEUDO",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 12.3, h: 0.8, fontSize: 30, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Intercron | Painel unificado | Wireframe v1 | 23/11/2026", options: { x: 0.5, y: 7.05, w: 9, h: 0.3, fontSize: 10, color: "64748B", margin: 0 } } },
  ],
  slideNumber: { x: 12.3, y: 7.05, w: 0.6, h: 0.3, fontSize: 10, color: "64748B", align: "right" },
});

// ---------- helpers ----------
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: "Calibri" }, o));
const R = (s, o) => s.addShape(pres.ShapeType.rect, o);

function tag(s, nome, x, y) {
  const w = TAGW[nome];
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.22, fill: { color: TAGS[nome] }, line: { color: TAGS[nome], width: 0.5 }, rectRadius: 0.11 });
  T(s, nome, { x, y, w, h: 0.22, fontSize: 10, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
}

function legenda(s, x, y) {
  T(s, "Origem:", { x, y, w: 0.65, h: 0.22, fontSize: 10, color: MUTED, valign: "middle" });
  let cx = x + 0.7;
  ["Redes", "Campanha", "Sócios", "Novo"].forEach((n) => { tag(s, n, cx, y); cx += TAGW[n] + 0.08; });
}

function chips(s, x, y, ativo, larguras, limpar) {
  const nomes = ["Período: 2026 ▾", "Rede: Todas ▾", "Campanha: Todas ▾", "Grupo: Todos ▾"];
  let cx = x;
  const pos = [];
  nomes.forEach((n, i) => {
    const w = larguras[i];
    const on = i === ativo;
    s.addShape(pres.ShapeType.roundRect, { x: cx, y, w, h: 0.31, fill: { color: on ? BLUE : "FFFFFF" }, line: { color: on ? BLUE : "CBD5E1", width: 1 }, rectRadius: 0.08 });
    T(s, n, { x: cx, y, w, h: 0.31, fontSize: 10, color: on ? "FFFFFF" : INK, bold: on, align: "center", valign: "middle" });
    pos.push({ x: cx, w });
    cx += w + 0.1;
  });
  if (limpar) T(s, "Limpar", { x: cx + 0.1, y, w: 0.8, h: 0.31, fontSize: 10, color: BLUE, bold: true, valign: "middle" });
  return pos;
}

const NAV = ["Visão geral", "Desempenho das redes", "Campanha de vendas", "Tendência e projeção", "Lojas", "Share e mercado"];

// Desenha o "app": menu lateral + barra de filtros. Devolve a area de conteudo.
function shell(s, ativo, fx, fy, fw, fh) {
  const navW = 1.7;
  R(s, { x: fx, y: fy, w: fw, h: fh, fill: { color: "FFFFFF" }, line: { color: "94A3B8", width: 1 } });
  R(s, { x: fx, y: fy, w: navW, h: fh, fill: { color: NAVY }, line: { color: NAVY, width: 0.5 } });
  T(s, "INTERCRON", { x: fx + 0.15, y: fy + 0.12, w: navW - 0.3, h: 0.2, fontSize: 10, bold: true, color: "FFFFFF" });
  T(s, "Painel de vendas", { x: fx + 0.15, y: fy + 0.32, w: navW - 0.3, h: 0.2, fontSize: 10, color: "CADCFC" });
  NAV.forEach((n, i) => {
    const iy = fy + 0.7 + i * 0.42;
    const on = i === ativo;
    if (on) s.addShape(pres.ShapeType.roundRect, { x: fx + 0.08, y: iy, w: navW - 0.16, h: 0.36, fill: { color: BLUE }, line: { color: BLUE, width: 0.5 }, rectRadius: 0.06 });
    T(s, n, { x: fx + 0.18, y: iy, w: navW - 0.3, h: 0.36, fontSize: 10, bold: on, color: on ? "FFFFFF" : "CADCFC", valign: "middle" });
  });
  T(s, "‹ Recolher menu", { x: fx + 0.15, y: fy + fh - 0.35, w: navW - 0.3, h: 0.2, fontSize: 10, color: "CADCFC" });
  R(s, { x: fx + navW, y: fy, w: fw - navW, h: 0.55, fill: { color: "F1F5F9" }, line: { color: "F1F5F9", width: 0.5 } });
  chips(s, fx + navW + 0.15, fy + 0.12, -1, [1.35, 1.3, 1.5, 1.3], false);
  T(s, "Limpar", { x: fx + navW + 6.1, y: fy + 0.12, w: 0.8, h: 0.31, fontSize: 10, color: BLUE, bold: true, valign: "middle" });
  return { x: fx + navW + 0.15, y: fy + 0.7, w: fw - navW - 0.3, h: fh - 0.85 };
}

// Bloco do wireframe. viz: kpi|bars|table|ranking|donut|heat|thermo|buttons|none
function blk(s, x, y, w, h, label, origem, sub, viz, pend) {
  R(s, { x, y, w, h, fill: { color: pend ? "FFFFFF" : "F1F5F9" }, line: { color: pend ? "94A3B8" : "CBD5E1", width: 1, dashType: pend ? "dash" : "solid" } });
  T(s, label, { x: x + 0.1, y: y + 0.07, w: w - 0.2, h: 0.22, fontSize: 10.5, bold: true, color: NAVY, valign: "top" });
  if (sub) T(s, sub, { x: x + 0.1, y: y + 0.29, w: w - 0.2, h: 0.4, fontSize: 10, color: MUTED, valign: "top" });
  tag(s, origem, x + w - TAGW[origem] - 0.08, y + h - 0.3);
  const ax = x + 0.1, ay = y + 0.68, aw = w - 0.2, ah = h - 0.68 - 0.32;
  if (!viz || viz === "none" || ah < 0.28) return;
  const G1 = "CBD5E1", G2 = "94A3B8";
  if (viz === "bars") {
    const alt = [0.5, 0.7, 0.6, 0.9, 0.8, 0.45];
    const n = alt.length, bw = aw / (n * 2.3);
    alt.forEach((a, i) => {
      const bx = ax + i * (aw / n);
      R(s, { x: bx, y: ay + ah - ah * a, w: bw, h: ah * a, fill: { color: G2 }, line: { color: G2, width: 0.25 } });
      R(s, { x: bx + bw + 0.03, y: ay + ah - ah * a * 0.8, w: bw, h: ah * a * 0.8, fill: { color: G1 }, line: { color: G1, width: 0.25 } });
    });
  } else if (viz === "table") {
    R(s, { x: ax, y: ay, w: aw, h: 0.14, fill: { color: G2 }, line: { color: G2, width: 0.25 } });
    const k = Math.max(1, Math.min(4, Math.floor((ah - 0.17) / 0.18)));
    for (let i = 0; i < k; i++) R(s, { x: ax, y: ay + 0.17 + i * 0.18, w: aw, h: 0.13, fill: { color: "FFFFFF" }, line: { color: "E2E8F0", width: 0.5 } });
  } else if (viz === "ranking") {
    const k = Math.min(4, Math.floor(ah / 0.24));
    for (let i = 0; i < k; i++) {
      R(s, { x: ax, y: ay + i * 0.24, w: 0.55, h: 0.1, fill: { color: G1 }, line: { color: G1, width: 0.25 } });
      R(s, { x: ax + 0.65, y: ay + i * 0.24, w: (aw - 0.65) * (1 - i * 0.2), h: 0.1, fill: { color: G2 }, line: { color: G2, width: 0.25 } });
    }
  } else if (viz === "donut") {
    const d = Math.min(ah, aw * 0.5);
    s.addShape(pres.ShapeType.donut, { x: ax, y: ay, w: d, h: d, fill: { color: G2 }, line: { color: G2, width: 0.25 } });
    const nl = Math.max(1, Math.min(3, Math.floor(d / 0.2)));
    for (let i = 0; i < nl; i++) R(s, { x: ax + d + 0.15, y: ay + 0.04 + i * 0.18, w: Math.max(0.3, aw - d - 0.2), h: 0.1, fill: { color: G1 }, line: { color: G1, width: 0.25 } });
  } else if (viz === "heat") {
    const cols = 8, rows = Math.min(4, Math.floor(ah / 0.22));
    const tints = ["E2E8F0", "CBD5E1", "94A3B8", "64748B"];
    const cw = (aw - (cols - 1) * 0.04) / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) R(s, { x: ax + c * (cw + 0.04), y: ay + r * 0.22, w: cw, h: 0.18, fill: { color: tints[(r * 3 + c * 2) % 4] }, line: { color: "FFFFFF", width: 0.25 } });
  } else if (viz === "thermo") {
    const cw = aw / 3;
    ["EF4444", "F59E0B", "22C55E"].forEach((col, i) => R(s, { x: ax + i * cw, y: ay + 0.05, w: cw, h: 0.14, fill: { color: col }, line: { color: col, width: 0.25 } }));
  } else if (viz === "buttons") {
    // usado em blocos baixos: botoes na linha do rotulo
  }
}

function botoesGrupo(s, x, y, w) {
  const bw = (w - 7 * 0.08) / 8;
  for (let i = 0; i < 8; i++) {
    R(s, { x: x + i * (bw + 0.08), y, w: bw, h: 0.26, fill: { color: "FFFFFF" }, line: { color: "94A3B8", width: 1 } });
    T(s, "G" + (i + 1), { x: x + i * (bw + 0.08), y, w: bw, h: 0.26, fontSize: 10, color: INK, align: "center", valign: "middle" });
  }
}

// Painel de texto a direita das paginas
function painel(s, responde, origem, muda, validar) {
  const runs = [];
  const sec = (t, txt, last) => {
    runs.push({ text: t, options: { bold: true, fontSize: 12, color: BLUE, breakLine: true } });
    runs.push({ text: txt, options: { fontSize: 12, color: INK, breakLine: !last, paraSpaceAfter: 9 } });
  };
  sec("O que responde", responde);
  sec("De onde vem", origem);
  sec("O que muda", muda);
  sec("A validar", validar, true);
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 4.95, valign: "top", fontSize: 12 });
  legenda(s, 9.5, 6.55);
}

function paginaSlide(titulo, ativo, desenhar, texto) {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText(titulo, { placeholder: "title" });
  const a = shell(s, ativo, 0.5, 1.3, 8.7, 5.55);
  desenhar(s, a);
  painel(s, texto[0], texto[1], texto[2], texto[3]);
  return s;
}

function tabela(s, cabecalho, linhas, colW, rowH, opt) {
  const head = cabecalho.map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: NAVY }, fontSize: 12 } }));
  const body = linhas.map((l, i) => l.map((t, j) => ({ text: t, options: { fontSize: 12, color: INK, bold: j === 0, fill: { color: i % 2 ? "F8FAFC" : "FFFFFF" } } })));
  s.addTable([head].concat(body), Object.assign({
    x: 0.5, y: 1.35, w: colW.reduce((a, b) => a + b, 0), colW, rowH, fontFace: "Calibri", valign: "middle",
    border: { type: "solid", pt: 0.5, color: "CBD5E1" }, margin: [0.04, 0.1, 0.04, 0.1],
  }, opt || {}));
}

// ================= SLIDES =================
// 1 Capa
{
  const s = pres.addSlide({ masterName: "CAPA" });
  s.addText("Painel unificado de vendas das redes", { placeholder: "title" });
  s.addText([
    { text: "Wireframe v1: Desempenho das Redes, Campanha de Vendas e Informativo Sócios em um só painel", options: { breakLine: true } },
    { text: "23/11/2026 | rascunho para ajuste", options: { fontSize: 16, color: "94A3B8" } },
  ], { placeholder: "body" });
}

// 2 O que o raio-x mostrou
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("O que os painéis atuais mostraram", { placeholder: "title" });
  tabela(s, ["Achado nos painéis atuais", "Onde", "No painel unificado"], [
    ["Cartão de atingimento (62,27%) e tabela (64,28%) usam metas de redes diferentes", "Campanha", "Uma regra de redes para todos os visuais"],
    ["Gráfico mensal soma o mesmo mês de anos diferentes", "Campanha", "Linha do tempo por ano e mês"],
    ["Real/Projetado de agosto a dezembro é a própria meta (projeção presa em julho)", "Redes", "Projeção a partir do último mês fechado"],
    ["Dois \"anos anteriores\" (2024 e 2025) na mesma tabela", "Redes e Campanha", "Mesmo mês do ano anterior, só meses fechados"],
    ["Mês parcial aparece como fechado (45,6% e -54,4%)", "Redes", "Mês parcial marcado e fora das variações"],
    ["Tendência menor que o real quando o período é longo", "Sócios", "Tendência só para o mês aberto"],
    ["Filtros diferentes e em lugares diferentes em cada página", "Todos", "Uma barra de filtros no topo e menu lateral"],
  ], [6.2, 2.0, 4.13], [0.42, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62]);
  T(s, "Conferido nos prints de 23/11 e nas fórmulas dos painéis. Detalhes nas notas de raio-x do vault.", { x: 0.5, y: 6.55, w: 12.3, h: 0.3, fontSize: 12, color: MUTED });
}

// 3 Estrutura
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("A estrutura: menu lateral e barra de filtros", { placeholder: "title" });
  const a = shell(s, 0, 0.5, 1.3, 8.7, 5.55);
  // chips aplicados + grade
  const cp = { x: a.x, y: a.y };
  ["Rede: Indiana ✕", "Mês: Novembro (parcial) ✕"].forEach((t, i) => {
    const w = i ? 2.1 : 1.5;
    const cx = a.x + (i ? 1.6 : 0);
    s.addShape(pres.ShapeType.roundRect, { x: cx, y: a.y, w, h: 0.27, fill: { color: "DBEAFE" }, line: { color: "93C5FD", width: 1 }, rectRadius: 0.08 });
    T(s, t, { x: cx, y: a.y, w, h: 0.27, fontSize: 10, color: NAVY, align: "center", valign: "middle" });
  });
  blk(s, a.x, a.y + 0.4, a.w, 0.95, "Cartões de indicadores", "Novo", "Atingimento, venda, meta e variação", "none");
  blk(s, a.x, a.y + 1.47, a.w, 1.5, "Gráficos", "Novo", "Evolução e peso das redes", "bars");
  blk(s, a.x, a.y + 3.09, a.w, 1.61, "Tabelas", "Novo", "Detalhe por rede, mês ou loja", "table");
  const mk = (n, x, y) => {
    s.addShape(pres.ShapeType.ellipse, { x, y, w: 0.34, h: 0.34, fill: { color: "C2410C" }, line: { color: "FFFFFF", width: 1.5 } });
    T(s, String(n), { x, y, w: 0.34, h: 0.34, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  };
  mk(1, 0.1, 1.3 + 1.6);
  mk(2, 0.5 + 1.7 + 2.9, 1.3 - 0.2);
  mk(3, a.x - 0.17, a.y - 0.03);
  mk(4, 0.5 + 8.7 - 0.17, 1.3 + 3.2);
  const runs = [];
  const item = (n, t, d) => {
    runs.push({ text: n + ". " + t, options: { bold: true, fontSize: 12, color: BLUE, breakLine: true } });
    runs.push({ text: d, options: { fontSize: 12, color: INK, breakLine: true, paraSpaceAfter: 9 } });
  };
  item(1, "Menu lateral", "Seis páginas, página atual em destaque, pode ser recolhido.");
  item(2, "Barra de filtros", "Período, rede, campanha e grupo de lojas. Cada filtro é um botão que abre e fecha. Vale para o painel todo.");
  item(3, "Filtros aplicados", "Aparecem como etiquetas, com ✕ para tirar um e \"Limpar\" para todos. O mês parcial vem marcado.");
  item(4, "Área de conteúdo", "Cartões no topo, gráficos no meio e tabelas embaixo.");
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 5.0, valign: "top", fontSize: 12 });
  legenda(s, 9.5, 6.55);
}

// 4 Barra de filtros: fechada e aberta
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("A barra de filtros: fechada e aberta", { placeholder: "title" });
  T(s, "Fechada", { x: 0.5, y: 1.3, w: 3, h: 0.3, fontSize: 12, bold: true, color: NAVY });
  R(s, { x: 0.5, y: 1.65, w: 8.7, h: 0.55, fill: { color: "F1F5F9" }, line: { color: "CBD5E1", width: 1 } });
  chips(s, 0.65, 1.77, -1, [1.75, 1.6, 1.9, 1.6], true);
  T(s, "Aberta (exemplo: filtro de rede)", { x: 0.5, y: 2.5, w: 5, h: 0.3, fontSize: 12, bold: true, color: NAVY });
  R(s, { x: 0.5, y: 2.85, w: 8.7, h: 0.55, fill: { color: "F1F5F9" }, line: { color: "CBD5E1", width: 1 } });
  const pos = chips(s, 0.65, 2.97, 1, [1.75, 1.6, 1.9, 1.6], true);
  const px = pos[1].x, py = 3.45;
  R(s, { x: px, y: py, w: 2.7, h: 3.35, fill: { color: "FFFFFF" }, line: { color: "94A3B8", width: 1 } });
  ["Selecionar todas", "Drogal", "Indiana", "Redepharma", "Drogafarma", "Minas Brasil", "Farmácias São Paulo", "Droga Líder"].forEach((n, i) => {
    const iy = py + 0.12 + i * 0.3;
    R(s, { x: px + 0.15, y: iy + 0.04, w: 0.16, h: 0.16, fill: { color: i === 2 ? BLUE : "FFFFFF" }, line: { color: i === 2 ? BLUE : "94A3B8", width: 1 } });
    T(s, n, { x: px + 0.42, y: iy, w: 2.2, h: 0.24, fontSize: 11, color: INK, bold: i === 0, valign: "middle" });
  });
  s.addShape(pres.ShapeType.roundRect, { x: px + 0.15, y: py + 2.85, w: 1.1, h: 0.3, fill: { color: BLUE }, line: { color: BLUE, width: 1 }, rectRadius: 0.06 });
  T(s, "Aplicar", { x: px + 0.15, y: py + 2.85, w: 1.1, h: 0.3, fontSize: 11, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: px + 1.35, y: py + 2.85, w: 1.2, h: 0.3, fill: { color: "FFFFFF" }, line: { color: "94A3B8", width: 1 }, rectRadius: 0.06 });
  T(s, "Limpar", { x: px + 1.35, y: py + 2.85, w: 1.2, h: 0.3, fontSize: 11, color: INK, align: "center", valign: "middle" });
  T(s, "Filtros aplicados", { x: 5.6, y: 3.5, w: 3, h: 0.3, fontSize: 12, bold: true, color: NAVY });
  s.addShape(pres.ShapeType.roundRect, { x: 5.6, y: 3.85, w: 1.5, h: 0.27, fill: { color: "DBEAFE" }, line: { color: "93C5FD", width: 1 }, rectRadius: 0.08 });
  T(s, "Rede: Indiana ✕", { x: 5.6, y: 3.85, w: 1.5, h: 0.27, fontSize: 10, color: NAVY, align: "center", valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: 7.2, y: 3.85, w: 1.9, h: 0.27, fill: { color: "FEF3C7" }, line: { color: "FCD34D", width: 1 }, rectRadius: 0.08 });
  T(s, "Mês: Novembro (parcial)", { x: 7.2, y: 3.85, w: 1.9, h: 0.27, fontSize: 10, color: "78350F", align: "center", valign: "middle" });
  const runs = [];
  const pt = (t, last) => runs.push({ text: t, options: { bullet: true, fontSize: 12, color: INK, breakLine: !last, paraSpaceAfter: 9 } });
  runs.push({ text: "Como funciona", options: { bold: true, fontSize: 12, color: BLUE, breakLine: true } });
  pt("Um botão por filtro: abre ao clicar, fecha ao escolher ou clicar fora.");
  pt("Vale para todas as páginas. Campanha e Grupo só aparecem onde fazem sentido.");
  pt("As etiquetas mostram o que está ativo, com ✕ para tirar um.");
  pt("A lista de meses marca o mês parcial, que fica fora das variações.");
  pt("Rosário e Drogafuji seguem a regra de redes da base, não um filtro escondido na página.", true);
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 5.0, valign: "top", fontSize: 12 });
}

// 5 Mapa de paginas
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("As seis páginas e o que cada uma responde", { placeholder: "title" });
  tabela(s, ["Página", "Pergunta", "Vem de", "Situação"], [
    ["1. Visão geral", "Como estamos contra a meta e quem lidera?", "Campanha e Redes", "Base pronta (venda ponte)"],
    ["2. Desempenho das redes", "Quanto cada rede vendeu contra a meta e contra o ano anterior?", "Redes", "Base pronta; projeção a refazer"],
    ["3. Campanha de vendas", "Qual rede lidera o atingimento e como evolui por mês ou semana?", "Campanha", "Tabela de campanhas pronta"],
    ["4. Tendência e projeção", "Vamos fechar o mês na meta e contra o mesmo mês do ano anterior?", "Sócios e Redes", "Regra do mês aberto a confirmar"],
    ["5. Lojas", "Quais lojas mais vendem e quantas lojas ativas cada rede tem?", "Campanha e lojas da Receita", "Lojas prontas; venda por loja por mês aguarda as redes"],
    ["6. Share e mercado", "Qual a participação contra a meta de share e como cresce o mercado?", "Redes (página oculta)", "Aguarda a Intercron"],
  ], [2.5, 4.9, 2.4, 2.53], [0.42, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72]);
}

// 6 Pagina 1: Visao geral
paginaSlide("Página 1: Visão geral", 0, (s, a) => {
  const g = 0.12, cw = (a.w - 3 * g) / 4;
  blk(s, a.x, a.y, cw, 1.05, "Atingimento", "Campanha", "Real x Meta e status", "none");
  blk(s, a.x + (cw + g), a.y, cw, 1.05, "Venda real", "Redes", "Meses fechados", "none");
  blk(s, a.x + 2 * (cw + g), a.y, cw, 1.05, "Meta", "Campanha", "Mesmas redes da venda", "none");
  blk(s, a.x + 3 * (cw + g), a.y, cw, 1.05, "Ano anterior", "Novo", "Mesmo mês, meses fechados", "none");
  blk(s, a.x, a.y + 1.17, 3.2, 1.6, "Ranking das redes", "Campanha", "Top 3 com logo e lista das demais", "ranking");
  blk(s, a.x + 3.32, a.y + 1.17, a.w - 3.32, 1.6, "Venda real x meta por mês", "Campanha", "Linha do tempo, mês parcial marcado", "bars");
  blk(s, a.x, a.y + 2.89, a.w, 1.81, "Tabela por rede", "Redes", "Meta, Real, Diferença, % atingido, Variação, Média por loja", "table");
}, [
  "Como estamos contra a meta, quem lidera e onde está a diferença?",
  "Campanha de Vendas (status, ranking e tabela) e Desempenho das Redes (gráfico mensal e média por loja).",
  "Cartão e tabela usam as mesmas redes. Mês parcial marcado no gráfico. Variação contra o ano anterior só com meses fechados.",
  "Quais quatro indicadores abrem a página e se a abertura mostra ranking de redes ou de lojas.",
]);

// 7 Pagina 2: Desempenho das redes
paginaSlide("Página 2: Desempenho das redes", 1, (s, a) => {
  blk(s, a.x, a.y, 2.3, 1.55, "Venda 2025, Meta e Real", "Redes", "Barras do período", "bars");
  blk(s, a.x + 2.42, a.y, a.w - 2.42, 1.55, "Meta x Real por mês", "Redes", "Linha de variação e um cartão por mês", "bars");
  blk(s, a.x, a.y + 1.67, 2.3, 1.6, "Peso das redes", "Redes", "Donut e média mensal por loja", "donut");
  blk(s, a.x + 2.42, a.y + 1.67, a.w - 2.42, 1.6, "Tabela por rede", "Redes", "Meta, Real, Dif., %, Var., Ano ant., Méd. loja", "table");
  blk(s, a.x, a.y + 3.39, a.w, 1.31, "Tabela mensal", "Redes", "Venda 2024 e 2025, Meta, Real, Diferença, %, Variação, Ano anterior", "table");
}, [
  "Quanto cada rede vendeu contra a meta e contra o ano anterior, e quanto pesa no total?",
  "Página VENDAS (Marca Exclusiva - Redes): barras, linha mensal, donut, tabela por rede e tabela mensal.",
  "Um só \"ano anterior\". De agosto a dezembro a tabela mostra o real já lançado, e não a meta. O selo de variação passa a comparar o real.",
  "Se o ano anterior é 2025 e se a página oculta Duplicata de VENDAS pode ser descartada.",
]);

// 8 Pagina 3: Campanha de vendas
paginaSlide("Página 3: Campanha de vendas", 2, (s, a) => {
  const cw = (a.w - 2.0 - 3 * 0.12) / 3;
  blk(s, a.x, a.y, 2.0, 1.2, "Status da meta", "Campanha", "Termômetro", "thermo");
  ["1º lugar", "2º lugar", "3º lugar"].forEach((t, i) => blk(s, a.x + 2.12 + i * (cw + 0.12), a.y, cw, 1.2, t, "Campanha", "Logo e % atingido", "none"));
  blk(s, a.x, a.y + 1.32, a.w, 1.55, "Tabela por rede", "Campanha", "Meta, Real, Diferença, % Real x Meta, Variação, Média por loja", "table");
  blk(s, a.x, a.y + 2.99, a.w, 1.71, "Meta x Real x % por período", "Campanha", "Botões Mês e Semana, linha do tempo", "bars");
  // botoes mes/semana
  R(s, { x: a.x + a.w - 1.55, y: a.y + 3.04, w: 0.7, h: 0.24, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
  T(s, "Mês", { x: a.x + a.w - 1.55, y: a.y + 3.04, w: 0.7, h: 0.24, fontSize: 10, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
  R(s, { x: a.x + a.w - 0.83, y: a.y + 3.04, w: 0.75, h: 0.24, fill: { color: "FFFFFF" }, line: { color: "94A3B8", width: 1 } });
  T(s, "Semana", { x: a.x + a.w - 0.83, y: a.y + 3.04, w: 0.75, h: 0.24, fontSize: 10, color: INK, align: "center", valign: "middle" });
}, [
  "Qual rede lidera o atingimento da campanha e como a venda evolui por mês ou por semana?",
  "Página CAMPANHA DE VENDAS: status, ranking, tabela por rede e gráfico com botões Mês e Semana.",
  "Filtro de campanha na barra. Rosário e Drogafuji pela regra única de redes. Gráfico em linha do tempo, e não somado por nome de mês.",
  "Se a unidade da semana continua de 1 a 4 ou passa a ser de domingo a sábado.",
]);

// 9 Pagina 4: Tendencia e projecao
paginaSlide("Página 4: Tendência e projeção", 3, (s, a) => {
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y, cw, 1.05, "Fechamento do mês", "Sócios", "Tendência x Meta", "none");
  blk(s, a.x + (cw + 0.12), a.y, cw, 1.05, "Semanas recebidas", "Novo", "Quantas já entraram", "none");
  blk(s, a.x + 2 * (cw + 0.12), a.y, cw, 1.05, "Tendência x mês anterior", "Sócios", "Mesmo mês, ano anterior", "none");
  blk(s, a.x, a.y + 1.17, a.w, 1.9, "Tabela de tendência por rede", "Sócios", "Meta, Tendência, Diferença, % Tend x Meta, Tend x ano anterior", "table");
  blk(s, a.x, a.y + 3.19, 4.0, 1.51, "Projeção do ano", "Redes", "Real fechado + tendência do mês aberto + meta restante", "bars");
  blk(s, a.x + 4.12, a.y + 3.19, a.w - 4.12, 1.51, "Aviso do mês parcial", "Novo", "Mês aberto marcado, fora das variações", "none");
}, [
  "Vamos fechar o mês na meta e contra o mesmo mês do ano anterior?",
  "Página INFORMATIVO SOCIOS (tabela de tendência) e a projeção da página VENDAS.",
  "Tendência só para o mês aberto. A projeção do ano parte do último mês fechado, e não de julho. Resumo para os sócios em cartões no topo.",
  "Se a tendência segue o ritmo prudente de hoje (nunca acima de 100% da meta).",
]);

// 10 Pagina 5: Lojas
paginaSlide("Página 5: Lojas", 4, (s, a) => {
  blk(s, a.x, a.y, a.w, 0.7, "Grupos de lojas", "Campanha", "", "none");
  botoesGrupo(s, a.x + 1.6, a.y + 0.07, a.w - 2.8);
  blk(s, a.x, a.y + 0.82, 2.9, 2.6, "Ranking de lojas", "Campanha", "Loja, rede, tipo de unidade e venda", "ranking");
  blk(s, a.x + 3.02, a.y + 0.82, a.w - 3.02, 2.6, "Venda mensal por loja", "Campanha", "Mapa de calor com rótulos legíveis", "heat");
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y + 3.54, cw, 1.16, "Lojas ativas", "Novo", "Pela Receita, por rede", "none");
  blk(s, a.x + (cw + 0.12), a.y + 3.54, cw, 1.16, "Venda média por loja", "Novo", "Por mês, lojas ativas", "none");
  blk(s, a.x + 2 * (cw + 0.12), a.y + 3.54, cw, 1.16, "Ativas sem venda", "Novo", "No período", "none");
}, [
  "Quais lojas mais vendem e quantas lojas ativas cada rede tem?",
  "Ranking e barras por loja da Campanha, mais as lojas ativas da base nova (Receita).",
  "Rede e tipo de unidade ao lado do nome da loja. Rótulos legíveis no mapa de calor. A venda por loja por mês depende dos arquivos das redes.",
  "Quais colunas de loja os sócios precisam ver, e se o ranking mostra 15 ou mais lojas.",
]);

// 11 Pagina 6: Share e mercado (pendente)
paginaSlide("Página 6: Share e mercado (aguarda decisão)", 5, (s, a) => {
  R(s, { x: a.x, y: a.y, w: a.w, h: 0.45, fill: { color: "FEF3C7" }, line: { color: "FCD34D", width: 1 } });
  T(s, "Condicionada à resposta da Intercron sobre a ft_MetaShare e a origem do mercado", { x: a.x + 0.1, y: a.y, w: a.w - 0.2, h: 0.45, fontSize: 10.5, bold: true, color: "78350F", valign: "middle" });
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y + 0.57, cw, 0.95, "Meta de share", "Redes", "", "none", true);
  blk(s, a.x + (cw + 0.12), a.y + 0.57, cw, 0.95, "Share real", "Redes", "", "none", true);
  blk(s, a.x + 2 * (cw + 0.12), a.y + 0.57, cw, 0.95, "Diferença em pontos", "Redes", "", "none", true);
  blk(s, a.x, a.y + 1.64, a.w, 1.55, "Share por rede", "Redes", "Barras: meta contra real", "bars", true);
  blk(s, a.x, a.y + 3.31, a.w, 1.39, "Crescimento do mercado", "Redes", "Área total e área trabalhada (hoje digitado no painel)", "none", true);
}, [
  "Qual a participação contra a meta de share e como cresce o mercado?",
  "Cartões de share e mercado da página oculta do Desempenho das Redes.",
  "Fica de fora até a Intercron responder sobre a aba ft_MetaShare. O mercado hoje é digitado dentro do painel, sem fonte.",
  "Se a ft_MetaShare continua e quem atualiza o mercado.",
]);

// 12 Decisoes pendentes
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("O que precisa ser decidido", { placeholder: "title" });
  tabela(s, ["Decisão", "Por que importa", "Proposta"], [
    ["Redes fora da conta (Drogafuji, Rosário)", "Cartão e tabela da Campanha usam metas diferentes hoje", "Uma regra de redes na base, não por filtro de página"],
    ["\"Ano anterior\"", "Hoje são dois: 2024 e 2025", "Mesmo mês do ano anterior, só meses fechados"],
    ["Projeção e tendência", "Projeção presa em julho; tendência abaixo do real em períodos longos", "Projeção do último mês fechado; tendência só no mês aberto"],
    ["Mês parcial", "Aparece como fechado (45,6% e -54,4%)", "Marcar o mês parcial e deixá-lo fora das variações"],
    ["Meta de share e mercado", "Origem digitada; meta de share em avaliação pela Intercron", "Página 6 só entra com a resposta da Intercron"],
    ["Venda por loja por mês", "Dados de loja só até jun/2026", "Depende dos arquivos brutos das redes"],
    ["Faixas de cor", "95%, 100% e termômetro de 70% escritos dentro do HTML, e diferentes entre painéis", "Uma tabela única de faixas"],
  ], [3.3, 5.0, 4.03], [0.42, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.7]);
  T(s, "A coluna Proposta é sugestão, ainda sem decisão do Davi nem da Intercron.", { x: 0.5, y: 6.6, w: 12.3, h: 0.3, fontSize: 12, color: MUTED });
}

// 13 Proximos passos
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Próximos passos: amanhã, dados e visuais", { placeholder: "title" });
  const cols = [
    ["1", "Dados", ["Tabela mensal histórica com os meses problemáticos marcados", "Regra única de redes na base", "Calendário com mês parcial"]],
    ["2", "Visuais", ["Menu lateral e barra de filtros em botões que abrem e fecham", "Páginas 1 a 5 conforme este desenho", "Página 6 só com a resposta da Intercron"]],
    ["3", "Conferência", ["Valores esperados calculados à parte (atingimento, variação, venda por loja)", "Teste das medidas por consulta DAX", "Prints com a Intercron antes de 30/11"]],
  ];
  cols.forEach((c, i) => {
    const x = 0.5 + i * 4.18, w = 3.95;
    R(s, { x, y: 1.4, w, h: 3.9, fill: { color: "F1F5F9" }, line: { color: "CBD5E1", width: 1 } });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.25, y: 1.65, w: 0.5, h: 0.5, fill: { color: NAVY }, line: { color: NAVY, width: 1 } });
    T(s, c[0], { x: x + 0.25, y: 1.65, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
    T(s, c[1], { x: x + 0.9, y: 1.65, w: w - 1.1, h: 0.5, fontSize: 22, bold: true, color: NAVY, valign: "middle" });
    const runs = c[2].map((t, k) => ({ text: t, options: { bullet: true, fontSize: 16, color: INK, breakLine: k < c[2].length - 1, paraSpaceAfter: 12 } }));
    T(s, runs, { x: x + 0.25, y: 2.45, w: w - 0.5, h: 2.7, valign: "top", fontSize: 16 });
  });
  T(s, "Entrega prometida à Intercron: painel unificado completo e novo painel do IQVIA em 30/11/2026.", { x: 0.5, y: 5.6, w: 12.3, h: 0.35, fontSize: 14, color: MUTED });
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();
