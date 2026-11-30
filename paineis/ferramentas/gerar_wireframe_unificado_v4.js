// Gera o wireframe v2 do painel unificado (Desempenho das Redes + Campanha de Vendas + Informativo Socios).
// Tema da Nexus (escuro ou claro) e SOMENTE componentes nativos do Power BI: seletores em lista suspensa,
// botao "Limpar", navegador de paginas, cartao, tabela, matriz, graficos de coluna, linha, barra e rosca.
// Uso: node gerar_wireframe_unificado_v2.js <escuro|claro> <saida.pptx>
// Precisa do pptxgenjs (NODE_PATH apontando para a pasta node_modules que o contem).
const pptxgen = require("pptxgenjs");
const SKILL = "C:/Users/davih/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/47783398-ff16-4739-a747-b6e35e6c8906/1f2da017-cbc1-4f4e-b4a4-02697f51dfc5/skills/pptx";
const { applyTheme } = require(SKILL + "/scripts/apply_theme.js");

// v3: somente o tema escuro (decisao do Davi em 25/11/2026). Uso: node gerar_wireframe_unificado_v3.js <saida.pptx>
// Mudancas da v3: bordas arredondadas, navegador de paginas retratil (estendido e recolhido, por indicadores),
// marca Nexus (logotipo horizontal e simbolo minimo) no cabecalho do painel.
const MODO = "escuro";
const SAIDA = process.argv[2] || "wireframe-v3.pptx";
const LOGO_DIR = "C:/Users/davih/Meu Drive/Mind/01-Projetos/Nexus-Marca/svg/";
const LOGO_H = LOGO_DIR + "logo-horizontal-escuro.svg";      // 372 x 99
const SIMBOLO_MIN = LOGO_DIR + "simbolo-minimo-32-escuro.svg"; // 32 x 32 (uso de 20 a 31 px)
const SIMBOLO_COMP = LOGO_DIR + "simbolo-compacto-escuro.svg"; // 120 x 120 (uso de 32 a 95 px)
const WORDMARK = LOGO_DIR + "wordmark-sem-intelligence-escuro.svg"; // 240 x 71
const SIMBOLO_COMPLETO = LOGO_DIR + "simbolo-completo-escuro.svg"; // 240 x 240 (marca d'agua da capa)
// v4 (versao para enviar a Intercron): visual proximo da proposta do brand book; menu do painel com o logotipo da INTERCRON
// (recorte do INTERCRON da logo que ja esta nos paineis atuais, sem alterar cor), sem textos de apoio internos.
const LOGO_IC = "C:/intercron-cloud-pipeline/paineis/ferramentas/assets/intercron-wordmark.png"; // 531 x 83

// Fonte dos valores: Nexus-Brand-Book.html (v1.1) e powerbi/Nexus-Intelligence-tema.json.
// No claro, "surf" usa o Texto (#F4F5FA) da marca como neutro de cartao; a marca nao define uma superficie clara.
const TK = MODO === "escuro" ? {
  bg: "0A0B1E", surf: "14152B", surf2: "1B1D3A", text: "F4F5FA", sup: "9AA0BA", line: "2A2C4D", ctrl: "646A9A",
  acc: "8B6DFF", onAcc: "0A0B1E", acc2: "22D8E8",
  data: ["8B6DFF", "22D8E8", "A99F8E", "B9A8FF", "5F6B8C"], heat: ["1B1D3A", "3A2F7A", "5D45E0", "8B6DFF"],
  ok: "2EC27E", warn: "F2B84B", bad: "F0545B", alert: "F2B84B",
} : {
  bg: "FFFFFF", surf: "F4F5FA", surf2: "FFFFFF", text: "0A0B1E", sup: "4B4F6B", line: "D9DBE8", ctrl: "7C819B",
  acc: "5A3FD6", onAcc: "FFFFFF", acc2: "0B7F8F",
  data: ["5A3FD6", "0B7F8F", "7A6F5A", "8B78E6", "8A93AD"], heat: ["E3E5F2", "CFC6F5", "8B78E6", "5A3FD6"],
  ok: "17794A", warn: "8F5E00", bad: "C0262D", alert: "8F5E00",
};
const FONT = "Segoe UI", FONTB = "Segoe UI Semibold";
const VERSAO = "Wireframe v3 | 25/11/2026 | tema Nexus escuro";

const THEME = {
  name: "Nexus wireframe " + MODO, headFontFace: FONTB, bodyFontFace: FONT,
  colors: {
    dk1: MODO === "escuro" ? "0A0B1E" : "0A0B1E", lt1: "FFFFFF", dk2: "14152B", lt2: "F4F5FA",
    accent1: TK.data[0], accent2: TK.data[1], accent3: TK.data[2], accent4: TK.data[3], accent5: TK.data[4],
    accent6: MODO === "escuro" ? "5D45E0" : "2E2490", hlink: TK.acc2, folHlink: TK.data[3],
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: FONTB, bodyFontFace: FONT };
pres.title = "Painel unificado de vendas das redes: wireframe";
pres.author = "Nexus Intelligence";

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "CAPA",
  background: { color: TK.bg },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.75, w: 8.6, h: 1.4, fontSize: 38, fontFace: FONTB, color: TK.text, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.6, w: 8.0, h: 1.0, fontSize: 16, fontFace: FONT, color: TK.sup, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTEUDO",
  background: { color: TK.bg },
  objects: [
    { image: { x: 0.5, y: 0.15, w: 0.75, h: 0.75 * 71 / 240, path: WORDMARK } },
    { text: { text: "WIREFRAME  |  PAINEL UNIFICADO DE VENDAS", options: { x: 7.3, y: 0.14, w: 5.53, h: 0.25, fontSize: 8.5, fontFace: "Consolas", color: TK.acc2, align: "right", margin: 0, charSpacing: 1 } } },
    { line: { x: 0.5, y: 0.5, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.6, w: 12.3, h: 0.62, fontSize: 26, fontFace: FONTB, color: TK.text, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { line: { x: 0.5, y: 7.02, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
    { text: { text: "Nexus Intelligence", options: { x: 0.5, y: 7.08, w: 5, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, margin: 0 } } },
  ],
  slideNumber: { x: 11.8, y: 7.08, w: 1.03, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, align: "right" },
});

// ---------- helpers ----------
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: FONT, color: TK.text }, o));
const R = (s, o) => s.addShape(pres.ShapeType.rect, o);
const RR = (s, o) => s.addShape(pres.ShapeType.roundRect, Object.assign({ rectRadius: 0.05 }, o));

function cardBox(s, x, y, w, h, tracejado) {
  RR(s, { x, y, w, h, rectRadius: 0.12, fill: { color: TK.surf }, line: { color: tracejado ? TK.ctrl : TK.line, width: 1, dashType: tracejado ? "dash" : "solid" } });
}

// forma + palavra para status (nunca so a cor)
function status(s, kind, x, y, texto, tam) {
  const col = kind === "ok" ? TK.ok : kind === "warn" ? TK.warn : TK.bad;
  const d = 0.13;
  const shape = kind === "ok" ? pres.ShapeType.ellipse : kind === "warn" ? pres.ShapeType.triangle : pres.ShapeType.rect;
  s.addShape(shape, { x, y: y + 0.03, w: d, h: d, fill: { color: col }, line: { color: col, width: 0.5 } });
  T(s, texto, { x: x + d + 0.07, y, w: 1.3, h: 0.19, fontSize: tam || 9, bold: true, color: col, valign: "middle" });
}

// seletor (slicer) em lista suspensa: cabecalho + caixa com valor e seta
function slicer(s, x, y, w, rotulo, valor, destaque) {
  T(s, rotulo, { x, y, w, h: 0.17, fontSize: 9, color: TK.sup, valign: "top" });
  RR(s, { x, y: y + 0.19, w, h: 0.3, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: destaque ? TK.acc : TK.ctrl, width: destaque ? 1.75 : 1 } });
  T(s, valor, { x: x + 0.08, y: y + 0.19, w: w - 0.4, h: 0.3, fontSize: 10, valign: "middle" });
  T(s, "▾", { x: x + w - 0.3, y: y + 0.19, w: 0.22, h: 0.3, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
}

// botao nativo
function botao(s, x, y, w, h, texto, primario) {
  RR(s, { x, y, w, h, rectRadius: h / 2, fill: { color: primario ? TK.acc : TK.surf }, line: { color: primario ? TK.acc : TK.ctrl, width: 1 } });
  T(s, texto, { x, y, w, h, fontSize: 10, bold: !!primario, color: primario ? TK.onAcc : TK.text, align: "center", valign: "middle" });
}

// seletor em botoes (estilo "bloco")
function blocos(s, x, y, w, h, itens, ativo) {
  const gap = 0.06, bw = (w - gap * (itens.length - 1)) / itens.length;
  itens.forEach((t, i) => {
    const on = i === ativo;
    RR(s, { x: x + i * (bw + gap), y, w: bw, h, rectRadius: 0.08, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.ctrl, width: 1 } });
    T(s, t, { x: x + i * (bw + gap), y, w: bw, h, fontSize: 10, bold: on, color: on ? TK.onAcc : TK.text, align: "center", valign: "middle" });
  });
}

const NAV = ["Visão geral", "Desempenho das redes", "Campanha de vendas", "Tendência e projeção", "Lojas", "Share e mercado"];

// "App": navegador de paginas (esquerda) + seletores no topo + resumo dos filtros ativos. Devolve a area de conteudo.
// icones minimalistas dos botoes de pagina (Segoe UI Symbol)
const ICONES = ["⌂", "▦", "◎", "↗", "▤", "◔"];

function shell(s, ativo, fx, fy, fw, fh, comResumo, recolhido) {
  const navW = recolhido ? 0.7 : 1.75;
  RR(s, { x: fx, y: fy, w: fw, h: fh, rectRadius: 0.16, fill: { color: TK.bg }, line: { color: TK.ctrl, width: 1 } });
  RR(s, { x: fx + 0.06, y: fy + 0.06, w: navW - 0.04, h: fh - 0.12, rectRadius: 0.12, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  if (recolhido) {
    // botao de alternar (abre o menu estendido por indicador)
    RR(s, { x: fx + 0.14, y: fy + 0.28, w: 0.42, h: 0.34, rectRadius: 0.09, fill: { color: TK.surf2 }, line: { color: TK.ctrl, width: 1 } });
    T(s, "≡", { x: fx + 0.14, y: fy + 0.28, w: 0.42, h: 0.34, fontSize: 13, fontFace: "Segoe UI Symbol", align: "center", valign: "middle" });
    NAV.forEach((n, i) => {
      const iy = fy + 1.08 + i * 0.5, on = i === ativo;
      RR(s, { x: fx + 0.14, y: iy, w: 0.42, h: 0.42, rectRadius: 0.1, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.line, width: 0.75 } });
      T(s, ICONES[i], { x: fx + 0.14, y: iy, w: 0.42, h: 0.42, fontSize: 13, fontFace: "Segoe UI Symbol", color: on ? TK.onAcc : TK.text, align: "center", valign: "middle" });
    });
  } else {
    // logotipo da Intercron sobre uma placa clara (o logotipo e azul escuro e nao aparece sobre fundo escuro)
    RR(s, { x: fx + 0.14, y: fy + 0.16, w: 1.05, h: 0.34, rectRadius: 0.08, fill: { color: "FFFFFF" }, line: { color: "FFFFFF", width: 0.5 } });
    s.addImage({ path: LOGO_IC, x: fx + 0.21, y: fy + 0.255, w: 0.91, h: 0.91 * 83 / 531 });
    T(s, "Painel de vendas", { x: fx + 0.16, y: fy + 0.58, w: navW - 0.3, h: 0.18, fontSize: 8.5, color: TK.sup });
    RR(s, { x: fx + navW - 0.4, y: fy + 0.18, w: 0.3, h: 0.28, rectRadius: 0.08, fill: { color: TK.surf2 }, line: { color: TK.ctrl, width: 1 } });
    T(s, "≡", { x: fx + navW - 0.4, y: fy + 0.18, w: 0.3, h: 0.28, fontSize: 12, fontFace: "Segoe UI Symbol", align: "center", valign: "middle" });
    NAV.forEach((n, i) => {
      const iy = fy + 0.95 + i * 0.44, on = i === ativo;
      RR(s, { x: fx + 0.14, y: iy, w: navW - 0.2, h: 0.38, rectRadius: 0.1, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.line, width: 0.75 } });
      T(s, ICONES[i], { x: fx + 0.2, y: iy, w: 0.3, h: 0.38, fontSize: 11, fontFace: "Segoe UI Symbol", color: on ? TK.onAcc : TK.sup, valign: "middle" });
      T(s, n, { x: fx + 0.5, y: iy, w: navW - 0.62, h: 0.38, fontSize: 8.5, bold: on, color: on ? TK.onAcc : TK.text, valign: "middle" });
    });
  }
  const bx = fx + navW + 0.15;
  // seletores adaptam a largura disponivel; em quadros estreitos o seletor de grupo sai
  const cw = fw - navW - 0.3, btnW = cw < 5.2 ? 0.75 : 0.95, gap = 0.1;
  const rot = cw < 5.2 ? [["Período", "2026"], ["Rede", "Todas"], ["Campanha", "Todas"]] : [["Período", "2026"], ["Rede", "Todas"], ["Campanha", "Todas"], ["Grupo", "Todos"]];
  const pesos = cw < 5.2 ? [0.3, 0.3, 0.4] : [0.27, 0.25, 0.28, 0.2];
  const disp = cw - btnW - gap * rot.length;
  let sx = bx;
  rot.forEach((r, i) => { const w = disp * pesos[i]; slicer(s, sx, fy + 0.08, w, r[0], r[1]); sx += w + gap; });
  botao(s, bx + cw - btnW, fy + 0.27, btnW, 0.3, "Limpar", false);
  let topo = fy + 0.7;
  if (comResumo) {
    RR(s, { rectRadius: 0.1, x: bx, y: fy + 0.68, w: fw - navW - 0.3, h: 0.28, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
    T(s, "Filtros ativos: Rede: Indiana | Mês: Novembro (parcial)", { x: bx + 0.08, y: fy + 0.68, w: fw - navW - 0.45, h: 0.28, fontSize: 9, color: TK.sup, valign: "middle" });
    topo = fy + 1.05;
  }
  return { x: bx, y: topo, w: fw - navW - 0.3, h: fh - (topo - fy) - 0.15 };
}

// ---------- graficos nativos com dados fictícios ----------
const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
function chartBase(extra) {
  return Object.assign({
    catAxisLabelColor: TK.sup, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 8,
    valAxisHidden: true, valGridLine: { color: TK.line, size: 0.5 }, catGridLine: { style: "none" },
    showLegend: false, plotArea: { fill: { color: TK.surf } }, chartArea: { fill: { color: TK.surf } },
  }, extra);
}
function graficoColunas(s, x, y, w, h) {
  s.addChart(pres.charts.BAR, [
    { name: "Meta", labels: MESES, values: [60, 72, 68, 80, 76, 70] },
    { name: "Real", labels: MESES, values: [55, 70, 72, 74, 79, 62] },
  ], chartBase({ x, y, w, h, barDir: "col", barGapWidthPct: 60, chartColors: [TK.data[0], TK.data[1]], showLegend: true, legendPos: "t", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 8 }));
}
function graficoLinha(s, x, y, w, h) {
  s.addChart(pres.charts.LINE, [
    { name: "Meta", labels: MESES, values: [60, 66, 70, 74, 78, 82] },
    { name: "Real", labels: MESES, values: [55, 64, 72, 70, 80, 76] },
  ], chartBase({ x, y, w, h, chartColors: [TK.data[0], TK.data[1]], lineSize: 2, lineDataSymbolSize: 5, showLegend: true, legendPos: "t", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 8 }));
}
function graficoBarras(s, x, y, w, h) {
  s.addChart(pres.charts.BAR, [{ name: "Rede", labels: ["Rede A", "Rede B", "Rede C", "Rede D"], values: [90, 75, 60, 45] }],
    chartBase({ x, y, w, h, barDir: "bar", barGapWidthPct: 50, chartColors: [TK.data[0]], catAxisOrientation: "maxMin" }));
}
function graficoRosca(s, x, y, w, h) {
  s.addChart(pres.charts.DOUGHNUT, [{ name: "Peso", labels: ["Rede A", "Rede B", "Rede C", "Outras"], values: [40, 28, 20, 12] }],
    { x, y, w, h, holeSize: 58, chartColors: TK.data.slice(0, 4), showLegend: true, legendPos: "r", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 8,
      showPercent: false, showValue: false, showLabel: false, dataBorder: { pt: 1, color: TK.surf }, chartArea: { fill: { color: TK.surf } }, plotArea: { fill: { color: TK.surf } } });
}

// tabela nativa com icone de status (forma + palavra) por formatacao condicional
function tabelaNativa(s, x, y, w, h, cols, comStatus) {
  const head = cols.map((t) => ({ text: t, options: { bold: true, color: TK.text, fill: { color: TK.surf2 }, fontSize: 8.5, fontFace: FONTB } }));
  const stat = [["●", "Ok", TK.ok], ["▲", "Atenção", TK.warn], ["■", "Crítico", TK.bad]];
  const rowH = 0.23;
  const nLin = Math.max(1, Math.min(3, Math.floor(h / rowH) - 1)); // cabeca + linhas que cabem no bloco
  const linhas = [0, 1, 2].slice(0, nLin).map((i) => cols.map((c, j) => {
    if (comStatus && j === cols.length - 1) return { text: [{ text: stat[i][0] + " ", options: { color: stat[i][2] } }, { text: stat[i][1], options: { color: TK.text } }], options: { fontSize: 8.5, fill: { color: TK.surf } } };
    return { text: j === 0 ? "Rede " + String.fromCharCode(65 + i) : "00,0", options: { fontSize: 8.5, color: TK.text, fill: { color: TK.surf } } };
  }));
  const pesos = cols.map((c, j) => (comStatus && j === cols.length - 1 ? 1.7 : 1));
  const soma = pesos.reduce((a, b) => a + b, 0);
  s.addTable([head].concat(linhas), { x, y, w, colW: pesos.map((p) => (w * p) / soma), rowH, fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.01, 0.06, 0.01, 0.06] });
}

function matrizCalor(s, x, y, w, h) {
  const cols = 8, rows = Math.max(2, Math.min(4, Math.floor(h / 0.24)));
  const cw = (w - (cols - 1) * 0.04) / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) RR(s, { x: x + c * (cw + 0.04), y: y + r * 0.24, w: cw, h: 0.2, rectRadius: 0.04, fill: { color: TK.heat[(r * 3 + c * 2) % 4] }, line: { color: TK.surf, width: 0.25 } });
}

// cartao de status com forma + palavra e barra de progresso (no lugar do velocimetro)
function cartaoStatus(s, x, y, w, h) {
  T(s, "00,0%", { x: x + 0.1, y: y + 0.26, w: w - 0.2, h: 0.38, fontSize: 22, fontFace: FONTB });
  status(s, "bad", x + 0.1, y + 0.66, "Abaixo da meta", 9);
  RR(s, { x: x + 0.1, y: y + h - 0.2, w: w - 0.2, h: 0.1, rectRadius: 0.05, fill: { color: TK.line }, line: { color: TK.line, width: 0.25 } });
  RR(s, { x: x + 0.1, y: y + h - 0.2, w: (w - 0.2) * 0.62, h: 0.1, rectRadius: 0.05, fill: { color: TK.acc2 }, line: { color: TK.acc2, width: 0.25 } });
}

// Bloco do wireframe. viz: kpi|colunas|linha|barras|rosca|tabela|calor|status|none
function blk(s, x, y, w, h, label, sub, viz, pend) {
  cardBox(s, x, y, w, h, pend);
  T(s, label, { x: x + 0.1, y: y + 0.07, w: w - 0.2, h: 0.2, fontSize: 10, fontFace: FONTB, valign: "top" });
  if (sub && viz !== "kpi") T(s, sub, { x: x + 0.1, y: y + 0.27, w: w - 0.2, h: 0.36, fontSize: 8.5, color: TK.sup, valign: "top" });
  const ax = x + 0.1, ay = y + 0.64, aw = w - 0.2, ah = h - 0.64 - 0.08;
  if (viz === "kpi") {
    T(s, "00,0%", { x: x + 0.1, y: y + 0.3, w: w - 0.2, h: 0.36, fontSize: 20, fontFace: FONTB, valign: "middle" });
    T(s, sub, { x: x + 0.1, y: y + h - 0.3, w: w - 0.2, h: 0.2, fontSize: 8.5, color: TK.sup, valign: "middle" });
    return;
  }
  if (!viz || viz === "none" || ah < 0.3) return;
  if (viz === "colunas") graficoColunas(s, ax, ay - 0.1, aw, ah + 0.1);
  else if (viz === "linha") graficoLinha(s, ax, ay - 0.1, aw, ah + 0.1);
  else if (viz === "barras") graficoBarras(s, ax, ay, aw, ah);
  else if (viz === "rosca") graficoRosca(s, ax, ay - 0.1, aw, ah + 0.1);
  else if (viz === "tabela") tabelaNativa(s, ax, ay, aw, ah, ["Rede", "Meta", "Real", "Dif.", "% Real x Meta"], true);
  else if (viz === "tabela2") tabelaNativa(s, ax, ay, aw, ah, ["Rede", "Meta", "Real", "Dif.", "%", "Var.", "Ano ant."], false);
  else if (viz === "calor") matrizCalor(s, ax, ay, aw, ah);
  else if (viz === "status") cartaoStatus(s, x, y, w, h);
}

// Painel de texto a direita das paginas
function painel(s, responde, origem, muda, validar) {
  const runs = [];
  const sec = (t, txt, last) => {
    runs.push({ text: t, options: { bold: true, fontSize: 12, fontFace: FONTB, color: TK.acc2, breakLine: true } });
    runs.push({ text: txt, options: { fontSize: 11.5, color: TK.text, breakLine: !last, paraSpaceAfter: 9 } });
  };
  sec("O que responde", responde);
  sec("De onde vem", origem);
  sec("O que muda", muda);
  sec("A validar", validar, true);
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 5.4, valign: "top", fontSize: 11.5 });
}

function paginaSlide(titulo, ativo, desenhar, texto) {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText(titulo, { placeholder: "title" });
  const a = shell(s, ativo, 0.5, 1.3, 8.7, 5.6, false);
  desenhar(s, a);
  painel(s, texto[0], texto[1], texto[2], texto[3]);
  return s;
}

function tabela(s, cabecalho, linhas, colW, rowH) {
  const head = cabecalho.map((t) => ({ text: t, options: { bold: true, color: TK.onAcc, fill: { color: TK.acc }, fontSize: 12, fontFace: FONTB } }));
  const body = linhas.map((l, i) => l.map((t, j) => ({ text: t, options: { fontSize: 11.5, color: TK.text, bold: j === 0, fill: { color: i % 2 ? TK.surf2 : TK.surf } } })));
  s.addTable([head].concat(body), { x: 0.5, y: 1.35, w: colW.reduce((a, b) => a + b, 0), colW, rowH, fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.04, 0.1, 0.04, 0.1] });
}

// ================= SLIDES =================
// 1 Capa
{
  const s = pres.addSlide({ masterName: "CAPA" });
  // marca d'agua (simbolo completo bem suave), como na capa de proposta do brand book
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "WIREFRAME DO PAINEL", { x: 0.8, y: 2.3, w: 6, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Painel unificado de vendas das redes", { placeholder: "title" });
  // linha de gradiente (violeta para aqua) em segmentos
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([
    { text: "Desempenho das Redes, Campanha de Vendas e Informativo Sócios em um só painel", options: { breakLine: true } },
    { text: "Intercron  |  25/11/2026", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } },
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
    ["Filtros diferentes e em lugares diferentes em cada página", "Todos", "Uma barra de seletores no topo e navegador de páginas"],
  ], [6.2, 2.0, 4.13], [0.42, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62]);
  T(s, "Conferido nos prints de 23/11 e nas fórmulas dos painéis atuais.", { x: 0.5, y: 6.55, w: 12.3, h: 0.3, fontSize: 12, color: TK.sup });
}

// 3 Estrutura
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("A estrutura: navegador de páginas e seletores no topo", { placeholder: "title" });
  const a = shell(s, 0, 0.5, 1.3, 8.7, 5.6, true);
  blk(s, a.x, a.y, a.w, 1.0, "Cartões de indicadores", "Atingimento, venda, meta e variação", "none");
  blk(s, a.x, a.y + 1.12, a.w, 1.55, "Gráficos", "Evolução e peso das redes", "colunas");
  blk(s, a.x, a.y + 2.79, a.w, 1.5, "Tabelas", "Detalhe por rede, mês ou loja", "tabela");
  const mk = (n, x, y) => {
    s.addShape(pres.ShapeType.ellipse, { x, y, w: 0.32, h: 0.32, fill: { color: TK.acc2 }, line: { color: TK.bg, width: 1.5 } });
    T(s, String(n), { x, y, w: 0.32, h: 0.32, fontSize: 11, bold: true, color: MODO === "escuro" ? "0A0B1E" : "FFFFFF", align: "center", valign: "middle" });
  };
  mk(1, 0.5 - 0.2, 1.3 + 2.0);
  mk(2, 0.5 + 1.75 + 2.4, 1.3 - 0.16);
  mk(3, 0.5 + 8.7 - 0.45, 1.3 + 0.66);
  mk(4, 0.5 + 8.7 - 0.16, 1.3 + 3.4);
  const runs = [];
  const item = (n, t, d) => {
    runs.push({ text: n + ". " + t, options: { bold: true, fontSize: 12, fontFace: FONTB, color: TK.acc2, breakLine: true } });
    runs.push({ text: d, options: { fontSize: 11.5, color: TK.text, breakLine: true, paraSpaceAfter: 9 } });
  };
  item(1, "Navegador de páginas", "Seis páginas, página atual em destaque, com a marca da Intercron no topo. Pode ficar estendido ou recolhido em botões só com ícone, alternados por indicadores (próximo slide).");
  item(2, "Seletores no topo", "Período, rede, campanha e grupo de lojas, em lista suspensa (seletor nativo). Valem para o painel todo.");
  item(3, "Botão Limpar e filtros ativos", "O botão limpa todos os seletores. Uma linha de texto mostra o que está ativo; o mês parcial vem marcado no próprio nome do mês.");
  item(4, "Área de conteúdo", "Cartões no topo, gráficos no meio e tabelas embaixo.");
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 5.4, valign: "top", fontSize: 11.5 });
}

// 4 Seletores: fechados e abertos
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Os seletores: fechados e abertos", { placeholder: "title" });
  T(s, "Fechados", { x: 0.5, y: 1.3, w: 3, h: 0.3, fontSize: 12, fontFace: FONTB, color: TK.acc2 });
  RR(s, { rectRadius: 0.12, x: 0.5, y: 1.65, w: 8.7, h: 0.75, fill: { color: TK.bg }, line: { color: TK.line, width: 1 } });
  slicer(s, 0.65, 1.7, 1.75, "Período", "2026");
  slicer(s, 2.5, 1.7, 1.6, "Rede", "Todas");
  slicer(s, 4.2, 1.7, 1.9, "Campanha", "Todas");
  slicer(s, 6.2, 1.7, 1.6, "Grupo", "Todos");
  botao(s, 7.95, 1.9, 1.1, 0.3, "Limpar", false);
  T(s, "Aberto (exemplo: seletor de rede)", { x: 0.5, y: 2.65, w: 5, h: 0.3, fontSize: 12, fontFace: FONTB, color: TK.acc2 });
  RR(s, { rectRadius: 0.12, x: 0.5, y: 3.0, w: 8.7, h: 0.75, fill: { color: TK.bg }, line: { color: TK.line, width: 1 } });
  slicer(s, 0.65, 3.05, 1.75, "Período", "2026");
  slicer(s, 2.5, 3.05, 1.6, "Rede", "Indiana", true);
  slicer(s, 4.2, 3.05, 1.9, "Campanha", "Todas");
  slicer(s, 6.2, 3.05, 1.6, "Grupo", "Todos");
  botao(s, 7.95, 3.25, 1.1, 0.3, "Limpar", false);
  const px = 2.5, py = 3.78;
  RR(s, { rectRadius: 0.12, x: px, y: py, w: 2.6, h: 2.95, fill: { color: TK.surf }, line: { color: TK.ctrl, width: 1 } });
  RR(s, { rectRadius: 0.08, x: px + 0.12, y: py + 0.1, w: 2.36, h: 0.28, fill: { color: TK.bg }, line: { color: TK.ctrl, width: 1 } });
  T(s, "Pesquisar", { x: px + 0.2, y: py + 0.1, w: 2.2, h: 0.28, fontSize: 9.5, color: TK.sup, valign: "middle" });
  ["Selecionar tudo", "Drogal", "Indiana", "Redepharma", "Drogafarma", "Minas Brasil", "Farmácias São Paulo", "Droga Líder"].forEach((n, i) => {
    const iy = py + 0.48 + i * 0.29;
    RR(s, { rectRadius: 0.04, x: px + 0.15, y: iy + 0.05, w: 0.15, h: 0.15, fill: { color: i === 2 ? TK.acc : TK.surf }, line: { color: i === 2 ? TK.acc : TK.ctrl, width: 1 } });
    T(s, n, { x: px + 0.4, y: iy, w: 2.1, h: 0.25, fontSize: 10, color: TK.text, bold: i === 0, valign: "middle" });
  });
  T(s, "Filtros ativos: Rede: Indiana | Mês: Novembro (parcial)", { x: 5.4, y: 3.95, w: 3.8, h: 0.3, fontSize: 10, color: TK.sup, valign: "middle" });
  const runs = [];
  const pt = (t, last) => runs.push({ text: t, options: { bullet: true, fontSize: 11.5, color: TK.text, breakLine: !last, paraSpaceAfter: 9 } });
  runs.push({ text: "Como funciona", options: { bold: true, fontSize: 12, fontFace: FONTB, color: TK.acc2, breakLine: true } });
  pt("Cada seletor é uma lista suspensa nativa, com pesquisa e \"Selecionar tudo\".");
  pt("Vale para todas as páginas. Campanha e Grupo só aparecem onde fazem sentido.");
  pt("O botão Limpar volta todos os seletores ao estado inicial.");
  pt("A lista de meses marca o mês parcial no próprio nome, e ele fica fora das variações.");
  pt("Rosário e Drogafuji seguem a regra de redes da base, não um filtro escondido na página.", true);
  T(s, runs, { x: 9.5, y: 1.35, w: 3.35, h: 5.4, valign: "top", fontSize: 11.5 });
}

// 4b Menu retratil: estendido e recolhido
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("O menu retrátil: estendido e recolhido", { placeholder: "title" });
  const mini = (fx, recolhido, rotulo) => {
    T(s, rotulo, { x: fx, y: 1.25, w: 4, h: 0.3, fontSize: 12, fontFace: FONTB, color: TK.acc2 });
    const a = shell(s, 2, fx, 1.6, 6.0, 4.2, false, recolhido);
    blk(s, a.x, a.y, a.w, 0.95, "Cartões de indicadores", "", "none");
    blk(s, a.x, a.y + 1.07, a.w, a.h - 1.07, "Gráficos e tabelas", "", "none");
  };
  mini(0.5, false, "Estendido (ícone e texto)");
  mini(6.85, true, "Recolhido (só ícones, mais espaço para o conteúdo)");
  const runs = [];
  const pt = (t, last) => runs.push({ text: t, options: { bullet: true, fontSize: 11.5, color: TK.text, breakLine: !last, paraSpaceAfter: 6 } });
  pt("Cada estado é um grupo de objetos (menu estendido e menu recolhido); o botão ≡ alterna os dois por indicadores, e o conteúdo se reposiciona.");
  pt("Os botões de ícone usam a ação de navegação de página; o nome da página aparece na dica de ferramentas.");
  pt("A marca da Intercron fica no topo do menu estendido; no recolhido, o menu fica só com os botões.", true);
  T(s, runs, { x: 0.5, y: 6.0, w: 12.3, h: 0.95, valign: "top", fontSize: 11.5 });
}

// 5 Componentes nativos (material interno, fora da versao para a Intercron; gerar com COM_COMPONENTES=1)
if (process.env.COM_COMPONENTES) {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Cada elemento do desenho e o visual do Power BI que o faz", { placeholder: "title" });
  tabela(s, ["No desenho", "Visual do Power BI", "Observação"], [
    ["Menu das seis páginas, estendido", "Botões de navegação de página com ícone e texto", "Dois grupos de objetos (estendido e recolhido) alternados por indicadores"],
    ["Menu recolhido", "Botões minimalistas só com ícone", "Dica de ferramentas mostra o nome da página"],
    ["Período, rede, campanha, grupo", "Seletor em lista suspensa", "Com pesquisa e Selecionar tudo"],
    ["Mês e semana, grupos de lojas", "Seletor em blocos (botões)", "Seleção única ou múltipla"],
    ["Botão Limpar", "Botão: limpar todos os seletores", "Ação nativa do botão"],
    ["Filtros ativos", "Cartão de texto (medida)", "Sem ✕; para tirar um, usa-se o seletor ou o Limpar"],
    ["Atingimento, venda, meta", "Cartão", "Status por forma e palavra (formatação condicional)"],
    ["Meta x real por mês", "Colunas, linha ou combinado", "Até 5 séries; mês parcial no nome do mês"],
    ["Ranking e peso das redes", "Barras e rosca", "Rosca com até 5 fatias"],
    ["Tabelas por rede e por mês", "Tabela e matriz", "Ícones de status e escala de cor por formatação condicional"],
  ], [3.6, 3.7, 5.03], [0.4, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48]);
}

// 6 Mapa de paginas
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

// 7 Pagina 1: Visao geral
paginaSlide("Página 1: Visão geral", 0, (s, a) => {
  const g = 0.12, cw = (a.w - 3 * g) / 4;
  blk(s, a.x, a.y, cw, 1.05, "Atingimento", "Real x Meta e status", "kpi");
  blk(s, a.x + (cw + g), a.y, cw, 1.05, "Venda real", "Meses fechados", "kpi");
  blk(s, a.x + 2 * (cw + g), a.y, cw, 1.05, "Meta", "Mesmas redes da venda", "kpi");
  blk(s, a.x + 3 * (cw + g), a.y, cw, 1.05, "Ano anterior", "Mesmo mês, meses fechados", "kpi");
  blk(s, a.x, a.y + 1.17, 3.2, 1.75, "Ranking das redes", "Barras: top 3 com logo na tabela", "barras");
  blk(s, a.x + 3.32, a.y + 1.17, a.w - 3.32, 1.75, "Venda real x meta por mês", "Colunas, mês parcial no nome", "colunas");
  blk(s, a.x, a.y + 3.04, a.w, 1.55, "Tabela por rede", "Meta, Real, Diferença, % atingido, Variação, Média por loja", "tabela");
}, [
  "Como estamos contra a meta, quem lidera e onde está a diferença?",
  "Campanha de Vendas (status, ranking e tabela) e Desempenho das Redes (gráfico mensal e média por loja).",
  "Cartão e tabela usam as mesmas redes. Mês parcial marcado no nome do mês. Variação contra o ano anterior só com meses fechados.",
  "Quais quatro indicadores abrem a página e se a abertura mostra ranking de redes ou de lojas.",
]);

// 8 Pagina 2: Desempenho das redes
paginaSlide("Página 2: Desempenho das redes", 1, (s, a) => {
  blk(s, a.x, a.y, 2.3, 1.6, "Venda 2025, Meta e Real", "Colunas do período", "colunas");
  blk(s, a.x + 2.42, a.y, a.w - 2.42, 1.6, "Meta x Real por mês", "Linha de variação e um cartão por mês", "linha");
  blk(s, a.x, a.y + 1.72, 2.3, 1.7, "Peso das redes", "Rosca (até 5 fatias)", "rosca");
  blk(s, a.x + 2.42, a.y + 1.72, a.w - 2.42, 1.7, "Tabela por rede", "Meta, Real, Dif., %, Var., Ano ant., Méd. loja", "tabela");
  blk(s, a.x, a.y + 3.54, a.w, 1.3, "Tabela mensal", "Venda 2024 e 2025, Meta, Real, Diferença, %, Variação, Ano anterior", "tabela2");
}, [
  "Quanto cada rede vendeu contra a meta e contra o ano anterior, e quanto pesa no total?",
  "Página VENDAS (Marca Exclusiva - Redes): colunas, linha mensal, rosca, tabela por rede e tabela mensal.",
  "Um só \"ano anterior\". De agosto a dezembro a tabela mostra o real já lançado, e não a meta. O ícone de variação passa a comparar o real.",
  "Se o ano anterior é 2025 e se a página oculta Duplicata de VENDAS pode ser descartada.",
]);

// 9 Pagina 3: Campanha de vendas
paginaSlide("Página 3: Campanha de vendas", 2, (s, a) => {
  const cw = (a.w - 2.0 - 3 * 0.12) / 3;
  blk(s, a.x, a.y, 2.0, 1.2, "Status da meta", "", "status");
  ["1º lugar", "2º lugar", "3º lugar"].forEach((t, i) => blk(s, a.x + 2.12 + i * (cw + 0.12), a.y, cw, 1.2, t, "Rede e % atingido", "kpi"));
  blk(s, a.x, a.y + 1.32, a.w, 1.6, "Tabela por rede", "Meta, Real, Diferença, % Real x Meta, Variação, Média por loja", "tabela");
  blk(s, a.x, a.y + 3.04, a.w, 1.75, "Meta x Real x % por período", "Colunas por mês ou semana", "colunas");
  blocos(s, a.x + a.w - 1.65, a.y + 3.1, 1.55, 0.26, ["Mês", "Semana"], 0);
}, [
  "Qual rede lidera o atingimento da campanha e como a venda evolui por mês ou por semana?",
  "Página CAMPANHA DE VENDAS: status, ranking, tabela por rede e gráfico com seletor Mês e Semana.",
  "Seletor de campanha no topo. Rosário e Drogafuji pela regra única de redes. Gráfico em linha do tempo, e não somado por nome de mês.",
  "Se a unidade da semana continua de 1 a 4 ou passa a ser de domingo a sábado.",
]);

// 10 Pagina 4: Tendencia e projecao
paginaSlide("Página 4: Tendência e projeção", 3, (s, a) => {
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y, cw, 1.05, "Fechamento do mês", "Tendência x Meta", "kpi");
  blk(s, a.x + (cw + 0.12), a.y, cw, 1.05, "Semanas recebidas", "Quantas já entraram", "kpi");
  blk(s, a.x + 2 * (cw + 0.12), a.y, cw, 1.05, "Tendência x mês anterior", "Mesmo mês, ano anterior", "kpi");
  blk(s, a.x, a.y + 1.17, a.w, 1.85, "Tabela de tendência por rede", "Meta, Tendência, Diferença, % Tend x Meta, Tend x ano anterior", "tabela");
  blk(s, a.x, a.y + 3.14, 4.0, 1.65, "Projeção do ano", "Linha: real fechado, tendência e meta restante", "linha");
  blk(s, a.x + 4.12, a.y + 3.14, a.w - 4.12, 1.65, "Aviso do mês parcial", "Texto: mês aberto fora das variações", "none");
}, [
  "Vamos fechar o mês na meta e contra o mesmo mês do ano anterior?",
  "Página INFORMATIVO SOCIOS (tabela de tendência) e a projeção da página VENDAS.",
  "Tendência só para o mês aberto. A projeção do ano parte do último mês fechado, e não de julho. Resumo para os sócios em cartões no topo.",
  "Se a tendência segue o ritmo prudente de hoje (nunca acima de 100% da meta).",
]);

// 11 Pagina 5: Lojas
paginaSlide("Página 5: Lojas", 4, (s, a) => {
  cardBox(s, a.x, a.y, a.w, 0.62);
  T(s, "Grupos de lojas", { x: a.x + 0.1, y: a.y + 0.07, w: 1.5, h: 0.2, fontSize: 10, fontFace: FONTB });
  blocos(s, a.x + 1.6, a.y + 0.17, a.w - 1.75, 0.28, ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"], 0);
  blk(s, a.x, a.y + 0.74, 2.9, 2.7, "Ranking de lojas", "Barras: loja, rede, tipo de unidade e venda", "barras");
  blk(s, a.x + 3.02, a.y + 0.74, a.w - 3.02, 2.7, "Venda mensal por loja", "Matriz com escala de cor e rótulos legíveis", "calor");
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y + 3.56, cw, 1.2, "Lojas ativas", "Pela Receita, por rede", "kpi");
  blk(s, a.x + (cw + 0.12), a.y + 3.56, cw, 1.2, "Venda média por loja", "Por mês, lojas ativas", "kpi");
  blk(s, a.x + 2 * (cw + 0.12), a.y + 3.56, cw, 1.2, "Ativas sem venda", "No período", "kpi");
}, [
  "Quais lojas mais vendem e quantas lojas ativas cada rede tem?",
  "Ranking e barras por loja da Campanha, mais as lojas ativas da base nova (Receita).",
  "Rede e tipo de unidade ao lado do nome da loja. Rótulos legíveis na matriz. A venda por loja por mês depende dos arquivos das redes.",
  "Quais colunas de loja os sócios precisam ver, e se o ranking mostra 15 ou mais lojas.",
]);

// 12 Pagina 6: Share e mercado (pendente)
paginaSlide("Página 6: Share e mercado (aguarda decisão)", 5, (s, a) => {
  RR(s, { rectRadius: 0.1, x: a.x, y: a.y, w: a.w, h: 0.45, fill: { color: TK.surf2 }, line: { color: TK.alert, width: 1 } });
  status(s, "warn", a.x + 0.12, a.y + 0.13, "Pendente", 9.5);
  T(s, "Condicionada à resposta da Intercron sobre a ft_MetaShare e a origem do mercado", { x: a.x + 1.5, y: a.y, w: a.w - 1.6, h: 0.45, fontSize: 10, valign: "middle" });
  const cw = (a.w - 2 * 0.12) / 3;
  blk(s, a.x, a.y + 0.57, cw, 1.0, "Meta de share", "", "none", true);
  blk(s, a.x + (cw + 0.12), a.y + 0.57, cw, 1.0, "Share real", "", "none", true);
  blk(s, a.x + 2 * (cw + 0.12), a.y + 0.57, cw, 1.0, "Diferença em pontos", "", "none", true);
  blk(s, a.x, a.y + 1.69, a.w, 1.6, "Share por rede", "Colunas: meta contra real", "colunas", true);
  blk(s, a.x, a.y + 3.41, a.w, 1.4, "Crescimento do mercado", "Área total e área trabalhada (hoje digitado no painel)", "none", true);
}, [
  "Qual a participação contra a meta de share e como cresce o mercado?",
  "Cartões de share e mercado da página oculta do Desempenho das Redes.",
  "Fica de fora até a Intercron responder sobre a aba ft_MetaShare. O mercado hoje é digitado dentro do painel, sem fonte.",
  "Se a ft_MetaShare continua e quem atualiza o mercado.",
]);

// 13 Decisoes pendentes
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
  T(s, "A coluna Proposta é uma sugestão, ainda sem decisão.", { x: 0.5, y: 6.6, w: 12.3, h: 0.3, fontSize: 12, color: TK.sup });
}

// 14 Proximos passos
{
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Próximos passos", { placeholder: "title" });
  const cols = [
    ["1", "Avaliação", ["Intercron vê o wireframe e diz se faz sentido", "Opcional: mostrar com dados reais de um período", "Ajustes pedidos entram no desenho"]],
    ["2", "Aprovação", ["Páginas 1 a 5 aprovadas conforme o desenho", "Página 6 só com a resposta da Intercron", "Regras de rede, ano anterior e mês parcial decididas"]],
    ["3", "Construção", ["Tabela mensal histórica e regra única de redes na base", "Visuais nativos no tema Nexus, conferidos com valores calculados à parte", "Prints com a Intercron antes de 30/11"]],
  ];
  cols.forEach((c, i) => {
    const x = 0.5 + i * 4.18, w = 3.95;
    cardBox(s, x, 1.4, w, 3.9);
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.25, y: 1.65, w: 0.5, h: 0.5, fill: { color: TK.acc }, line: { color: TK.acc, width: 1 } });
    T(s, c[0], { x: x + 0.25, y: 1.65, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: TK.onAcc, align: "center", valign: "middle" });
    T(s, c[1], { x: x + 0.9, y: 1.65, w: w - 1.1, h: 0.5, fontSize: 22, fontFace: FONTB, valign: "middle" });
    const runs = c[2].map((t, k) => ({ text: t, options: { bullet: true, fontSize: 15, color: TK.text, breakLine: k < c[2].length - 1, paraSpaceAfter: 12 } }));
    T(s, runs, { x: x + 0.25, y: 2.45, w: w - 0.5, h: 2.7, valign: "top", fontSize: 15 });
  });
  T(s, "Prazo combinado: painel unificado completo e novo painel do IQVIA em 30/11/2026.", { x: 0.5, y: 5.6, w: 12.3, h: 0.35, fontSize: 14, color: TK.sup });
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();
