// Wireframe unico do painel IQVIA (paginas 1 e 2 ate agora): tema Nexus escuro, SOMENTE componentes nativos do Power BI,
// menu lateral retratil com a marca da Intercron, filtros retrateis, frase-resumo no topo, dados reais do modelo publicado.
// Ordem das paginas (decisao de 30/11/2026, pelo uso no formulario): 1 Visao geral, 2 Produtos e oportunidades, 3 Mercado,
// 4 Redes e marca exclusiva, 5 Lojas. Dados: acumulado jan a set/2026 contra jan a set/2025 e setembro/2026 (gold, 04/11 e 30/11/2026).
// Uso: node gerar_wireframe_iqvia_v2.js <saida.pptx>                    (versao para a Intercron)
//      COM_ESTUDO=1 node gerar_wireframe_iqvia_v2.js <saida.pptx>       (versao de trabalho: acrescenta o apendice interno)
// Precisa do pptxgenjs (NODE_PATH apontando para a pasta node_modules que o contem).
const pptxgen = require("pptxgenjs");
const SKILL = process.env.PPTX_SKILL || "C:/Users/davih/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/47783398-ff16-4739-a747-b6e35e6c8906/1f2da017-cbc1-4f4e-b4a4-02697f51dfc5/skills/pptx";
let applyTheme = null;
try { applyTheme = require(SKILL + "/scripts/apply_theme.js").applyTheme; } catch (e) { console.log("aviso: apply_theme indisponivel"); }

const SAIDA = process.argv[2] || "wireframe-iqvia-v2.pptx";
const COM_ESTUDO = !!process.env.COM_ESTUDO;
const LOGO_DIR = "G:/Meu Drive/Mind/01-Projetos/Nexus-Marca/svg/";
const LOGO_H = LOGO_DIR + "logo-horizontal-escuro.svg";
const WORDMARK = LOGO_DIR + "wordmark-sem-intelligence-escuro.svg";
const SIMBOLO_COMPLETO = LOGO_DIR + "simbolo-completo-escuro.svg";
const LOGO_IC = "C:/intercron-cloud-pipeline/paineis/ferramentas/assets/intercron-wordmark.png"; // 531 x 83

const TK = {
  bg: "0A0B1E", surf: "14152B", surf2: "1B1D3A", text: "F4F5FA", sup: "9AA0BA", line: "2A2C4D", ctrl: "646A9A",
  acc: "8B6DFF", onAcc: "0A0B1E", acc2: "22D8E8", data: ["8B6DFF", "22D8E8", "A99F8E", "B9A8FF", "5F6B8C"],
  ok: "2EC27E", warn: "F2B84B", bad: "F0545B",
};
const FONT = "Segoe UI", FONTB = "Segoe UI Semibold";
const THEME = { name: "Nexus wireframe escuro", headFontFace: FONTB, bodyFontFace: FONT,
  colors: { dk1: "0A0B1E", lt1: "FFFFFF", dk2: "14152B", lt2: "F4F5FA", accent1: TK.data[0], accent2: TK.data[1], accent3: TK.data[2], accent4: TK.data[3], accent5: TK.data[4], accent6: "5D45E0", hlink: TK.acc2, folHlink: TK.data[3] } };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONTB, bodyFontFace: FONT };
pres.title = "Painel IQVIA: wireframe";
pres.author = "Nexus Intelligence";

pres.defineSlideMaster({ title: "CAPA", background: { color: TK.bg }, objects: [
  { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.75, w: 8.6, h: 1.4, fontSize: 38, fontFace: FONTB, color: TK.text, align: "left", valign: "top", margin: 0 }, text: "" } },
  { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.6, w: 8.0, h: 1.0, fontSize: 16, fontFace: FONT, color: TK.sup, valign: "top", margin: 0 }, text: "" } } ] });
pres.defineSlideMaster({ title: "CONTEUDO", background: { color: TK.bg }, objects: [
  { image: { x: 0.5, y: 0.15, w: 0.75, h: 0.75 * 71 / 240, path: WORDMARK } },
  { text: { text: "WIREFRAME  |  MERCADO E MARCA PRÓPRIA", options: { x: 7.3, y: 0.14, w: 5.53, h: 0.25, fontSize: 8.5, fontFace: "Consolas", color: TK.acc2, align: "right", margin: 0, charSpacing: 1 } } },
  { line: { x: 0.5, y: 0.5, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
  { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.6, w: 12.3, h: 0.62, fontSize: 26, fontFace: FONTB, color: TK.text, align: "left", valign: "middle", margin: 0 }, text: "" } },
  { line: { x: 0.5, y: 7.02, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
  { text: { text: "Nexus Intelligence", options: { x: 0.5, y: 7.08, w: 5, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, margin: 0 } } } ],
  slideNumber: { x: 11.8, y: 7.08, w: 1.03, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, align: "right" } });

// ---------- helpers ----------
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: FONT, color: TK.text }, o));
const R = (s, o) => s.addShape(pres.ShapeType.rect, o);
const RR = (s, o) => s.addShape(pres.ShapeType.roundRect, Object.assign({ rectRadius: 0.05 }, o));
function cardBox(s, x, y, w, h) { RR(s, { x, y, w, h, rectRadius: 0.12, fill: { color: TK.surf }, line: { color: TK.line, width: 1 } }); }
function slicer(s, x, y, w, rotulo, valor, destaque) {
  T(s, rotulo, { x, y, w, h: 0.17, fontSize: 9, color: TK.sup, valign: "top" });
  RR(s, { x, y: y + 0.19, w, h: 0.3, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: destaque ? TK.acc : TK.ctrl, width: destaque ? 1.75 : 1 } });
  T(s, valor, { x: x + 0.08, y: y + 0.19, w: w - 0.4, h: 0.3, fontSize: 10, valign: "middle" });
  T(s, "▾", { x: x + w - 0.3, y: y + 0.19, w: 0.22, h: 0.3, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
}
function botao(s, x, y, w, h, texto, primario) {
  RR(s, { x, y, w, h, rectRadius: h / 2, fill: { color: primario ? TK.acc : TK.surf }, line: { color: primario ? TK.acc : TK.ctrl, width: 1 } });
  T(s, texto, { x, y, w, h, fontSize: 10, bold: !!primario, color: primario ? TK.onAcc : TK.text, align: "center", valign: "middle" });
}
function blocos(s, x, y, w, h, itens, ativo) {
  const gap = 0.06, bw = (w - gap * (itens.length - 1)) / itens.length;
  itens.forEach((t, i) => {
    const on = i === ativo;
    RR(s, { x: x + i * (bw + gap), y, w: bw, h, rectRadius: 0.08, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.ctrl, width: 1 } });
    T(s, t, { x: x + i * (bw + gap), y, w: bw, h, fontSize: 9.5, bold: on, color: on ? TK.onAcc : TK.text, align: "center", valign: "middle" });
  });
}
// menu na ordem de uso: 1 Visao geral, 2 Produtos e oportunidades, 3 Mercado, 4 Redes e marca exclusiva, 5 Lojas
const NAV = ["Visão geral", "Produtos e oportunidades", "Mercado", "Redes e marca exclusiva", "Lojas"];
const ICONES = ["⌂", "▦", "◔", "◎", "▤"];
// fio da historia: onde estamos, o que sustenta, o contexto, onde ha espaco, onde agir
const PROXIMA = ["Continue: o que sustenta (Produtos)  →", "Continue: o contexto (Mercado)  →", "Continue: onde há espaço (Redes)  →", "Continue: onde agir (Lojas)  →", "Fim da história: voltar ao início  ↺"];

function shell(s, ativo, fx, fy, fw, fh, o) {
  o = o || {};
  const recolhido = !!o.recolhido;
  const navW = recolhido ? 0.7 : 1.9;
  RR(s, { x: fx, y: fy, w: fw, h: fh, rectRadius: 0.16, fill: { color: TK.bg }, line: { color: TK.ctrl, width: 1 } });
  RR(s, { x: fx + 0.06, y: fy + 0.06, w: navW - 0.04, h: fh - 0.12, rectRadius: 0.12, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  if (recolhido) {
    RR(s, { x: fx + 0.14, y: fy + 0.28, w: 0.42, h: 0.34, rectRadius: 0.09, fill: { color: TK.surf2 }, line: { color: TK.ctrl, width: 1 } });
    T(s, "≡", { x: fx + 0.14, y: fy + 0.28, w: 0.42, h: 0.34, fontSize: 13, fontFace: "Segoe UI Symbol", align: "center", valign: "middle" });
    NAV.forEach((n, i) => {
      const iy = fy + 1.08 + i * 0.5, on = i === ativo;
      RR(s, { x: fx + 0.14, y: iy, w: 0.42, h: 0.42, rectRadius: 0.1, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.line, width: 0.75 } });
      T(s, ICONES[i], { x: fx + 0.14, y: iy, w: 0.42, h: 0.42, fontSize: 13, fontFace: "Segoe UI Symbol", color: on ? TK.onAcc : TK.text, align: "center", valign: "middle" });
    });
  } else {
    RR(s, { x: fx + 0.14, y: fy + 0.16, w: 1.05, h: 0.34, rectRadius: 0.08, fill: { color: "FFFFFF" }, line: { color: "FFFFFF", width: 0.5 } });
    s.addImage({ path: LOGO_IC, x: fx + 0.21, y: fy + 0.255, w: 0.91, h: 0.91 * 83 / 531 });
    T(s, "Mercado e Marca Própria", { x: fx + 0.16, y: fy + 0.58, w: navW - 0.3, h: 0.18, fontSize: 8.5, color: TK.sup });
    RR(s, { x: fx + navW - 0.4, y: fy + 0.18, w: 0.3, h: 0.28, rectRadius: 0.08, fill: { color: TK.surf2 }, line: { color: TK.ctrl, width: 1 } });
    T(s, "≡", { x: fx + navW - 0.4, y: fy + 0.18, w: 0.3, h: 0.28, fontSize: 12, fontFace: "Segoe UI Symbol", align: "center", valign: "middle" });
    NAV.forEach((n, i) => {
      const iy = fy + 0.95 + i * 0.5, on = i === ativo;
      RR(s, { x: fx + 0.14, y: iy, w: navW - 0.2, h: 0.42, rectRadius: 0.1, fill: { color: on ? TK.acc : TK.surf }, line: { color: on ? TK.acc : TK.line, width: 0.75 } });
      T(s, ICONES[i], { x: fx + 0.2, y: iy, w: 0.3, h: 0.42, fontSize: 11, fontFace: "Segoe UI Symbol", color: on ? TK.onAcc : TK.sup, valign: "middle" });
      T(s, n, { x: fx + 0.5, y: iy, w: navW - 0.62, h: 0.42, fontSize: 8.5, bold: on, color: on ? TK.onAcc : TK.text, valign: "middle" });
    });
  }
  const bx = fx + navW + 0.15, cw = fw - navW - 0.3;
  const mes = o.modo === "mes";
  RR(s, { x: bx, y: fy + 0.08, w: cw, h: 0.36, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1.25 } });
  T(s, o.headline, { x: bx + 0.14, y: fy + 0.08, w: cw - 0.28, h: 0.36, fontSize: 11, valign: "middle" });
  const cy = fy + 0.5, ch = 0.32;
  const btnX = bx + cw - 0.9 - 0.1 - 1.55;
  {    blocos(s, bx, cy, 2.9, ch, ["Acumulado", "Mês", "12 meses"], mes ? 1 : 0);
    RR(s, { x: bx + 3.0, y: cy, w: 1.45, h: ch, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: TK.ctrl, width: 1 } });
    T(s, mes ? "Mês: set/2026" : "Até: set/2026", { x: bx + 3.08, y: cy, w: 1.15, h: ch, fontSize: 9.5, valign: "middle" });
    T(s, "▾", { x: bx + 3.0 + 1.45 - 0.28, y: cy, w: 0.22, h: ch, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
    blocos(s, bx + 4.6, cy, 1.9, ch, ["Faturamento", "Unidades"], 0);
    botao(s, btnX, cy, 1.55, ch, "≡  Filtros", !!o.abertos);
    botao(s, bx + cw - 0.9, cy, 0.9, ch, "Limpar", false);
  }
  RR(s, { rectRadius: 0.1, x: bx, y: cy + ch + 0.06, w: cw, h: 0.26, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  T(s, o.faixa, { x: bx + 0.1, y: cy + ch + 0.06, w: cw - 3.1, h: 0.26, fontSize: 9, color: TK.sup, valign: "middle" });
  // gancho da historia: a proxima pagina (botao de navegacao)
  const prox = PROXIMA[ativo];
  RR(s, { x: bx + cw - 2.95, y: cy + ch + 0.09, w: 2.85, h: 0.2, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1 } });
  T(s, prox, { x: bx + cw - 2.95, y: cy + ch + 0.09, w: 2.85, h: 0.2, fontSize: 8, bold: true, color: TK.acc2, align: "center", valign: "middle" });
  const topo = cy + ch + 0.06 + 0.26 + 0.08;
  return { x: bx, y: topo, w: cw, h: fy + fh - topo - 0.12, btnX, cy, ch, fy };
}

const M12 = ["out", "nov", "dez", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set"];
function chartBase(extra) {
  return Object.assign({ catAxisLabelColor: TK.sup, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 7, valAxisHidden: true,
    valGridLine: { color: TK.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
    plotArea: { fill: { color: TK.surf } }, chartArea: { fill: { color: TK.surf } } }, extra);
}
function linhas(s, x, y, w, h, a, b, nomeA, nomeB) {
  const todos = a.concat(b), mn = Math.min.apply(null, todos), mx = Math.max.apply(null, todos), pad = (mx - mn) * 0.15;
  s.addChart(pres.charts.LINE, [{ name: nomeA, labels: M12, values: a }, { name: nomeB, labels: M12, values: b }],
    chartBase({ x, y, w, h, valAxisMinVal: mn - pad, valAxisMaxVal: mx + pad, chartColors: [TK.data[1], TK.data[0]], lineSize: 2, lineDataSymbolSize: 3, showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7 }));
}
function barras(s, x, y, w, h, labels, values, cor) {
  s.addChart(pres.charts.BAR, [{ name: "Valor", labels, values }],
    chartBase({ x, y, w, h, barDir: "bar", barGapWidthPct: 40, chartColors: Array.isArray(cor) ? cor : [cor || TK.data[0]], catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1 }));
}
function colunasCrescimento(s, x, y, w, h, valores) {
  s.addChart(pres.charts.BAR, [{ name: "Crescimento", labels: ["Mercado", "Rede Assifarma", "Marca própria"], values: valores }],
    chartBase({ x, y, w, h, barDir: "col", barGapWidthPct: 70, chartColors: [TK.data[4], TK.ok, TK.ok], showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 8, dataLabelFormatCode: '+0.0"%"', catAxisLabelFontSize: 8, valAxisMinVal: 0 }));
}
function bloco(s, x, y, w, h, titulo, info) {
  cardBox(s, x, y, w, h);
  T(s, titulo, { x: x + 0.1, y: y + 0.06, w: w - (info ? 0.5 : 0.2), h: 0.2, fontSize: 9, fontFace: FONTB, valign: "top" });
  if (info) T(s, "ⓘ", { x: x + w - 0.32, y: y + 0.05, w: 0.22, h: 0.22, fontSize: 11, fontFace: "Segoe UI Symbol", color: TK.acc2, align: "center", valign: "middle" });
  return { ax: x + 0.08, ay: y + 0.28, aw: w - 0.16, ah: h - 0.34 };
}
// cartao: v = { t, r, ok, up } (seta + cor) ou { neutro: true, r, cor }
function cartao(s, x, y, w, h, titulo, valor, v1, v2, destaque) {
  if (destaque) RR(s, { x, y, w, h, rectRadius: 0.12, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1.75 } }); else cardBox(s, x, y, w, h);
  T(s, titulo, { x: x + 0.1, y: y + 0.05, w: w - 0.2, h: 0.18, fontSize: destaque ? 10 : 9, fontFace: FONTB, color: destaque ? TK.acc2 : TK.text });
  T(s, valor, { x: x + 0.1, y: y + 0.22, w: w - 0.2, h: 0.34, fontSize: destaque ? 22 : 15, fontFace: FONTB, valign: "middle" });
  [v1, v2].forEach((v, i) => {
    const yy = y + 0.58 + i * 0.17;
    if (v.neutro) { T(s, v.r, { x: x + 0.1, y: yy, w: w - 0.2, h: 0.16, fontSize: 7.5, color: v.cor || TK.sup, bold: !!v.cor, valign: "middle" }); return; }
    const col = v.ok ? TK.ok : TK.bad, up = v.up === undefined ? v.ok : v.up;
    T(s, [{ text: (up ? "▲ " : "▼ "), options: { color: col } }, { text: v.t + " ", options: { color: col, bold: true } }, { text: v.r, options: { color: TK.sup } }],
      { x: x + 0.1, y: yy, w: w - 0.2, h: 0.16, fontSize: 7.5, valign: "middle" });
  });
}

// ---------- pagina 1: Visao geral ----------
function pagina1(s, fx, fy, fw, fh, o) {
  const mes = o.modo === "mes";
  const a = shell(s, 0, fx, fy, fw, fh, {
    recolhido: o.recolhido, abertos: o.abertos, modo: o.modo,
    headline: mes
      ? [{ text: "Setembro/2026: ", options: { color: TK.sup } }, { text: "a marca própria cresceu 11,0% contra set/25, acima do mercado (6,8%); contra agosto, caiu 5,3%.", options: { bold: true } }]
      : [{ text: "Em 2026, até setembro: ", options: { color: TK.sup } }, { text: "a marca própria cresceu 18,1% contra 2025, acima da rede (14,1%) e do mercado (10,1%).", options: { bold: true } }],
    faixa: mes ? "Setembro de 2026, contra agosto de 2026 e setembro de 2025  |  Filtros: nenhum" : "Acumulado jan a set/2026, contra jan a set/2025  |  Filtros: nenhum",
  });
  const g = 0.13, tot = a.w - 4 * g, hl = tot * 0.25, cx = (tot - 2 * hl) / 3, ky = a.y, kh = 0.95;
  const vm = (t, r) => ({ ok: true, t, r }), vb = (t, r) => ({ ok: false, t, r });
  const MES = "vs mês anterior", ANO = "vs ano anterior", ne = (r) => ({ neutro: true, r });
  const cx0 = a.x + 2 * (hl + g);
  if (mes) {
    cartao(s, a.x, ky, hl, kh, "Marca própria", "R$ 61,44 Mi", vb("-5,26%", MES), vm("+11,00%", ANO), true);
    cartao(s, a.x + hl + g, ky, hl, kh, "Share MP na rede", "6,97%", vb("-0,05 p.p.", MES), vm("+0,01 p.p.", ANO), true);
    cartao(s, cx0, ky, cx, kh, "Rede Assifarma", "R$ 881,50 Mi", vb("-4,64%", MES), vm("+10,80%", ANO));
    cartao(s, cx0 + (cx + g), ky, cx, kh, "Mercado total", "R$ 22,85 Bi", vb("-2,85%", MES), vm("+6,83%", ANO));
    cartao(s, cx0 + 2 * (cx + g), ky, cx, kh, "Rede no mercado", "3,86%", vb("-0,07 p.p.", MES), vm("+0,14 p.p.", ANO));
  } else {
    cartao(s, a.x, ky, hl, kh, "Marca própria", "R$ 559,56 Mi", vm("+18,13%", ANO), ne("2025: R$ 473,69 Mi"), true);
    cartao(s, a.x + hl + g, ky, hl, kh, "Share MP na rede", "7,19%", vm("+0,24 p.p.", ANO), ne("2025: 6,94%"), true);
    cartao(s, cx0, ky, cx, kh, "Rede Assifarma", "R$ 7,79 Bi", vm("+14,13%", ANO), ne("2025: R$ 6,82 Bi"));
    cartao(s, cx0 + (cx + g), ky, cx, kh, "Mercado total", "R$ 203,52 Bi", vm("+10,07%", ANO), ne("2025: R$ 184,90 Bi"));
    cartao(s, cx0 + 2 * (cx + g), ky, cx, kh, "Rede no mercado", "3,83%", vm("+0,14 p.p.", ANO), ne("2025: 3,69%"));
  }
  const r2 = ky + kh + 0.08, rh2 = 1.78, c3 = (a.w - 2 * 0.12) / 3;
  const b1 = bloco(s, a.x, r2, c3, rh2, "Quem cresceu mais que o mercado?", true);
  colunasCrescimento(s, b1.ax, b1.ay, b1.aw, b1.ah, mes ? [6.83, 10.8, 11.0] : [10.07, 14.13, 18.13]);
  const e3 = bloco(s, a.x + c3 + 0.12, r2, c3, rh2, "Participação por rede (dentro da Rede Assifarma)");
  barras(s, e3.ax, e3.ay, e3.aw, e3.ah, ["Drogal", "Indiana", "Redepharma (Drogavista)", "Redepharma (Nelfarma)", "Minas Brasil", "Farmácias São Paulo"], [35, 32, 7.5, 5.5, 4, 3.5]);
  const ox = a.x + 2 * (c3 + 0.12);
  const o3 = bloco(s, ox, r2, c3, rh2, "Oportunidades abertas por rede");
  botao(s, ox + c3 - 1.25, r2 + 0.04, 1.15, 0.22, "Ver detalhe  →", false);
  T(s, "5.402", { x: ox + 0.1, y: r2 + 0.28, w: 0.95, h: 0.3, fontSize: 18, fontFace: FONTB, valign: "middle" });
  T(s, "produtos da marca própria que a rede ainda não vende", { x: ox + 1.05, y: r2 + 0.28, w: c3 - 1.15, h: 0.3, fontSize: 7.5, color: TK.sup, valign: "middle" });
  barras(s, o3.ax, o3.ay + 0.32, o3.aw, o3.ah - 0.32, ["Rosário", "Drogafarma", "Drogaria Moderna", "Droga Líder", "Redepharma (Drogavista)", "Vale Verde"], [1000, 930, 550, 440, 430, 410], TK.data[1]);
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3, c2 = (a.w - 0.12) / 2;
  const e1 = bloco(s, a.x, r3, c2, rh3, "Evolução mensal: Rede Assifarma (linha 2 = ano anterior)", true);
  linhas(s, e1.ax, e1.ay, e1.aw, e1.ah, [790, 805, 850, 760, 745, 795, 805, 840, 835, 916, 924, 881], [700, 715, 760, 690, 685, 720, 730, 760, 770, 790, 823, 796], "Rede Assifarma", "Ano anterior");
  const e2 = bloco(s, a.x + c2 + 0.12, r3, c2, rh3, "Evolução mensal: Marca própria (linha 2 = ano anterior)", true);
  linhas(s, e2.ax, e2.ay, e2.aw, e2.ah, [55, 56, 59, 51, 50, 56, 58, 62, 60, 65.5, 64.8, 61.4], [47, 48, 52, 45, 44, 49, 51, 54, 53, 56, 58, 55.3], "Marca própria", "Ano anterior");
  if (o.tip) { // dica de ferramenta: passar o mouse na barra da Drogal (participacao por rede)
    const tx = a.x + c3 + 0.12 + 1.2, ty = r2 + 0.55;
    RR(s, { x: tx, y: ty, w: 2.9, h: 1.95, rectRadius: 0.08, fill: { color: TK.bg }, line: { color: TK.acc2, width: 1.25 } });
    T(s, [{ text: "Drogal", options: { bold: true, fontSize: 10, breakLine: true } }, { text: "Marca própria: R$ 155,84 Mi  ", options: { breakLine: false } }, { text: "▲ +21,4% vs ano anterior", options: { color: TK.ok, bold: true, breakLine: true } }, { text: "35% da marca própria da rede; share na rede: 5,64%", options: { color: TK.sup } }], { x: tx + 0.1, y: ty + 0.06, w: 2.7, h: 0.62, fontSize: 7.5, valign: "top" });
    T(s, "Marca própria por mês (R$ Mi)", { x: tx + 0.1, y: ty + 0.7, w: 2.7, h: 0.15, fontSize: 7, color: TK.sup });
    linhas(s, tx + 0.05, ty + 0.82, 2.8, 1.1, [15.48, 15.21, 17.95, 14.41, 15.77, 17.90, 18.01, 18.70, 18.17, 18.31, 17.96, 16.60], [11.70, 11.38, 13.79, 11.88, 12.29, 13.95, 13.31, 14.84, 15.32, 15.48, 16.36, 14.98], "Drogal", "Ano anterior");
  }
  return a;
}

function drawerFiltros(s, a) {
  const w = 5.5, h = 2.95, x = a.btnX + 1.55 - w, y = a.cy + a.ch + 0.06;
  RR(s, { x, y, w, h, rectRadius: 0.14, fill: { color: TK.surf }, line: { color: TK.acc, width: 1.5 } });
  T(s, "Filtros", { x: x + 0.2, y: y + 0.1, w: 2, h: 0.25, fontSize: 12, fontFace: FONTB, valign: "middle" });
  botao(s, x + w - 1.9, y + 0.1, 0.9, 0.26, "Limpar", false);
  botao(s, x + w - 0.95, y + 0.1, 0.8, 0.26, "Fechar  ✕", false);
  T(s, "PRINCIPAIS", { x: x + 0.2, y: y + 0.5, w: 3, h: 0.18, fontSize: 8, fontFace: "Consolas", color: TK.acc2, charSpacing: 1 });
  const sw = (w - 0.4 - 0.3) / 3;
  slicer(s, x + 0.2, y + 0.72, sw, "Rede", "Todas", true);
  slicer(s, x + 0.2 + sw + 0.15, y + 0.72, sw, "Categoria", "Todas");
  slicer(s, x + 0.2 + 2 * (sw + 0.15), y + 0.72, sw, "Loja ou bandeira", "Todas");
  T(s, "MAIS FILTROS", { x: x + 0.2, y: y + 1.4, w: 3, h: 0.18, fontSize: 8, fontFace: "Consolas", color: TK.acc2, charSpacing: 1 });
  const hw = (w - 0.4 - 0.15) / 2;
  slicer(s, x + 0.2, y + 1.62, hw, "Marca", "Todas");
  slicer(s, x + 0.2 + hw + 0.15, y + 1.62, hw, "Laboratório ou fornecedor", "Todos");
  slicer(s, x + 0.2, y + 2.2, hw, "Produto (EAN)", "Todos");
  slicer(s, x + 0.2 + hw + 0.15, y + 2.2, hw, "Marca exclusiva", "Todas");
}

// ---------- pagina 2: Produtos e oportunidades (dados reais, acumulado jan a set/2026) ----------
const TOP8 = [ // produto, R$ Mi 2026, variacao contra 2025, sinal (1 sobe, -1 cai, 0 novo), redes que vendem
  ["Carti Master Cápsulas Cúrcuma x60", 13.29, "+9,2%", 1, "11/12"],
  ["Triane Soro Fisiológico 500 ml", 10.72, "+79,1%", 1, "11/12"],
  ["Borg Magnésio Treonato x60", 7.58, "+20,2%", 1, "11/12"],
  ["Borg Magnésio Dimalato x60", 7.41, "+46,0%", 1, "12/12"],
  ["Flock Baby Fralda Calça Hiper XG x48", 7.27, "-1,2%", -1, "11/12"],
  ["Qualifral Fralda Geriátrica Grande x30", 6.89, "-22,3%", -1, "11/12"],
  ["Flock Baby Fralda Calça Hiper G x60", 6.73, "-18,9%", -1, "11/12"],
  ["Borg 5Mag x60", 6.31, "novo", 0, "11/12"],
];
const LACUNAS_REDE = [["Rosário", 17], ["Farmácias São Paulo", 4], ["Redepharma (Drogavista)", 2], ["Drogafarma", 2], ["Drogaria Cristina", 2], ["Redepharma (Nelfarma)", 1], ["Droga Líder", 1], ["Vale Verde", 1]];
const LISTA_TODAS = [
  ["Carti Master Cápsulas Cúrcuma x60", "Rosário", "13,29", "11/12"],
  ["Triane Soro Fisiológico 500 ml", "Rosário", "10,72", "11/12"],
  ["Borg Magnésio Treonato x60", "Rosário", "7,58", "11/12"],
  ["Flock Baby Fralda Calça Hiper XG x48", "Rosário", "7,27", "11/12"],
  ["Qualifral Fralda Geriátrica Grande x30", "Rosário", "6,89", "11/12"],
];
const LISTA_FSP = [
  ["Cronovit Efervescente Vitamina C Laranja x10", "Farmácias São Paulo", "5,64", "10/12"],
  ["Newflock Papel Higiênico Folha Dupla 12 pague 11", "Farmácias São Paulo", "5,44", "4/12"],
  ["Qualifral Roupa Íntima Adulto Pants G/XG x24", "Farmácias São Paulo", "4,65", "10/12"],
  ["Carti Master Cápsulas 40 mg x60", "Farmácias São Paulo", "4,02", "8/12"],
];

function pagina2(s, fx, fy, fw, fh, o) {
  const sel = o.sel;
  const a = shell(s, 1, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: [{ text: "Em 2026, até setembro: ", options: { color: TK.sup } }, { text: "21% dos produtos somam 80% da marca própria; Rosário concentra 17 das 30 lacunas entre os 20 maiores.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: " + sel + " (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const g = 0.13, tot = a.w - 4 * g, hl = tot * 0.25, cx = (tot - 2 * hl) / 3, ky = a.y, kh = 0.95;
  cartao(s, a.x, ky, hl, kh, "Produtos que somam 80%", "281 (21%)", { neutro: true, r: "de 1.360 produtos com venda" }, { neutro: true, r: "os 10 maiores: 14,0% do total" }, true);
  cartao(s, a.x + hl + g, ky, hl, kh, "Lacunas nos 20 maiores", "30 de 240", { neutro: true, r: "17 em Rosário, a menor rede", cor: TK.warn }, { neutro: true, r: "12,5% das combinações produto x rede" }, true);
  const c0 = a.x + 2 * (hl + g);
  cartao(s, c0, ky, cx, kh, "Lançamentos (IQVIA)", "124 produtos", { neutro: true, r: "R$ 23,2 Mi (4,1% da MP)" }, { neutro: true, r: "no mercado: 1,5%" });
  cartao(s, c0 + (cx + g), ky, cx, kh, "Oportunidades abertas", "5.276", { ok: true, up: false, t: "-9,3%", r: "vs ano anterior" }, { neutro: true, r: "2025: 5.820" });
  // curva de Pareto (pequena): soma acumulada dos produtos, do maior para o menor
  { const px = c0 + 2 * (cx + g);
    cardBox(s, px, ky, cx, kh);
    T(s, "Pareto: 281 = 80%", { x: px + 0.1, y: ky + 0.04, w: cx - 0.2, h: 0.18, fontSize: 9, fontFace: FONTB });
    s.addChart(pres.charts.SCATTER, [
      { name: "Produtos (do maior para o menor)", values: [0, 10, 25, 50, 100, 150, 200, 281, 400, 600, 800, 1000, 1360] },
      { name: "% acumulado da marca própria", values: [0, 13.95, 25.14, 37.87, 54.57, 65.17, 72.27, 80.06, 87.78, 95.07, 98.49, 99.77, 100] },
    ], chartBase({ x: px + 0.05, y: ky + 0.22, w: cx - 0.1, h: kh - 0.26, lineSize: 2, lineDataSymbol: "none", chartColors: [TK.acc2], valAxisHidden: true, catAxisHidden: false, catAxisLabelFontSize: 6, valAxisMinVal: 0, valAxisMaxVal: 100, valGridLine: { color: TK.line, size: 0.5 } }));
  }
  const r2 = ky + kh + 0.08, rh2 = 1.78, wl = (a.w - 0.12) * 0.64, wr = a.w - 0.12 - wl;
  cardBox(s, a.x, r2, wl, rh2);
  T(s, "No top 8, suplementos e soro crescem e as fraldas caem", { x: a.x + 0.1, y: r2 + 0.06, w: wl - 0.5, h: 0.2, fontSize: 9, fontFace: FONTB });
  T(s, "ⓘ", { x: a.x + wl - 0.32, y: r2 + 0.05, w: 0.22, h: 0.22, fontSize: 11, fontFace: "Segoe UI Symbol", color: TK.acc2, align: "center", valign: "middle" });
  const cN = a.x + 0.1, wN = wl * 0.36, cB = cN + wN + 0.05, wB = wl * 0.30, cV = cB + wB + 0.45, cR = a.x + wl - 0.75;
  const hy = r2 + 0.3;
  T(s, "Produto da marca própria", { x: cN, y: hy, w: wN, h: 0.16, fontSize: 7, color: TK.sup, valign: "middle" });
  T(s, "Faturamento (R$ Mi)", { x: cB, y: hy, w: wB + 0.4, h: 0.16, fontSize: 7, color: TK.sup, valign: "middle" });
  T(s, "vs 2025", { x: cV, y: hy, w: 0.8, h: 0.16, fontSize: 7, color: TK.sup, valign: "middle" });
  T(s, "Redes que vendem", { x: cR - 0.15, y: hy, w: 0.85, h: 0.16, fontSize: 7, color: TK.sup, valign: "middle", align: "right" });
  const maxV = TOP8[0][1];
  TOP8.forEach((p, i) => {
    const yy = r2 + 0.48 + i * 0.155;
    T(s, (i + 1) + "  " + p[0], { x: cN, y: yy, w: wN + 0.05, h: 0.15, fontSize: 7, valign: "middle" });
    RR(s, { x: cB, y: yy + 0.025, w: Math.max(0.05, wB * p[1] / maxV), h: 0.1, rectRadius: 0.03, fill: { color: TK.acc }, line: { color: TK.acc, width: 0.25 } });
    T(s, p[1].toFixed(2).replace(".", ","), { x: cB + wB * p[1] / maxV + 0.05, y: yy, w: 0.45, h: 0.15, fontSize: 7, valign: "middle" });
    const col = p[3] >= 0 ? TK.ok : TK.bad;
    T(s, [{ text: (p[3] >= 0 ? "▲ " : "▼ "), options: { color: col } }, { text: p[2], options: { color: col, bold: true } }], { x: cV, y: yy, w: 0.8, h: 0.15, fontSize: 7, valign: "middle" });
    T(s, p[4], { x: cR, y: yy, w: 0.6, h: 0.15, fontSize: 7, color: TK.text, valign: "middle", align: "right" });
  });
  const bx2 = a.x + wl + 0.12;
  const e = bloco(s, bx2, r2, wr, rh2, "Lacunas por rede (dos 20 maiores produtos)", true);
  const cores = LACUNAS_REDE.map((l) => (sel ? (l[0] === sel ? TK.warn : TK.data[4]) : (l[0] === "Rosário" ? TK.warn : TK.data[0])));
  s.addChart(pres.charts.BAR, [{ name: "Lacunas", labels: LACUNAS_REDE.map((l) => l[0]), values: LACUNAS_REDE.map((l) => l[1]) }],
    chartBase({ x: e.ax, y: e.ay, w: e.aw, h: e.ah, barDir: "bar", barGapWidthPct: 35, chartColors: cores, catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7 }));
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3;
  cardBox(s, a.x, r3, a.w, rh3);
  const lista = sel ? LISTA_FSP : LISTA_TODAS;
  T(s, sel ? "O que " + sel + " ainda não vende, entre os 20 maiores produtos" : "Lacunas entre os 20 maiores produtos (todas as redes)", { x: a.x + 0.1, y: r3 + 0.06, w: a.w - 2.0, h: 0.2, fontSize: 9, fontFace: FONTB });
  botao(s, a.x + a.w - 1.55, r3 + 0.04, 1.45, 0.22, "Ver todas  →", false);
  const lx = a.x + 0.1, c1 = a.w * 0.44, c2 = a.w * 0.2, c3 = a.w * 0.2;
  const hy3 = r3 + 0.3;
  T(s, "Produto", { x: lx, y: hy3, w: c1, h: 0.16, fontSize: 7, color: TK.sup });
  T(s, "Rede", { x: lx + c1, y: hy3, w: c2, h: 0.16, fontSize: 7, color: TK.sup });
  T(s, "Faturamento da marca própria (R$ Mi)", { x: lx + c1 + c2, y: hy3, w: c3, h: 0.16, fontSize: 7, color: TK.sup });
  T(s, "Redes que vendem", { x: lx + c1 + c2 + c3, y: hy3, w: a.w * 0.14, h: 0.16, fontSize: 7, color: TK.sup });
  lista.forEach((l, i) => {
    const yy = r3 + 0.48 + i * 0.165;
    if (i % 2 === 0) R(s, { x: a.x + 0.06, y: yy - 0.005, w: a.w - 0.12, h: 0.165, fill: { color: TK.surf2 }, line: { color: TK.surf2, width: 0 } });
    T(s, l[0], { x: lx, y: yy, w: c1 - 0.1, h: 0.155, fontSize: 7.5, valign: "middle" });
    T(s, l[1], { x: lx + c1, y: yy, w: c2, h: 0.155, fontSize: 7.5, valign: "middle", color: TK.warn });
    T(s, l[2], { x: lx + c1 + c2, y: yy, w: c3, h: 0.155, fontSize: 7.5, valign: "middle" });
    T(s, l[3], { x: lx + c1 + c2 + c3, y: yy, w: 0.8, h: 0.155, fontSize: 7.5, valign: "middle" });
  });
  return a;
}

// ---------- pagina 3: Mercado (dados reais, acumulado jan a set/2026 contra jan a set/2025) ----------
const CAT8 = [ // categoria, mercado R$ Bi, cresc. mercado, cresc. rede, rede no mercado (%), variacao (p.p.), sinal
  ["Medicamentos", "109,46", "+11,5%", "+16,7%", 3.40, "+0,15", 1],
  ["Vitaminas", "8,29", "+5,8%", "+14,6%", 4.40, "+0,34", 1],
  ["Analgésicos", "7,29", "+3,9%", "+6,2%", 3.38, "+0,07", 1],
  ["Capilar", "7,18", "+12,7%", "+18,1%", 4.48, "+0,20", 1],
  ["Dermo", "7,14", "+8,5%", "+15,5%", 3.78, "+0,23", 1],
  ["Digestivos e intestinais", "6,18", "+7,0%", "+10,8%", 3.34, "+0,12", 1],
  ["Higiene pessoal", "4,95", "+8,7%", "+9,6%", 4.73, "+0,04", 1],
  ["Fraldas infantis", "4,66", "+5,6%", "+3,8%", 5.58, "-0,09", -1],
];
const LABS_DELTA = [["Lilly", 6.42], ["Eurofarma", 1.46], ["EMS", 1.45], ["Achê", 0.71], ["Saldan Rodrig", 0.53], ["Cifarma", -0.36], ["Novo Nordisk", -2.06]];
const LABS_ABAIXO = [ // laboratorio, mercado R$ Bi, rede no laboratorio, distancia da media (p.p.), se chegasse a media (R$ Mi)
  ["Neo Química", "5,48", "2,30%", "-1,53", "84"],
  ["Teuto Brasileiro", "3,31", "1,54%", "-2,28", "76"],
  ["Geolab", "1,97", "1,45%", "-2,38", "47"],
  ["Legrand Pharma", "1,86", "1,63%", "-2,20", "41"],
  ["Novo Nordisk", "3,50", "2,71%", "-1,11", "39"],
];
const FRALDA_DELTA = [["P&G", 153.4], ["Kimberly Clark", 144.5], ["Softys", -0.1], ["Santher", -12.4], ["Softys Falcon", -37.2]];
const FRALDA_LABS = [ // laboratorio, mercado R$ Mi, cresc. mercado, rede no laboratorio, variacao (p.p.)
  ["P&G", "1.546", "+11,0%", "4,06%", "-0,51"],
  ["Kimberly Clark", "1.114", "+14,9%", "6,68%", "+0,68"],
  ["Softys", "743", "0,0%", "5,21%", "-0,55"],
  ["Softys Falcon", "179", "-17,2%", "6,15%", "-0,49"],
  ["Santher", "156", "-7,4%", "11,30%", "+1,43"],
];

function pagina3(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = categoria "Fraldas infantis" selecionada na tabela
  const a = shell(s, 2, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Fraldas infantis, até set: ", options: { color: TK.sup } }, { text: "mercado +5,6% e rede +3,8%; a rede perde participação em 3 dos 5 maiores laboratórios.", options: { bold: true } }]
      : [{ text: "Em 2026, até set: ", options: { color: TK.sup } }, { text: "mercado +10,1% e rede +14,1%; a rede ganha participação em 13 das 15 maiores categorias e perde em fraldas infantis.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: Fraldas infantis (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const g = 0.13, tot = a.w - 4 * g, hl = tot * 0.25, cx = (tot - 2 * hl) / 3, ky = a.y, kh = 0.95;
  const c0 = a.x + 2 * (hl + g);
  if (!sel) {
    cartao(s, a.x, ky, hl, kh, "Mercado total", "R$ 203,52 Bi", { ok: true, t: "+10,07%", r: "vs ano anterior" }, { neutro: true, r: "2025: R$ 184,90 Bi" }, true);
    cartao(s, a.x + hl + g, ky, hl, kh, "Rede no mercado", "3,83%", { ok: true, t: "+0,14 p.p.", r: "vs ano anterior" }, { neutro: true, r: "2025: 3,69%" }, true);
    cartao(s, c0, ky, cx, kh, "Medicamentos", "R$ 109,46 Bi", { ok: true, t: "+11,5%", r: "vs ano anterior" }, { neutro: true, r: "54% do mercado" });
    cartao(s, c0 + (cx + g), ky, cx, kh, "Categorias com ganho de share", "13 de 15", { neutro: true, r: "entre as 15 maiores" }, { neutro: true, r: "perde em 1: fraldas infantis", cor: TK.warn });
    cartao(s, c0 + 2 * (cx + g), ky, cx, kh, "Laboratório Assifarma", "79º de 5.809", { neutro: true, r: "99% das vendas na própria rede" }, { neutro: true, r: "" });
  } else {
    cartao(s, a.x, ky, hl, kh, "Mercado: fraldas infantis", "R$ 4,66 Bi", { ok: true, t: "+5,6%", r: "vs ano anterior" }, { neutro: true, r: "2025: R$ 4,41 Bi" }, true);
    cartao(s, a.x + hl + g, ky, hl, kh, "Rede na categoria", "5,58%", { ok: false, t: "-0,09 p.p.", r: "vs ano anterior" }, { neutro: true, r: "2025: 5,67%" }, true);
    cartao(s, c0, ky, cx, kh, "Rede (R$)", "R$ 259,77 Mi", { ok: true, t: "+3,8%", r: "vs ano anterior" }, { neutro: true, r: "2025: R$ 250,14 Mi" });
    cartao(s, c0 + (cx + g), ky, cx, kh, "Marca própria na categoria", "R$ 48,37 Mi", { neutro: true, r: "19% da rede na categoria" }, { neutro: true, r: "" });
    cartao(s, c0 + 2 * (cx + g), ky, cx, kh, "Laboratórios com perda", "3 de 5", { neutro: true, r: "entre os 5 maiores da categoria", cor: TK.warn }, { neutro: true, r: "" });
  }
  // faixa 2: categorias (esquerda) e quem puxa o mercado (direita)
  const r2 = ky + kh + 0.08, rh2 = 1.78, wl = (a.w - 0.12) * 0.64, wr = a.w - 0.12 - wl;
  cardBox(s, a.x, r2, wl, rh2);
  T(s, "A rede ganha participação em quase todas as grandes categorias; fraldas infantis é a exceção", { x: a.x + 0.1, y: r2 + 0.06, w: wl - 0.5, h: 0.2, fontSize: 9, fontFace: FONTB });
  T(s, "ⓘ", { x: a.x + wl - 0.32, y: r2 + 0.05, w: 0.22, h: 0.22, fontSize: 11, fontFace: "Segoe UI Symbol", color: TK.acc2, align: "center", valign: "middle" });
  const X0 = a.x + 0.1, W = wl - 0.2;
  const cols = [0, W * 0.26, W * 0.38, W * 0.51, W * 0.63, W * 0.90]; // categoria, mercado, cresc. mercado, cresc. rede, rede no mercado (barra), variacao
  const hy = r2 + 0.3;
  ["Categoria", "R$ Bi", "Cresc. mercado", "Cresc. rede", "Rede no mercado", "vs 2025 (p.p.)"].forEach((t, i) => T(s, t, { x: X0 + cols[i], y: hy, w: (i === 4 ? W * 0.26 : W * 0.12), h: 0.16, fontSize: 7, color: TK.sup, valign: "middle" }));
  CAT8.forEach((c, i) => {
    const yy = r2 + 0.48 + i * 0.155;
    if (sel && c[0] === "Fraldas infantis") RR(s, { x: a.x + 0.05, y: yy - 0.005, w: wl - 0.1, h: 0.16, rectRadius: 0.04, fill: { color: TK.surf2 }, line: { color: TK.warn, width: 1 } });
    T(s, c[0], { x: X0 + cols[0], y: yy, w: W * 0.27, h: 0.15, fontSize: 7, valign: "middle", bold: c[6] < 0 });
    T(s, c[1], { x: X0 + cols[1], y: yy, w: W * 0.11, h: 0.15, fontSize: 7, valign: "middle" });
    T(s, c[2], { x: X0 + cols[2], y: yy, w: W * 0.12, h: 0.15, fontSize: 7, valign: "middle" });
    T(s, c[3], { x: X0 + cols[3], y: yy, w: W * 0.11, h: 0.15, fontSize: 7, valign: "middle", color: c[6] < 0 ? TK.bad : TK.text });
    const bw = W * 0.2 * c[4] / 6;
    RR(s, { x: X0 + cols[4], y: yy + 0.025, w: Math.max(0.05, bw), h: 0.1, rectRadius: 0.03, fill: { color: c[6] < 0 ? TK.warn : TK.acc }, line: { color: c[6] < 0 ? TK.warn : TK.acc, width: 0.25 } });
    T(s, String(c[4]).replace(".", ",") + "%", { x: X0 + cols[4] + bw + 0.05, y: yy, w: 0.45, h: 0.15, fontSize: 7, valign: "middle" });
    const col = c[6] >= 0 ? TK.ok : TK.bad;
    T(s, [{ text: (c[6] >= 0 ? "▲ " : "▼ "), options: { color: col } }, { text: c[5], options: { color: col, bold: true } }], { x: X0 + cols[5], y: yy, w: W * 0.1, h: 0.15, fontSize: 7, valign: "middle" });
  });
  const bx2 = a.x + wl + 0.12;
  const dados = sel ? FRALDA_DELTA : LABS_DELTA;
  const e = bloco(s, bx2, r2, wr, rh2, sel ? "Quem puxa fraldas infantis (variação em R$ Mi)" : "Quem puxa o mercado (variação em R$ Bi)", true);
  s.addChart(pres.charts.BAR, [{ name: "Variação", labels: dados.map((d) => d[0]), values: dados.map((d) => d[1]) }],
    chartBase({ x: e.ax, y: e.ay, w: e.aw, h: e.ah, barDir: "bar", barGapWidthPct: 35, chartColors: dados.map((d) => (d[1] >= 0 ? TK.ok : TK.bad)), catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, catAxisLabelPos: "low",
      valAxisMinVal: Math.min.apply(null, dados.map((d) => d[1])) * 2.6, valAxisMaxVal: Math.max.apply(null, dados.map((d) => d[1])) * 1.3,
      showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7, dataLabelFormatCode: '+0.0#;-0.0#' }));
  // faixa 3: lista (laboratorios abaixo da media, ou laboratorios da categoria selecionada)
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3;
  cardBox(s, a.x, r3, a.w, rh3);
  T(s, sel ? "Laboratórios de fraldas infantis: onde a rede perde participação" : "Grandes laboratórios com a rede abaixo da média (3,83% do mercado)", { x: a.x + 0.1, y: r3 + 0.06, w: a.w - 2.0, h: 0.2, fontSize: 9, fontFace: FONTB });
  botao(s, a.x + a.w - 1.55, r3 + 0.04, 1.45, 0.22, "Ver todos  →", false);
  const lx = a.x + 0.1, cw5 = [a.w * 0.30, a.w * 0.15, a.w * 0.16, a.w * 0.17, a.w * 0.20];
  const cab = sel ? ["Laboratório", "Mercado (R$ Mi)", "Cresc. mercado", "Rede no laboratório", "vs 2025 (p.p.)"] : ["Laboratório", "Mercado (R$ Bi)", "Rede no laboratório", "Distância da média (p.p.)", "Se chegasse à média (R$ Mi)"];
  const linhas = sel ? FRALDA_LABS : LABS_ABAIXO;
  const hy3 = r3 + 0.3;
  let px = lx;
  cab.forEach((t, i) => { T(s, t, { x: px, y: hy3, w: cw5[i], h: 0.16, fontSize: 7, color: TK.sup }); px += cw5[i]; });
  linhas.forEach((l, i) => {
    const yy = r3 + 0.48 + i * 0.165;
    if (i % 2 === 0) R(s, { x: a.x + 0.06, y: yy - 0.005, w: a.w - 0.12, h: 0.165, fill: { color: TK.surf2 }, line: { color: TK.surf2, width: 0 } });
    let qx = lx;
    l.forEach((t, j) => {
      let cor = TK.text;
      if (sel && j === 4) cor = t.startsWith("-") ? TK.bad : TK.ok;
      if (!sel && j === 3) cor = TK.bad;
      T(s, (sel && j === 4 ? (t.startsWith("-") ? "▼ " : "▲ ") : "") + t, { x: qx, y: yy, w: cw5[j], h: 0.155, fontSize: 7.5, valign: "middle", color: cor });
      qx += cw5[j];
    });
  });
  return a;
}

// ---------- pagina 4: Redes e marca exclusiva (dados reais, acumulado jan a set/2026) ----------
const REDES4 = [ // rede, venda da rede (R$ Bi), share da marca propria (%), posicao do rotulo (r, l, a, b), marca propria (R$ Mi), abaixo da media
  ["Rosário", 0.0502, 2.31, "r", 1.16, true],
  ["Drogaria Cristina", 0.0782, 10.52, "r", 8.23, false],
  ["Vale Verde", 0.0992, 8.82, "b", 8.75, false],
  ["Drogafarma", 0.1578, 5.58, "r", 8.80, true],
  ["Drogaria Moderna", 0.2085, 8.94, "b", 18.63, false],
  ["Farmácias São Paulo", 0.2598, 11.19, "r", 29.07, false],
  ["Droga Líder", 0.2898, 7.66, "b", 22.20, false],
  ["Minas Brasil", 0.3409, 9.25, "a", 31.54, false],
  ["Redepharma (Nelfarma)", 0.4405, 8.77, "b", 38.62, false],
  ["Redepharma (Drogavista)", 0.5894, 6.72, "r", 39.59, true],
  ["Indiana", 2.4877, 7.87, "l", 195.73, false],
  ["Drogal", 2.7635, 5.64, "b", 155.84, true],
];
const ME9 = [ // marca exclusiva, mercado (R$ Mi), variacao contra 2025
  ["Raia Drogasil", 1494.7, "+12,1%"], ["Pague Menos", 761.0, "+6,7%"], ["Assifarma (marca própria)", 564.9, "+15,2%"],
  ["DPSP", 503.7, "+11,6%"], ["Panvel", 317.1, "+13,8%"], ["Drogaria Araujo", 133.7, "+12,7%"],
  ["Unifabra", 120.7, "+18,0%"], ["D1000", 116.3, "+14,8%"], ["Nissei", 65.4, "+13,0%"],
];
const DROGAL_PROD = [ // produto, MP total (R$ Mi), Drogal (R$ Mi), % do produto na Drogal, distancia ate o esperado (R$ Mi)
  ["Qualifral Fralda Geriátrica Grande x30", "6,89", "0,03", "0,4%", "2,42"],
  ["Newflock Papel Higiênico 12 pague 11", "5,44", "0,20", "3,8%", "1,73"],
  ["Qualifral Fralda Geriátrica Extra Grande x26", "4,50", "0,01", "0,3%", "1,59"],
  ["Flock Baby Fralda Calça Hiper XG x48", "7,27", "1,33", "18,3%", "1,25"],
  ["Qualifral Roupa Íntima Pants Classic G/XG x32", "3,56", "0,02", "0,5%", "1,25"],
  ["Flock Baby Fralda Calça Hiper G x60", "6,73", "1,16", "17,3%", "1,23"],
];
function chip(s, x, y, w, h, label, valor, nota, corNota, destaque) {
  RR(s, { x, y, w, h, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: destaque ? TK.acc : TK.line, width: destaque ? 1.5 : 0.75 } });
  T(s, label, { x: x + 0.08, y: y + 0.04, w: w - 0.16, h: 0.15, fontSize: 7.5, color: TK.sup, valign: "middle" });
  T(s, valor, { x: x + 0.08, y: y + 0.19, w: w - 0.16, h: 0.26, fontSize: 14, fontFace: FONTB, valign: "middle" });
  T(s, nota, { x: x + 0.08, y: y + h - 0.19, w: w - 0.16, h: 0.16, fontSize: 7, color: corNota || TK.sup, valign: "middle", bold: !!corNota });
}
function titulo(s, x, y, w, texto, info, h) {
  T(s, texto, { x: x + 0.1, y: y + 0.06, w: w - (info ? 0.5 : 0.2), h: h || 0.2, fontSize: 9, fontFace: FONTB, valign: "top" });
  if (info) T(s, "ⓘ", { x: x + w - 0.32, y: y + 0.05, w: 0.22, h: 0.22, fontSize: 11, fontFace: "Segoe UI Symbol", color: TK.acc2, align: "center", valign: "middle" });
}

// simulador de share-alvo (parametro "e se"): alvo em %, rede selecionada = Drogal (rede R$ 2.763,47 Mi; share atual 5,64%)
function simulador(s, x, y, w, h, alvo) {
  RR(s, { x, y, w, h, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1.5 } });
  T(s, "Simulador: share-alvo da rede", { x: x + 0.08, y: y + 0.04, w: w - 0.16, h: 0.15, fontSize: 7.5, color: TK.sup, valign: "middle" });
  if (alvo === null) { T(s, "Clique em uma rede", { x: x + 0.08, y: y + 0.22, w: w - 0.16, h: 0.4, fontSize: 9.5, fontFace: FONTB, valign: "middle" }); return; }
  const tx = x + 0.12, tw = w - 0.24, pos = Math.max(0, Math.min(1, (alvo - 5) / 7));
  s.addShape(pres.ShapeType.line, { x: tx, y: y + 0.3, w: tw, h: 0, line: { color: TK.ctrl, width: 2 } });
  s.addShape(pres.ShapeType.line, { x: tx, y: y + 0.3, w: tw * pos, h: 0, line: { color: TK.acc2, width: 2.5 } });
  s.addShape(pres.ShapeType.ellipse, { x: tx + tw * pos - 0.06, y: y + 0.24, w: 0.12, h: 0.12, fill: { color: TK.acc2 }, line: { color: "FFFFFF", width: 1 } });
  const pot = (alvo - 5.64) / 100 * 2763.47;
  T(s, [{ text: "Alvo " + alvo.toFixed(2).replace(".", ",") + "%  ", options: { color: TK.sup } }, { text: "≈ +R$ " + Math.round(pot) + " Mi", options: { bold: true, color: TK.acc2, fontSize: 11 } }], { x: x + 0.08, y: y + 0.4, w: w - 0.16, h: 0.22, fontSize: 8, valign: "middle" });
}

function pagina4(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = bolha da Drogal selecionada
  const a = shell(s, 3, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Drogal, até set: ", options: { color: TK.sup } }, { text: "share da marca própria de 5,64%, 1,55 p.p. abaixo da média; o espaço está nas fraldas e no papel higiênico.", options: { bold: true } }]
      : [{ text: "Até set/2026: ", options: { color: TK.sup } }, { text: "a marca própria é a 3ª maior marca exclusiva e a que mais cresce das 5 maiores; 4 de 12 redes estão abaixo da média.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: Drogal (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  if (process.env.NO_P4) return a;
  const wA = a.w * 0.60, wB = a.w - wA - 0.12, bx = a.x + wA + 0.12;
  // ---- zona A: redes (dispersao) ----
  cardBox(s, a.x, a.y, wA, a.h);
  titulo(s, a.x, a.y, wA, "Redes: tamanho, share da marca própria e a média", true);
  const cw3 = (wA - 0.2 - 0.2) / 3, cy = a.y + 0.3, chh = 0.66;
  if (!sel) {
    chip(s, a.x + 0.1, cy, cw3, chh, "Share da marca própria na rede", "7,19%", "▲ +0,24 p.p. vs ano anterior", TK.ok);
    chip(s, a.x + 0.2 + cw3, cy, cw3, chh, "Redes abaixo da média", "4 de 12", "Drogal, Drogavista e mais 2", TK.warn, true);
    simulador(s, a.x + 0.3 + 2 * cw3, cy, cw3, chh, null);
  } else {
    chip(s, a.x + 0.1, cy, cw3, chh, "Share da marca própria na Drogal", "5,64%", "▼ 1,55 p.p. abaixo da média", TK.bad, true);
    chip(s, a.x + 0.2 + cw3, cy, cw3, chh, "Marca própria na Drogal", "R$ 155,84 Mi", "▲ +21,4% vs ano anterior", TK.ok);
    simulador(s, a.x + 0.3 + 2 * cw3, cy, cw3, chh, o.alvo || 7.19);
  }
  const px = a.x + 0.65, py = a.y + 1.32, pw = wA - 0.9, ph = a.h - 1.32 - 0.5;
  const lx = (v) => px + pw * (Math.log10(v) - Math.log10(0.04)) / (Math.log10(4) - Math.log10(0.04));
  const ly = (v) => py + ph * (1 - v / 12);
  [0, 3, 6, 9, 12].forEach((v) => {
    s.addShape(pres.ShapeType.line, { x: px, y: ly(v), w: pw, h: 0, line: { color: TK.line, width: 0.5 } });
    T(s, v + "%", { x: px - 0.4, y: ly(v) - 0.08, w: 0.34, h: 0.16, fontSize: 7, color: TK.sup, align: "right", valign: "middle" });
  });
  [[0.05, "50 Mi"], [0.1, "100 Mi"], [0.5, "500 Mi"], [1, "1 Bi"], [3, "3 Bi"]].forEach((t) => T(s, t[1], { x: lx(t[0]) - 0.3, y: py + ph + 0.04, w: 0.6, h: 0.15, fontSize: 7, color: TK.sup, align: "center" }));
  T(s, "Faturamento da rede (escala logarítmica)", { x: px, y: py + ph + 0.2, w: pw, h: 0.16, fontSize: 7.5, color: TK.sup, align: "center" });
  T(s, "Share da marca própria", { x: a.x + 0.1, y: py - 0.22, w: 1.6, h: 0.16, fontSize: 7.5, color: TK.sup });
  // linha da media (7,19%)
  s.addShape(pres.ShapeType.line, { x: px, y: ly(7.19), w: pw, h: 0, line: { color: TK.acc2, width: 1.25, dashType: "dash" } });
  T(s, "média 7,19%", { x: px + 0.05, y: ly(7.19) - 0.17, w: 0.9, h: 0.15, fontSize: 7.5, color: TK.acc2, align: "left", bold: true });
  REDES4.forEach((r) => {
    const d = 0.12 + 0.5 * Math.sqrt(r[4] / 195.73), cxp = lx(r[1]), cyp = ly(r[2]);
    const isSel = sel && r[0] === "Drogal";
    const cor = sel ? (isSel ? TK.warn : TK.ctrl) : (r[5] ? TK.warn : TK.acc);
    s.addShape(pres.ShapeType.ellipse, { x: cxp - d / 2, y: cyp - d / 2, w: d, h: d, fill: { color: cor, transparency: sel && !isSel ? 65 : 25 }, line: { color: isSel ? "FFFFFF" : cor, width: isSel ? 2 : 0.75 } });
    const tw = 1.3, th = 0.14, pos = r[3];
    const tx = pos === "r" ? cxp + d / 2 + 0.03 : pos === "l" ? cxp - d / 2 - 0.03 - tw : cxp - tw / 2;
    const ty = pos === "a" ? cyp - d / 2 - th - 0.01 : pos === "b" ? cyp + d / 2 + 0.01 : cyp - th / 2;
    T(s, r[0], { x: tx, y: ty, w: tw, h: th, fontSize: 6.5, color: sel && !isSel ? TK.sup : TK.text, bold: isSel, align: pos === "r" ? "left" : pos === "l" ? "right" : "center", valign: "middle" });
  });
  T(s, "Tamanho da bolha: faturamento da marca própria", { x: px, y: a.y + a.h - 0.22, w: pw, h: 0.15, fontSize: 7, color: TK.sup });
  if (o.tip) { // dica de ferramenta: passar o mouse na bolha da Drogal (sem clicar)
    const d = 0.12 + 0.5 * Math.sqrt(155.84 / 195.73), bxp = lx(2.7635) - d / 2 - 3.15, byp = ly(5.64) - 1.35;
    RR(s, { x: bxp, y: byp, w: 3.0, h: 2.0, rectRadius: 0.08, fill: { color: TK.bg }, line: { color: TK.acc2, width: 1.25 } });
    T(s, [{ text: "Drogal", options: { bold: true, fontSize: 10, breakLine: true } }, { text: "Rede R$ 2,76 Bi, marca própria R$ 155,84 Mi", options: { breakLine: true } }, { text: "Share 5,64%: 1,55 p.p. abaixo da média", options: { color: TK.warn, bold: true } }],
      { x: bxp + 0.1, y: byp + 0.06, w: 2.8, h: 0.5, fontSize: 7.5, valign: "top" });
    T(s, "Share da marca própria na rede, mês a mês (%)", { x: bxp + 0.1, y: byp + 0.58, w: 2.8, h: 0.15, fontSize: 7, color: TK.sup });
    const sh = (m, r) => m.map((v, k) => Number((v / r[k] * 100).toFixed(2)));
    linhas(s, bxp + 0.05, byp + 0.72, 2.9, 1.25,
      sh([15.48, 15.21, 17.95, 14.41, 15.77, 17.90, 18.01, 18.70, 18.17, 18.31, 17.96, 16.60], [286.4, 284.3, 298.1, 284.6, 273.2, 314.2, 299.9, 322.0, 313.6, 319.7, 329.5, 306.8]),
      sh([11.70, 11.38, 13.79, 11.88, 12.29, 13.95, 13.31, 14.84, 15.32, 15.48, 16.36, 14.98], [224.8, 223.6, 233.4, 223.5, 218.6, 250.2, 246.1, 275.6, 266.6, 269.0, 289.2, 274.3]), "Drogal", "Ano anterior");
  }
  // ---- zona B: marcas exclusivas, ou o que a Drogal vende abaixo do esperado ----
  cardBox(s, bx, a.y, wB, a.h);
  titulo(s, bx, a.y, wB, sel ? "Drogal: onde a marca própria vende menos do que o peso da rede (esperado: 35,5% de cada produto)" : o.forn ? "Cinco fornecedores respondem por 48% da venda de marca própria, e Eurofral e Adv Farma crescem mais de 50%" : "A marca própria da Assifarma é a 3ª maior marca exclusiva e a que mais cresce entre as 5 maiores", true, 0.36);
  const cwB = (wB - 0.2 - 0.1) / 2, cyB = a.y + 0.46;
  if (!sel && o.forn) {
    blocos(s, bx + 0.1, cyB, wB - 0.2, 0.26, ["Marcas exclusivas", "Fornecedores"], 1);
    const FORN = [["CCM", 72.1, "-3,2%"], ["Forhealth", 57.4, "+11,6%"], ["HL Caps", 57.3, "+4,8%"], ["Eurofral", 40.3, "+53,4%"], ["Grupo Viveo", 39.0, "-1,7%"], ["Vita Células", 19.7, "-8,5%"], ["Adv Farma", 17.4, "+57,5%"], ["Nutriex", 16.7, "-11,5%"], ["Flora", 14.3, "+6,0%"], ["Gallia", 14.0, "-2,8%"]];
    const cyF = cyB + 0.34;
    chip(s, bx + 0.1, cyF, cwB, chh, "5 maiores fornecedores", "48%", "da venda de marca própria", TK.warn, true);
    chip(s, bx + 0.2 + cwB, cyF, cwB, chh, "Maior fornecedor: CCM", "12,9%", "▼ -3,2% vs ano anterior", TK.bad);
    const X0 = bx + 0.1, W = wB - 0.2, hyB = cyF + chh + 0.08, rowH = Math.min(0.2, (a.y + a.h - hyB - 0.25) / 10);
    T(s, "Fornecedor", { x: X0, y: hyB, w: W * 0.36, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "Venda na rede (R$ Mi)", { x: X0 + W * 0.36, y: hyB, w: W * 0.45, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "vs 2025", { x: X0 + W * 0.84, y: hyB, w: W * 0.16, h: 0.16, fontSize: 7, color: TK.sup });
    FORN.forEach((f, i) => {
      const yy = hyB + 0.2 + i * rowH, bw = W * 0.30 * f[1] / 72.1, neg = f[2].startsWith("-");
      T(s, f[0], { x: X0, y: yy, w: W * 0.36, h: rowH - 0.02, fontSize: 7.5, valign: "middle" });
      RR(s, { x: X0 + W * 0.36, y: yy + 0.035, w: Math.max(0.05, bw), h: rowH - 0.08, rectRadius: 0.03, fill: { color: TK.acc }, line: { color: TK.acc, width: 0.25 } });
      T(s, f[1].toFixed(1).replace(".", ","), { x: X0 + W * 0.36 + bw + 0.04, y: yy, w: 0.5, h: rowH - 0.02, fontSize: 7, valign: "middle" });
      T(s, [{ text: neg ? "▼ " : "▲ ", options: { color: neg ? TK.bad : TK.ok } }, { text: f[2], options: { color: neg ? TK.bad : TK.ok, bold: true } }], { x: X0 + W * 0.84, y: yy, w: W * 0.16, h: rowH - 0.02, fontSize: 7, valign: "middle" });
    });
  } else if (!sel) {
    blocos(s, bx + 0.1, cyB - 0.0, wB - 0.2, 0.26, ["Marcas exclusivas", "Fornecedores"], 0);
    chip(s, bx + 0.1, cyB + 0.34, cwB, chh, "Marcas exclusivas no mercado", "R$ 4,18 Bi", "▲ +11,7% · 2,1% do mercado", TK.ok);
    chip(s, bx + 0.2 + cwB, cyB + 0.34, cwB, chh, "Peso da Assifarma nelas", "13,5%", "2025: 13,1%", null, true);
    const X0 = bx + 0.1, W = wB - 0.2, hyB = cyB + 0.34 + chh + 0.08;
    T(s, "Marca exclusiva", { x: X0, y: hyB, w: W * 0.4, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "Mercado (R$ Mi)", { x: X0 + W * 0.40, y: hyB, w: W * 0.4, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "vs 2025", { x: X0 + W * 0.84, y: hyB, w: W * 0.16, h: 0.16, fontSize: 7, color: TK.sup });
    const maxM = ME9[0][1], rowH = Math.min(0.22, (a.y + a.h - hyB - 0.25) / 9);
    ME9.forEach((m, i) => {
      const yy = hyB + 0.2 + i * rowH, eu = m[0].startsWith("Assifarma");
      if (eu) RR(s, { x: bx + 0.05, y: yy - 0.01, w: wB - 0.1, h: rowH, rectRadius: 0.04, fill: { color: TK.surf2 }, line: { color: TK.acc2, width: 1 } });
      T(s, m[0], { x: X0, y: yy, w: W * 0.4, h: rowH - 0.02, fontSize: 7.5, valign: "middle", bold: eu });
      const bw = W * 0.30 * m[1] / maxM;
      RR(s, { x: X0 + W * 0.40, y: yy + 0.04, w: Math.max(0.05, bw), h: rowH - 0.1, rectRadius: 0.03, fill: { color: eu ? TK.acc2 : TK.acc }, line: { color: eu ? TK.acc2 : TK.acc, width: 0.25 } });
      T(s, m[1].toFixed(1).replace(".", ","), { x: X0 + W * 0.40 + bw + 0.04, y: yy, w: 0.5, h: rowH - 0.02, fontSize: 7, valign: "middle" });
      T(s, [{ text: "▲ ", options: { color: TK.ok } }, { text: m[2], options: { color: TK.ok, bold: true } }], { x: X0 + W * 0.84, y: yy, w: W * 0.16, h: rowH - 0.02, fontSize: 7, valign: "middle" });
    });
  } else {
    chip(s, bx + 0.1, cyB, cwB, chh, "Abaixo do esperado (6 produtos)", "R$ 9,5 Mi", "soma das distâncias", TK.warn, true);
    chip(s, bx + 0.2 + cwB, cyB, cwB, chh, "Qualifral geriátrica e pants", "0,3% a 0,5%", "do produto está na Drogal");
    const X0 = bx + 0.1, W = wB - 0.2, hyB = cyB + chh + 0.1;
    const cwx = [W * 0.40, W * 0.14, W * 0.14, W * 0.15, W * 0.17];
    ["Produto", "MP total (R$ Mi)", "Drogal (R$ Mi)", "% na Drogal", "Distância (R$ Mi)"].forEach((t, i) => T(s, t, { x: X0 + cwx.slice(0, i).reduce((p, q) => p + q, 0), y: hyB, w: cwx[i], h: 0.3, fontSize: 6.5, color: TK.sup, valign: "top" }));
    DROGAL_PROD.forEach((l, i) => {
      const yy = hyB + 0.34 + i * 0.27;
      if (i % 2 === 0) R(s, { x: bx + 0.05, y: yy - 0.01, w: wB - 0.1, h: 0.27, fill: { color: TK.surf2 }, line: { color: TK.surf2, width: 0 } });
      let qx = X0;
      l.forEach((t, j) => { T(s, t, { x: qx, y: yy, w: cwx[j] - 0.04, h: 0.25, fontSize: 7, valign: "middle", color: j === 4 ? TK.warn : TK.text, bold: j === 4 }); qx += cwx[j]; });
    });
    botao(s, bx + wB - 1.75, a.y + a.h - 0.36, 1.65, 0.26, "Ver na página 2  →", false);
  }
  return a;
}

// ---------- pagina 5: Lojas (dados reais, acumulado jan a set/2026) ----------
const BRASIL = [[-60.0, 5.3], [-57.5, 2.0], [-54.0, 2.3], [-51.5, 4.3], [-50.0, 1.5], [-50.3, -0.3], [-48.0, -0.8], [-46.0, -1.0], [-44.2, -2.4], [-41.5, -2.9], [-39.0, -3.0], [-37.0, -4.8], [-35.2, -5.2], [-34.8, -7.2], [-35.0, -8.5], [-36.0, -9.8], [-37.2, -11.0], [-38.5, -13.0], [-39.0, -15.5], [-39.2, -17.8], [-40.2, -20.0], [-41.0, -22.0], [-42.5, -23.0], [-44.5, -23.4], [-46.5, -24.2], [-48.2, -25.5], [-48.6, -27.5], [-49.5, -29.5], [-51.5, -31.5], [-53.4, -33.7], [-55.5, -31.0], [-57.6, -30.2], [-56.0, -28.2], [-54.5, -27.2], [-54.5, -25.6], [-55.5, -24.0], [-55.0, -22.5], [-57.5, -22.0], [-58.0, -20.0], [-57.7, -17.8], [-58.4, -16.2], [-60.2, -15.0], [-61.0, -13.5], [-63.5, -12.0], [-65.3, -10.5], [-68.5, -11.0], [-70.5, -10.8], [-72.8, -9.5], [-73.9, -7.5], [-70.5, -4.2], [-69.5, -1.0], [-69.9, 1.0], [-67.2, 2.2], [-64.5, 4.0], [-62.0, 4.2], [-60.7, 5.2]];
const ESTADOS = [ // sigla, nome, lon, lat, lojas, vs 2025 (lojas), venda R$ Mi, vs 2025, por loja R$ Mi, vs 2025
  ["SP", "São Paulo", -48.6, -22.3, 543, "+9%", 2968, "+17,2%", "5,47", "+7,1%"],
  ["MG", "Minas Gerais", -44.7, -18.6, 349, "+6%", 2278, "+9,4%", "6,53", "+2,9%"],
  ["PB", "Paraíba", -36.8, -7.1, 100, "+8%", 961, "+15,3%", "9,61", "+7,3%"],
  ["BA", "Bahia", -41.8, -12.6, 79, "+16%", 613, "+15,0%", "7,76", "-1,0%"],
  ["PR", "Paraná", -51.6, -24.6, 75, "+3%", 359, "+7,6%", "4,79", "+4,7%"],
  ["ES", "Espírito Santo", -40.6, -19.6, 47, "+42%", 338, "+30,3%", "7,20", "-8,5%"],
  ["RJ", "Rio de Janeiro", -42.8, -22.1, 65, "0%", 193, "-4,3%", "2,97", "-4,3%"],
  ["PE", "Pernambuco", -37.9, -8.4, 9, "+125%", 61, "+79,8%", "6,81", "-20,1%"],
  ["RN", "Rio Grande do Norte", -36.4, -5.8, 2, "0%", 14, "+11,0%", "7,10", "+11,0%"],
];
const RJ_LOJAS = [["Loja A", "3,48", "0,65", "-81%"], ["Loja B", "1,53", "0,18", "-88%"], ["Loja C", "3,68", "2,92", "-21%"], ["Loja D", "4,07", "3,38", "-17%"], ["Loja E", "2,75", "2,17", "-21%"]];

function pagina5(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = Rio de Janeiro selecionado
  const a = shell(s, 4, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Rio de Janeiro, até set: ", options: { color: TK.sup } }, { text: "venda -4,3%, 46 de 65 lojas vendem menos e as 2 maiores quedas passam de 80%.", options: { bold: true } }]
      : [{ text: "Em 2026, até set: ", options: { color: TK.sup } }, { text: "1.269 lojas (+107) em 9 estados; só o Rio de Janeiro cai (-4,3%), com 46 de 65 lojas vendendo menos.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: Rio de Janeiro (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  if (process.env.NO_P5) return a;
  const wm = a.w * 0.40, wr = a.w - wm - 0.12, rx = a.x + wm + 0.12;
  // ---- mapa ----
  cardBox(s, a.x, a.y, wm, a.h);
  titulo(s, a.x, a.y, wm, "Onde estão as lojas (tamanho: venda; cor: variação)", true);
  const mx = a.x + 0.1, my = a.y + 0.32, mw = wm - 0.2, mh = a.h - 0.32 - 0.32;
  const sc = Math.min(mw / 40, mh / 39.5), gw = 40 * sc, gh = 39.5 * sc, gx = mx + (mw - gw) / 2, gy = my;
  const P = (lon, lat) => ({ x: (lon + 74) * sc, y: (5.5 - lat) * sc });
  if (!process.env.NO_MAPA) s.addShape(pres.ShapeType.custGeom, { x: gx, y: gy, w: gw, h: gh, fill: { color: TK.surf2 }, line: { color: TK.ctrl, width: 1 },
    points: BRASIL.map((p, i) => ({ x: P(p[0], p[1]).x, y: P(p[0], p[1]).y, moveTo: i === 0 })).concat([{ close: true }]) });
  ESTADOS.forEach((e) => {
    const d = 0.13 + 0.44 * Math.sqrt(e[6] / 2968), c = P(e[2], e[3]), cx = gx + c.x, cyy = gy + c.y;
    const isSel = sel && e[0] === "RJ", cai = e[7].startsWith("-");
    const cor = cai ? TK.bad : TK.ok;
    s.addShape(pres.ShapeType.ellipse, { x: cx - d / 2, y: cyy - d / 2, w: d, h: d, fill: { color: cor, transparency: sel && !isSel ? 70 : 30 }, line: { color: isSel ? "FFFFFF" : cor, width: isSel ? 2 : 0.75 } });
    T(s, e[0], { x: cx - 0.2, y: cyy - 0.07, w: 0.4, h: 0.14, fontSize: 6.5, bold: true, align: "center", valign: "middle", color: "FFFFFF" });
  });
  T(s, "Sem lojas nos demais estados", { x: mx, y: a.y + a.h - 0.28, w: mw, h: 0.16, fontSize: 7, color: TK.sup, align: "center" });
  if (process.env.P5STOP === "1") return a;
  // ---- tabela de estados ----
  const rh1 = 2.3;
  cardBox(s, rx, a.y, wr, rh1);
  titulo(s, rx, a.y, wr, "Só o Rio de Janeiro cai; Espírito Santo e Pernambuco crescem abrindo lojas, e a venda por loja cai", false);
  const X0 = rx + 0.1, W = wr - 0.2, cx7 = [0, W * 0.24, W * 0.35, W * 0.46, W * 0.58, W * 0.72, W * 0.86];
  ["Estado", "Lojas", "vs 2025", "Venda (R$ Mi)", "vs 2025", "Por loja (R$ Mi)", "vs 2025"].forEach((t, i) => T(s, t, { x: X0 + cx7[i], y: a.y + 0.3, w: W * 0.13, h: 0.16, fontSize: 6.8, color: TK.sup, valign: "middle" }));
  const seta = (t, x, y, w) => {
    const neg = t.startsWith("-"), zero = t === "0%", col = zero ? TK.sup : neg ? TK.bad : TK.ok;
    if (zero) { T(s, t, { x, y, w, h: 0.155, fontSize: 7, valign: "middle", color: col }); return; }
    T(s, [{ text: neg ? "▼ " : "▲ ", options: { color: col } }, { text: t, options: { color: col, bold: true } }], { x, y, w, h: 0.155, fontSize: 7, valign: "middle" });
  };
  ESTADOS.forEach((e, i) => {
    const yy = a.y + 0.5 + i * 0.178;
    if (sel && e[0] === "RJ") RR(s, { x: rx + 0.05, y: yy - 0.01, w: wr - 0.1, h: 0.17, rectRadius: 0.04, fill: { color: TK.surf2 }, line: { color: TK.warn, width: 1 } });
    T(s, e[1], { x: X0 + cx7[0], y: yy, w: W * 0.24, h: 0.155, fontSize: 7, valign: "middle", bold: e[0] === "RJ" });
    T(s, String(e[4]), { x: X0 + cx7[1], y: yy, w: W * 0.1, h: 0.155, fontSize: 7, valign: "middle" });
    seta(e[5], X0 + cx7[2], yy, W * 0.11);
    T(s, e[6].toLocaleString("pt-BR"), { x: X0 + cx7[3], y: yy, w: W * 0.11, h: 0.155, fontSize: 7, valign: "middle" });
    seta(e[7], X0 + cx7[4], yy, W * 0.13);
    T(s, e[8], { x: X0 + cx7[5], y: yy, w: W * 0.12, h: 0.155, fontSize: 7, valign: "middle" });
    seta(e[9], X0 + cx7[6], yy, W * 0.13);
  });
  if (process.env.P5STOP === "2") return a;
  // ---- bloco de baixo: comportamento das lojas, ou as maiores quedas do RJ ----
  const ry = a.y + rh1 + 0.08, rh2 = a.h - rh1 - 0.08;
  cardBox(s, rx, ry, wr, rh2);
  if (!sel) {
    titulo(s, rx, ry, wr, "Como as 1.269 lojas se comportam contra 2025", true);
    const bw = wr - 0.2, segs = [["crescem", 860, TK.ok], ["caem", 295, TK.bad], ["novas", 114, TK.acc2]], tot = 1269;
    let sx = rx + 0.1;
    segs.forEach((g) => {
      const w = bw * g[1] / tot;
      R(s, { x: sx, y: ry + 0.34, w, h: 0.24, fill: { color: g[2] }, line: { color: TK.surf, width: 0.5 } });
      T(s, w < 0.9 ? String(g[1]) : g[1] + " " + g[0] + " (" + Math.round(g[1] / tot * 100) + "%)", { x: sx, y: ry + 0.34, w, h: 0.24, fontSize: 7.5, bold: true, color: TK.onAcc, align: "center", valign: "middle" });
      sx += w;
    });
    T(s, "Em verde, as que vendem mais; em vermelho, as que vendem menos; em azul, as 114 lojas novas (sem venda em 2025)", { x: rx + 0.1, y: ry + 0.6, w: wr - 0.2, h: 0.14, fontSize: 6.8, color: TK.sup });
    const cwc = (wr - 0.2 - 0.2) / 3;
    chip(s, rx + 0.1, ry + 0.82, cwc, 0.62, "10% maiores lojas", "24%", "da venda da rede");
    chip(s, rx + 0.2 + cwc, ry + 0.82, cwc, 0.62, "20% maiores lojas", "39%", "da venda da rede");
    chip(s, rx + 0.3 + 2 * cwc, ry + 0.82, cwc, 0.62, "Metade de baixo", "28%", "da venda da rede");
  } else {
    titulo(s, rx, ry, wr, "Rio de Janeiro: 19 lojas vendem mais, 46 vendem menos (1 parou) e 1 é nova. As 5 maiores quedas", true);
    const cwx = [wr * 0.25, wr * 0.22, wr * 0.22, wr * 0.22], X1 = rx + 0.1;
    ["Loja", "2025 (R$ Mi)", "2026 (R$ Mi)", "Variação"].forEach((t, i) => T(s, t, { x: X1 + cwx.slice(0, i).reduce((p, q) => p + q, 0), y: ry + 0.34, w: cwx[i], h: 0.16, fontSize: 7, color: TK.sup }));
    RJ_LOJAS.forEach((l, i) => {
      const yy = ry + 0.52 + i * 0.2;
      if (i % 2 === 0) R(s, { x: rx + 0.05, y: yy - 0.01, w: wr - 0.1, h: 0.2, fill: { color: TK.surf2 }, line: { color: TK.surf2, width: 0 } });
      let qx = X1;
      l.forEach((t, j) => { T(s, (j === 3 ? "▼ " : "") + t, { x: qx, y: yy, w: cwx[j], h: 0.18, fontSize: 7.5, valign: "middle", color: j === 3 ? TK.bad : TK.text, bold: j === 3 }); qx += cwx[j]; });
    });
    T(s, "Lojas identificadas por código na base", { x: rx + 0.1, y: ry + rh2 - 0.2, w: wr - 0.2, h: 0.16, fontSize: 7, color: TK.sup });
  }
  if (o.tip) { // dica de ferramenta (desenhada por ultimo, para ficar por cima da tabela): passar o mouse no Rio de Janeiro
    const c = P(-42.8, -22.1), tx = gx + c.x + 0.3, ty = gy + c.y - 2.05;
    RR(s, { x: tx, y: ty, w: 3.0, h: 2.0, rectRadius: 0.08, fill: { color: TK.bg }, line: { color: TK.acc2, width: 1.25 } });
    T(s, [{ text: "Rio de Janeiro", options: { bold: true, fontSize: 10, breakLine: true } }, { text: "Venda das lojas: R$ 192,9 Mi  ", options: {} }, { text: "▼ -4,3% vs ano anterior", options: { color: TK.bad, bold: true, breakLine: true } }, { text: "Lojas com venda: 62 em set/26 (64 em out/24)", options: { color: TK.sup } }], { x: tx + 0.1, y: ty + 0.06, w: 2.8, h: 0.55, fontSize: 7.5, valign: "top" });
    T(s, "Venda das lojas por mês (R$ Mi)", { x: tx + 0.1, y: ty + 0.64, w: 2.8, h: 0.15, fontSize: 7, color: TK.sup });
    linhas(s, tx + 0.05, ty + 0.78, 2.9, 1.2, [22.03, 21.45, 23.09, 21.79, 19.56, 22.37, 21.16, 21.81, 22.06, 22.07, 21.27, 20.83], [24.74, 23.15, 24.07, 22.72, 20.70, 21.35, 21.14, 24.18, 22.41, 23.71, 23.40, 22.00], "Rio de Janeiro", "Ano anterior");
  }
  return a;
}

// ---------- slide de encerramento da apresentacao (nao e pagina do painel) ----------
const VIMOS = [ // capitulo, frase (a mesma frase do topo de cada pagina)
  ["Onde estamos", "A marca própria cresceu 18,1% contra 2025, acima da rede (14,1%) e do mercado (10,1%)."],
  ["O que sustenta", "21% dos produtos somam 80% da marca própria; Rosário concentra 17 das 30 lacunas entre os 20 maiores."],
  ["O contexto", "A rede ganha participação em 13 das 15 maiores categorias e perde em fraldas infantis."],
  ["Onde há espaço", "4 de 12 redes estão abaixo do share médio; a Drogal chegar à média vale cerca de R$ 43 Mi (referência)."],
  ["Onde agir", "1.269 lojas (+107) em 9 estados; só o Rio de Janeiro cai (-4,3%), com 46 de 65 lojas vendendo menos."],
];
const PROXIMOS = [ // quem, o que, quando
  ["30/11/2026", "Nexus", "Enviar o wireframe para leitura e decisão"],
  ["02/12/2026", "Intercron", "Decidir o desenho dos painéis e o nome do painel (data limite)"],
  ["Em seguida", "Nexus", "Ajustar o desenho com as decisões e enviar a versão final do wireframe"],
  ["A combinar", "Intercron", "Enviar o manual de marca e os logos, e o retorno dos CNPJs das redes"],
  ["21/12/2026", "Nexus e Intercron", "Painéis novos em vigor, para começar 2027 no novo modelo"],
];
function slideEncerramento() {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Encerramento: o que vimos e os próximos passos", { placeholder: "title" });
  const x0 = 0.5, y0 = 1.35, H = 5.1, wl = 6.5, wr = 12.33 - wl - 0.15, rx = x0 + wl + 0.15;
  cardBox(s, x0, y0, wl, H);
  titulo(s, x0, y0, wl, "O que vimos: uma frase por página do painel", false);
  const rowH = (H - 0.5) / 5;
  VIMOS.forEach((v, i) => {
    const yy = y0 + 0.42 + i * rowH, hh = rowH - 0.08;
    RR(s, { x: x0 + 0.12, y: yy, w: wl - 0.24, h: hh, rectRadius: 0.08, fill: { color: TK.surf2 }, line: { color: TK.line, width: 0.75 } });
    s.addShape(pres.ShapeType.ellipse, { x: x0 + 0.24, y: yy + hh / 2 - 0.19, w: 0.38, h: 0.38, fill: { color: TK.acc }, line: { color: TK.acc, width: 0.5 } });
    T(s, String(i + 1), { x: x0 + 0.24, y: yy + hh / 2 - 0.19, w: 0.38, h: 0.38, fontSize: 12, bold: true, color: TK.onAcc, align: "center", valign: "middle" });
    T(s, [{ text: v[0], options: { bold: true, color: TK.acc2, breakLine: true, fontSize: 10 } }, { text: v[1], options: { fontSize: 11 } }], { x: x0 + 0.78, y: yy + 0.02, w: wl - 1.05, h: hh - 0.04, valign: "middle" });
  });
  cardBox(s, rx, y0, wr, H);
  titulo(s, rx, y0, wr, "Próximos passos", false);
  PROXIMOS.forEach((p, i) => {
    const yy = y0 + 0.42 + i * rowH, hh = rowH - 0.08;
    RR(s, { x: rx + 0.12, y: yy, w: wr - 0.24, h: hh, rectRadius: 0.08, fill: { color: TK.surf2 }, line: { color: TK.line, width: 0.75 } });
    T(s, [{ text: p[0], options: { bold: true, color: TK.acc2, breakLine: true, fontSize: 11 } }, { text: p[1], options: { color: TK.sup, fontSize: 9 } }], { x: rx + 0.25, y: yy, w: 1.45, h: hh, valign: "middle" });
    T(s, p[2], { x: rx + 1.8, y: yy, w: wr - 2.0, h: hh, fontSize: 11, valign: "middle" });
  });
  T(s, "Os números são reais (jan a set/2026). O desenho é um wireframe: ajusta com o que decidirmos hoje.", { x: x0, y: y0 + H + 0.1, w: 12.33, h: 0.3, fontSize: 11, color: TK.sup });
}
function tab(s, cabecalho, linhas, colW, rowH, fs) {
  const head = cabecalho.map((t) => ({ text: t, options: { bold: true, color: TK.onAcc, fill: { color: TK.acc }, fontSize: fs + 0.5, fontFace: FONTB } }));
  const body = linhas.map((l, i) => l.map((t, j) => ({ text: t, options: { fontSize: fs, color: TK.text, bold: j === 0, fill: { color: i % 2 ? TK.surf2 : TK.surf } } })));
  s.addTable([head].concat(body), { x: 0.5, y: 1.35, w: colW.reduce((p, q) => p + q, 0), colW, rowH, fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.03, 0.08, 0.03, 0.08] });
}
function slideTab(titulo, cab, linhas, colW, rowH, fs, rodape) {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText(titulo, { placeholder: "title" });
  tab(s, cab, linhas, colW, rowH, fs);
  if (rodape) T(s, rodape, { x: 0.5, y: 6.55, w: 12.3, h: 0.3, fontSize: 11, color: TK.sup });
  return s;
}

// ================= ALTERNATIVA PARA AS PAGINAS 1 A 3 (somente para comparar com a v4) =================
// Mesma moldura (menu, frase-resumo, filtros), corpo diferente em cada pagina:
// 1: cadeia mercado, rede, marca propria + ponte (cascata) do crescimento + tres recortes de periodo
// 2: mapa em blocos (treemap) dos 24 maiores produtos, cor = variacao, e quem sobe e quem cai
// 3: multiplos pequenos (participacao da rede no mercado, mes a mes) e quem puxa o mercado

function waterfall(s, x, y, w, h, itens, ymin, ymax) {
  const n = itens.length, slot = w / n, bw = slot * 0.6;
  const py = (v) => y + h * (1 - (v - ymin) / (ymax - ymin));
  s.addShape(pres.ShapeType.line, { x, y: y + h, w, h: 0, line: { color: TK.ctrl, width: 0.75 } });
  [ymin, (ymin + ymax) / 2, ymax].forEach((v) => {
    s.addShape(pres.ShapeType.line, { x, y: py(v), w, h: 0, line: { color: TK.line, width: 0.5 } });
    T(s, String(Math.round(v)), { x: x - 0.4, y: py(v) - 0.08, w: 0.36, h: 0.16, fontSize: 7, color: TK.sup, align: "right", valign: "middle" });
  });
  let acum = 0;
  itens.forEach((it, i) => {
    const bx = x + i * slot + (slot - bw) / 2;
    let topo, base, cor;
    if (it.total) { topo = it.v; base = ymin; acum = it.v; cor = TK.data[4]; }
    else { base = it.v >= 0 ? acum : acum + it.v; topo = it.v >= 0 ? acum + it.v : acum; acum += it.v; cor = it.v >= 0 ? TK.ok : TK.bad; }
    RR(s, { x: bx, y: py(topo), w: bw, h: Math.max(0.03, py(base) - py(topo)), rectRadius: 0.03, fill: { color: cor }, line: { color: cor, width: 0.25 } });
    const rot = it.total ? String(it.v).replace(".", ",") : (it.v >= 0 ? "+" : "") + it.v.toFixed(1).replace(".", ",");
    T(s, rot, { x: bx - 0.15, y: py(topo) - 0.18, w: bw + 0.3, h: 0.16, fontSize: 7.5, bold: true, align: "center", valign: "middle", color: it.total ? TK.text : cor });
    T(s, it.n, { x: x + i * slot, y: y + h + 0.04, w: slot, h: 0.3, fontSize: 6.8, color: TK.sup, align: "center", valign: "top" });
    if (i < n - 1) s.addShape(pres.ShapeType.line, { x: bx + bw, y: py(acum), w: slot - bw, h: 0, line: { color: TK.ctrl, width: 0.5, dashType: "dash" } });
  });
}

function pag1alt(s, fx, fy, fw, fh, o) {
  const cat = !!o.cat;
  const a = shell(s, 0, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: [{ text: "Em 2026, até set: ", options: { color: TK.sup } }, { text: "a marca própria soma R$ 559,56 Mi (+18,1%), 7,19% da rede; Indiana e Drogal respondem por 70% do crescimento.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  Filtros: nenhum",
  });
  const wc = a.w * 0.29, wp = a.w - wc - 0.12, hTop = a.h - 0.86, px0 = a.x + wc + 0.12;
  // cadeia: mercado -> rede -> marca propria
  cardBox(s, a.x, a.y, wc, hTop);
  titulo(s, a.x, a.y, wc, "Do mercado à marca própria", true);
  const chH = (hTop - 0.4 - 2 * 0.3) / 3;
  const est = [["Mercado total", "R$ 203,52 Bi", "▲ +10,07% vs ano anterior", TK.ok], ["Rede Assifarma", "R$ 7,79 Bi", "▲ +14,13% vs ano anterior", TK.ok], ["Marca própria", "R$ 559,56 Mi", "▲ +18,13% vs ano anterior", TK.ok]];
  const lig = [["3,83% do mercado", "▲ +0,14 p.p."], ["7,19% da rede", "▲ +0,24 p.p."]];
  est.forEach((e, i) => {
    const yy = a.y + 0.34 + i * (chH + 0.3);
    chip(s, a.x + 0.1, yy, wc - 0.2, chH, e[0], e[1], e[2], e[3], i === 2);
    if (i < 2) {
      T(s, [{ text: "▼ ", options: { color: TK.acc2 } }, { text: lig[i][0], options: { bold: true } }, { text: "  " + lig[i][1], options: { color: TK.ok } }], { x: a.x + 0.2, y: yy + chH + 0.05, w: wc - 0.3, h: 0.2, fontSize: 8, valign: "middle" });
    }
  });
  // ponte do crescimento
  cardBox(s, px0, a.y, wp, hTop);
  titulo(s, px0, a.y, wp, cat ? "De onde veio o crescimento da marca própria: Fraldas geriátricas, Vitaminas e Suplementos somam 52 dos 86 R$ Mi" : "De onde veio o crescimento da marca própria: Indiana e Drogal somam 60 dos 86 R$ Mi (R$ Mi, de 2025 a 2026)", true, 0.2);
  blocos(s, px0 + wp - 3.1, a.y + 0.3, 2.95, 0.26, ["Por rede", "Por categoria", "Por produto"], cat ? 1 : 0);
  const itens = cat
    ? [{ n: "2025", v: 473.69, total: true }, { n: "Fraldas geriátricas", v: 18.74 }, { n: "Vitaminas", v: 16.73 }, { n: "Suplementos", v: 16.45 }, { n: "Primeiros socorros", v: 4.32 }, { n: "Capilar", v: 3.91 }, { n: "Demais categorias", v: 25.72 }, { n: "2026", v: 559.56, total: true }]
    : [{ n: "2025", v: 473.69, total: true }, { n: "Indiana", v: 32.25 }, { n: "Drogal", v: 27.42 }, { n: "Redepharma (Nelfarma)", v: 6.94 }, { n: "Farmácias São Paulo", v: 4.82 }, { n: "Redepharma (Drogavista)", v: 4.53 }, { n: "Minas Brasil", v: 3.66 }, { n: "Demais redes", v: 6.25 }, { n: "2026", v: 559.56, total: true }];
  waterfall(s, px0 + 0.55, a.y + 0.78, wp - 0.75, hTop - 0.78 - 0.5, itens, 440, 575);
  T(s, "Eixo a partir de R$ 440 Mi, para a variação aparecer", { x: px0 + 0.55, y: a.y + hTop - 0.16, w: wp - 0.75, h: 0.14, fontSize: 6.8, color: TK.sup });
  // tres recortes de periodo de uma vez
  const yb = a.y + hTop + 0.08, cwp = (a.w - 0.2) / 3;
  chip(s, a.x, yb, cwp, 0.78, "Mês (set/2026): marca própria R$ 61,44 Mi", "▼ -5,26% vs agosto", "▲ +11,00% vs set/2025", TK.ok);
  chip(s, a.x + 0.1 + cwp, yb, cwp, 0.78, "12 meses móveis: marca própria R$ 735,96 Mi", "▲ +20,29%", "contra os 12 meses anteriores", TK.ok);
  chip(s, a.x + 0.2 + 2 * cwp, yb, cwp, 0.78, "Acumulado do ano: marca própria R$ 559,56 Mi", "▲ +18,13%", "contra jan a set/2025", TK.ok, true);
  return a;
}

// ---- pagina 2: treemap ----
const TREE = [ // nome curto, 2026 (R$ Mi), 2025 (R$ Mi, 0 = novo)
  ["Carti Cúrcuma x60", 13.29, 12.18], ["Triane Soro 500 ml", 10.72, 5.99], ["Borg Treonato x60", 7.58, 6.31], ["Borg Dimalato x60", 7.41, 5.08],
  ["Flock Hiper XG x48", 7.27, 7.36], ["Qualifral Grande x30", 6.89, 8.87], ["Flock Hiper G x60", 6.73, 8.30], ["Borg 5Mag x60", 6.31, 0.27],
  ["Flock Hiper XXG x48", 6.16, 5.09], ["Qualifral G-XG x16", 5.68, 9.66], ["Cronovit x10", 5.64, 5.94], ["Newflock 12 pague 11", 5.44, 5.99],
  ["Ceitil sachê", 4.87, 5.45], ["Qualifral Pants G/XG x24", 4.65, 1.75], ["Qualifral Extra Grande x26", 4.50, 5.65], ["Carti Colágeno II", 4.08, 3.68],
  ["Carti 40 mg x60", 4.02, 4.52], ["Qualifral Pants Noturna x16", 3.96, 2.33], ["Qualifral Regular x8", 3.94, 3.68], ["Borg Complexo B", 3.84, 3.20],
  ["Nexter Soro 500 ml", 3.82, 7.32], ["Borg Ômega 3", 3.60, 3.09], ["Qualifral Pants Classic x32", 3.56, 0], ["Cronoliv D3", 3.38, 3.28],
];
const QUALIFRAL_REDES = [["Indiana", 3.34], ["Redepharma (Drogavista)", 0.99], ["Droga Líder", 0.69], ["Redepharma (Nelfarma)", 0.50], ["Minas Brasil", 0.46], ["Drogaria Moderna", 0.46], ["Farmácias São Paulo", 0.19], ["Vale Verde", 0.12], ["Drogaria Cristina", 0.07], ["Drogafarma", 0.03], ["Drogal", 0.03], ["Rosário", 0]];

function squarify(items, x, y, w, h) {
  const total = items.reduce((p, q) => p + q.v, 0), k = (w * h) / total;
  let rest = items.map((i) => Object.assign({}, i, { a: i.v * k })), cx = x, cy = y, cw = w, ch = h;
  const out = [];
  const worst = (row, side) => { const sm = row.reduce((p, q) => p + q.a, 0), mx = Math.max.apply(null, row.map((r) => r.a)), mn = Math.min.apply(null, row.map((r) => r.a)); return Math.max(side * side * mx / (sm * sm), sm * sm / (side * side * mn)); };
  while (rest.length) {
    const side = Math.min(cw, ch);
    let row = [rest[0]], i = 1;
    while (i < rest.length) { const t = row.concat([rest[i]]); if (worst(t, side) <= worst(row, side)) { row = t; i++; } else break; }
    const sm = row.reduce((p, q) => p + q.a, 0);
    if (cw >= ch) { const rw = sm / ch; let yy = cy; row.forEach((r) => { const rh = r.a / rw; out.push(Object.assign({}, r, { x: cx, y: yy, w: rw, h: rh })); yy += rh; }); cx += rw; cw -= rw; }
    else { const rh = sm / cw; let xx = cx; row.forEach((r) => { const rw2 = r.a / rh; out.push(Object.assign({}, r, { x: xx, y: cy, w: rw2, h: rh })); xx += rw2; }); cy += rh; ch -= rh; }
    rest = rest.slice(row.length);
  }
  return out;
}

function pag2alt(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = Qualifral Fralda Geriatrica Grande x30 selecionado
  const a = shell(s, 1, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Qualifral Grande x30, até set: ", options: { color: TK.sup } }, { text: "R$ 6,89 Mi (-22,3%); a Indiana concentra 48% e a Drogal vende 0,4%.", options: { bold: true } }]
      : [{ text: "Em 2026, até set: ", options: { color: TK.sup } }, { text: "21% dos produtos somam 80% da marca própria; 3 das 4 fraldas Qualifral caem, e as pants e os suplementos sobem.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: Qualifral Fralda Geriátrica Grande x30 (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const wl = a.w * 0.62, wr = a.w - wl - 0.12, rx = a.x + wl + 0.12;
  const top24 = TREE.reduce((p, q) => p + q[1], 0), top25 = TREE.reduce((p, q) => p + q[2], 0);
  const rest26 = 559.56 - top24, rest25 = 473.69 - top25;
  cardBox(s, a.x, a.y, wl, a.h);
  titulo(s, a.x, a.y, wl, "Os 24 maiores produtos (" + Math.round(top24 / 559.56 * 100) + "% da marca própria): tamanho = venda, cor = variação contra 2025", true);
  const its = TREE.map((t) => ({ nome: t[0], v: t[1], v25: t[2] })); // os demais 1.336 produtos ficam fora do mapa e entram na legenda
  const tx = a.x + 0.1, ty = a.y + 0.32, tw = wl - 0.2, th = a.h - 0.32 - 0.34;
  squarify(its, tx, ty, tw, th).forEach((r) => {
    const novo = r.v25 <= 0.5 && r.nome !== "Demais 1.336 produtos", g = r.v25 > 0 ? r.v / r.v25 - 1 : 0;
    const cor = novo ? TK.acc2 : g > 0.05 ? TK.ok : g < -0.05 ? TK.bad : TK.data[4];
    const isSel = sel && r.nome === "Qualifral Grande x30";
    RR(s, { x: r.x + 0.01, y: r.y + 0.01, w: r.w - 0.02, h: r.h - 0.02, rectRadius: 0.03, fill: { color: cor, transparency: isSel ? 0 : 38 }, line: { color: isSel ? "FFFFFF" : TK.bg, width: isSel ? 2.5 : 0.75 } });
    const rot = novo ? "novo" : (g >= 0 ? "+" : "") + (g * 100).toFixed(1).replace(".", ",") + "%";
    if (r.w > 0.8 && r.h > 0.4) T(s, [{ text: r.nome, options: { bold: true, breakLine: true } }, { text: r.v.toFixed(2).replace(".", ",") + " Mi", options: { breakLine: true } }, { text: rot }], { x: r.x + 0.05, y: r.y + 0.04, w: r.w - 0.1, h: r.h - 0.08, fontSize: r.w > 1.3 ? 8 : 7, valign: "top", color: "FFFFFF" });
    else if (r.w > 0.5 && r.h > 0.24) T(s, [{ text: r.nome.split(" ").slice(0, 2).join(" "), options: { breakLine: true } }, { text: rot }], { x: r.x + 0.03, y: r.y + 0.02, w: r.w - 0.06, h: r.h - 0.04, fontSize: 6, valign: "top", color: "FFFFFF" });
  });
  T(s, [{ text: "■ ", options: { color: TK.ok } }, { text: "sobe mais de 5%   " }, { text: "■ ", options: { color: TK.data[4] } }, { text: "estável   " }, { text: "■ ", options: { color: TK.bad } }, { text: "cai mais de 5%   " }, { text: "■ ", options: { color: TK.acc2 } }, { text: "novo (sem venda em 2025)   |   Outros 1.336 produtos: " + Math.round((1 - top24 / 559.56) * 100) + "%, no clique em Demais" }], { x: tx, y: a.y + a.h - 0.28, w: tw, h: 0.16, fontSize: 7.5, color: TK.sup });
  // lado direito
  cardBox(s, rx, a.y, wr, a.h);
  if (!sel) {
    titulo(s, rx, a.y, wr, "Quem sobe e quem cai (variação em R$ Mi)", true);
    const mov = TREE.map((t) => ({ n: t[0], d: t[1] - t[2] })).sort((p, q) => q.d - p.d);
    const dados = mov.slice(0, 4).concat(mov.slice(-4).reverse().sort((p, q) => q.d - p.d));
    const e = { ax: rx + 0.08, ay: a.y + 0.3, aw: wr - 0.16, ah: a.h * 0.62 };
    s.addChart(pres.charts.BAR, [{ name: "Variação", labels: dados.map((d) => d.n), values: dados.map((d) => Number(d.d.toFixed(2))) }],
      chartBase({ x: e.ax, y: e.ay, w: e.aw, h: e.ah, barDir: "bar", barGapWidthPct: 35, chartColors: dados.map((d) => (d.d >= 0 ? TK.ok : TK.bad)), catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, catAxisLabelPos: "low",
        valAxisMinVal: -9, valAxisMaxVal: 9, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7, dataLabelFormatCode: '+0.0#;-0.0#' }));
    chip(s, rx + 0.1, a.y + a.h * 0.62 + 0.4, wr - 0.2, 0.62, "Clique em um quadro", "Em que redes ele vende?", "o painel troca esta coluna pelo produto, rede a rede", null, true);
  } else {
    titulo(s, rx, a.y, wr, "Qualifral Fralda Geriátrica Grande x30: venda por rede (R$ Mi)", true);
    const cwq = (wr - 0.2 - 0.1) / 2;
    chip(s, rx + 0.1, a.y + 0.32, cwq, 0.62, "Venda do produto", "R$ 6,89 Mi", "▼ -22,3% vs ano anterior", TK.bad, true);
    chip(s, rx + 0.2 + cwq, a.y + 0.32, cwq, 0.62, "Redes que vendem", "11 de 12", "Rosário não vende", TK.warn);
    const e = { ax: rx + 0.08, ay: a.y + 1.02, aw: wr - 0.16, ah: a.h - 1.02 - 0.1 };
    s.addChart(pres.charts.BAR, [{ name: "Venda", labels: QUALIFRAL_REDES.map((d) => d[0]), values: QUALIFRAL_REDES.map((d) => d[1]) }],
      chartBase({ x: e.ax, y: e.ay, w: e.aw, h: e.ah, barDir: "bar", barGapWidthPct: 30, chartColors: QUALIFRAL_REDES.map((d) => (d[0] === "Drogal" || d[0] === "Rosário" ? TK.warn : TK.data[0])), catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7, dataLabelFormatCode: '0.00' }));
  }
  return a;
}

// ---- pagina 3: multiplos pequenos ----
const MULT = [ // categoria, mercado mensal out/25 a set/26 (R$ Mi), rede mensal (R$ Mi), share YTD, variacao (p.p.)
  ["Medicamentos", [12015.0, 11495.3, 11709.6, 11143.6, 10615.0, 13070.9, 11692.9, 12621.6, 12589.5, 12894.7, 12597.4, 12236.6], [394.72, 381.80, 400.13, 387.36, 359.69, 420.42, 397.73, 427.34, 423.38, 444.05, 443.35, 418.92], "3,40%", "+0,15", 1],
  ["Vitaminas", [886.1, 874.8, 814.4, 813.6, 802.9, 1033.3, 916.8, 976.9, 939.0, 951.7, 939.0, 918.3], [36.95, 37.71, 36.41, 35.84, 36.04, 41.87, 39.45, 43.37, 41.14, 42.24, 43.24, 41.26], "4,40%", "+0,34", 1],
  ["Dermo", [816.0, 917.1, 775.1, 714.4, 682.4, 787.7, 755.8, 874.6, 804.8, 873.8, 861.2, 784.9], [28.04, 30.32, 30.05, 27.02, 24.82, 27.63, 26.62, 32.67, 31.64, 34.40, 34.55, 30.32], "3,78%", "+0,23", 1],
  ["Fraldas infantis", [505.6, 562.2, 446.0, 471.4, 453.6, 528.7, 505.0, 544.7, 503.4, 545.7, 561.9, 544.0], [27.77, 29.60, 26.81, 28.65, 26.14, 28.52, 28.68, 30.50, 28.10, 29.20, 30.56, 29.43], "5,58%", "-0,09", -1],
  ["Alimentos", [336.6, 339.2, 342.5, 314.0, 303.7, 368.1, 350.2, 375.1, 361.4, 373.5, 357.6, 350.1], [29.68, 30.76, 32.35, 29.16, 28.02, 34.41, 36.42, 34.62, 35.05, 35.47, 34.69, 33.49], "9,56%", "+0,40", 1],
  ["Suplementos", [250.3, 279.0, 244.0, 247.6, 240.1, 279.1, 259.0, 273.4, 245.3, 262.0, 276.0, 267.6], [17.91, 20.25, 17.22, 18.48, 17.43, 20.09, 19.36, 21.91, 18.24, 19.60, 20.31, 19.72], "7,45%", "+0,66", 1],
];

function pag3alt(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = Fraldas infantis selecionada
  const a = shell(s, 2, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Fraldas infantis, até set: ", options: { color: TK.sup } }, { text: "mercado +5,6% e rede +3,8%; a rede perde participação em 3 dos 5 maiores laboratórios.", options: { bold: true } }]
      : [{ text: "Em 2026, até set: ", options: { color: TK.sup } }, { text: "mercado +10,1% e rede +14,1%; a rede ganha participação em 13 das 15 maiores categorias e perde em fraldas infantis.", options: { bold: true } }],
    faixa: "Acumulado jan a set/2026, contra jan a set/2025  |  " + (sel ? "Seleção: Fraldas infantis (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const wl = a.w * 0.62, wr = a.w - wl - 0.12, rx = a.x + wl + 0.12;
  cardBox(s, a.x, a.y, wl, a.h);
  titulo(s, a.x, a.y, wl, "Participação da rede por mês, escala própria em cada quadro (setas: p.p. vs 2025)", true);
  const chW = (wl - 0.2 - 0.1) / 2;
  chip(s, a.x + 0.1, a.y + 0.3, chW, 0.6, "Mercado total", "R$ 203,52 Bi", "▲ +10,07% vs ano anterior", TK.ok);
  chip(s, a.x + 0.2 + chW, a.y + 0.3, chW, 0.6, "Rede no mercado", "3,83%", "▲ +0,14 p.p. vs ano anterior", TK.ok, true);
  const gx = a.x + 0.1, gy = a.y + 1.0, gw = wl - 0.2, gh = a.h - 1.0 - 0.1, cw3 = (gw - 0.2) / 3, ch2 = (gh - 0.1) / 2;
  MULT.forEach((m, i) => {
    const cx = gx + (i % 3) * (cw3 + 0.1), cy = gy + Math.floor(i / 3) * (ch2 + 0.1);
    const isSel = sel && m[0] === "Fraldas infantis";
    RR(s, { x: cx, y: cy, w: cw3, h: ch2, rectRadius: 0.08, fill: { color: TK.surf2 }, line: { color: isSel ? TK.warn : m[5] < 0 ? TK.warn : TK.line, width: isSel ? 2 : 0.75 } });
    const col = m[5] > 0 ? TK.ok : TK.bad;
    T(s, [{ text: m[0] + "  ", options: { bold: true } }, { text: m[3] + "  ", options: {} }, { text: (m[5] > 0 ? "▲ " : "▼ ") + m[4], options: { color: col, bold: true } }], { x: cx + 0.08, y: cy + 0.04, w: cw3 - 0.16, h: 0.18, fontSize: 8, valign: "middle" });
    const serie = m[1].map((v, k) => Number((m[2][k] / v * 100).toFixed(2)));
    const mn = Math.min.apply(null, serie), mx = Math.max.apply(null, serie), pd = (mx - mn) * 0.25 + 0.05;
    s.addChart(pres.charts.LINE, [{ name: "Participação da rede (%)", labels: M12, values: serie }],
      chartBase({ x: cx + 0.04, y: cy + 0.24, w: cw3 - 0.08, h: ch2 - 0.28, valAxisMinVal: mn - pd, valAxisMaxVal: mx + pd, chartColors: [m[5] < 0 ? TK.warn : TK.acc2], lineSize: 2, lineDataSymbolSize: 3, catAxisLabelFontSize: 6.5, plotArea: { fill: { color: TK.surf2 } }, chartArea: { fill: { color: TK.surf2 } } }));
  });
  // direita: quem puxa o mercado e laboratorios abaixo da media
  const hA = a.h * 0.56;
  const e = bloco(s, rx, a.y, wr, hA, sel ? "Quem puxa fraldas infantis (variação em R$ Mi)" : "Quem puxa o mercado (variação em R$ Bi)", true);
  const dados = sel ? FRALDA_DELTA : LABS_DELTA;
  s.addChart(pres.charts.BAR, [{ name: "Variação", labels: dados.map((d) => d[0]), values: dados.map((d) => d[1]) }],
    chartBase({ x: e.ax, y: e.ay, w: e.aw, h: e.ah, barDir: "bar", barGapWidthPct: 35, chartColors: dados.map((d) => (d[1] >= 0 ? TK.ok : TK.bad)), catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, catAxisLabelPos: "low",
      valAxisMinVal: Math.min.apply(null, dados.map((d) => d[1])) * 2.6, valAxisMaxVal: Math.max.apply(null, dados.map((d) => d[1])) * 1.3, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7, dataLabelFormatCode: '+0.0#;-0.0#' }));
  const y2 = a.y + hA + 0.08, h2 = a.h - hA - 0.08;
  cardBox(s, rx, y2, wr, h2);
  titulo(s, rx, y2, wr, sel ? "Fraldas infantis: rede por laboratório" : "Laboratórios com a rede abaixo da média", false);
  botao(s, rx + wr - 1.05, y2 + 0.04, 0.95, 0.2, "Ver todos  →", false);
  const linhas = (sel ? FRALDA_LABS.slice(0, 4) : LABS_ABAIXO.slice(0, 4));
  const cab = sel ? ["Laboratório", "Rede no lab.", "vs 2025 (p.p.)"] : ["Laboratório", "Rede no lab.", "Se chegasse à média (R$ Mi)"];
  const cws = [wr * 0.36, wr * 0.26, wr * 0.32];
  let qx = rx + 0.1;
  cab.forEach((t, i) => { T(s, t, { x: qx, y: y2 + 0.28, w: cws[i], h: 0.16, fontSize: 6.8, color: TK.sup }); qx += cws[i]; });
  linhas.forEach((l, i) => {
    const yy = y2 + 0.46 + i * 0.18;
    if (i % 2 === 0) R(s, { x: rx + 0.05, y: yy - 0.005, w: wr - 0.1, h: 0.175, fill: { color: TK.surf2 }, line: { color: TK.surf2, width: 0 } });
    const v = sel ? [l[0], l[3], l[4]] : [l[0], l[2], l[4]];
    let px = rx + 0.1;
    v.forEach((t, j) => { T(s, (sel && j === 2 ? (t.startsWith("-") ? "▼ " : "▲ ") : "") + t, { x: px, y: yy, w: cws[j], h: 0.165, fontSize: 7.2, valign: "middle", color: sel && j === 2 ? (t.startsWith("-") ? TK.bad : TK.ok) : TK.text }); px += cws[j]; });
  });
  return a;
}

// ================= PAGINAS DE DETALHE (drill-through, ocultas do menu) =================
function detalhe(titulo, origem, contexto, colunas, pesos, linhas, destaqueLinha, nota) {
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText(titulo, { placeholder: "title" });
  RR(s, { x: 0.5, y: 1.3, w: 12.33, h: 5.6, rectRadius: 0.16, fill: { color: TK.bg }, line: { color: TK.ctrl, width: 1 } });
  botao(s, 0.65, 1.42, 1.2, 0.3, "←  Voltar", false);
  T(s, "PÁGINA DE DETALHE  |  fora do menu, aberta por: " + origem, { x: 2.05, y: 1.42, w: 10.6, h: 0.3, fontSize: 8.5, fontFace: "Consolas", color: TK.acc2, valign: "middle", charSpacing: 1 });
  RR(s, { x: 0.65, y: 1.82, w: 12.03, h: 0.3, rectRadius: 0.1, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  T(s, "Filtros herdados da página de origem: " + contexto, { x: 0.78, y: 1.82, w: 11.8, h: 0.3, fontSize: 9, color: TK.sup, valign: "middle" });
  const W = 12.03, x0 = 0.65, tot = pesos.reduce((p, q) => p + q, 0);
  const cw = pesos.map((p) => W * p / tot);
  RR(s, { x: x0, y: 2.22, w: W, h: 0.3, rectRadius: 0.06, fill: { color: TK.acc }, line: { color: TK.acc, width: 0.5 } });
  let px = x0;
  colunas.forEach((c, i) => { T(s, c, { x: px + 0.08, y: 2.22, w: cw[i] - 0.1, h: 0.3, fontSize: 9, bold: true, color: TK.onAcc, valign: "middle" }); px += cw[i]; });
  const rh = Math.min(0.3, 3.9 / linhas.length);
  linhas.forEach((l, i) => {
    const yy = 2.56 + i * rh;
    R(s, { x: x0, y: yy, w: W, h: rh, fill: { color: i % 2 ? TK.surf2 : TK.surf }, line: { color: TK.line, width: 0.25 } });
    if (destaqueLinha !== undefined && i === destaqueLinha) RR(s, { x: x0, y: yy, w: W, h: rh, rectRadius: 0.04, fill: { color: TK.surf2, transparency: 100 }, line: { color: TK.warn, width: 1.25 } });
    let qx = x0;
    l.forEach((t, j) => {
      const sg = /^[▲▼]/.test(t), cor = sg ? (t.startsWith("▲") ? TK.ok : TK.bad) : TK.text;
      T(s, t, { x: qx + 0.08, y: yy, w: cw[j] - 0.1, h: rh, fontSize: 9, valign: "middle", color: cor, bold: j === 0 || sg });
      qx += cw[j];
    });
  });
  T(s, nota, { x: 0.78, y: 6.5, w: 11.8, h: 0.3, fontSize: 9, color: TK.sup, valign: "middle" });
}

// ================= SLIDES DA V5 =================
{ const s = pres.addSlide({ masterName: "CAPA" });
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "WIREFRAME DO PAINEL", { x: 0.8, y: 2.3, w: 6, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Mercado e Marca Própria", { placeholder: "title" });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([{ text: "Cinco páginas, do panorama ao ponto de ação, com detalhe a um clique de cada número", options: { breakLine: true } },
    { text: "Intercron  |  30/11/2026  |  nome provisório, em decisão", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } }], { placeholder: "body" });
}

slideTab("As páginas e o fio da história", ["Página", "Capítulo", "Pergunta que responde", "Páginas do painel atual que ela reúne", "Usuários (de 6)"], [
  ["1. Visão geral", "Início: onde estamos", "Como a marca própria vai contra a rede e o mercado?", "Gerais | Intercron, Gerais | Assifarma", "6 e 5"],
  ["2. Produtos e oportunidades", "Meio: o que sustenta", "Quais produtos sustentam a marca própria, quais caem e onde há espaço?", "Produtos, Categorias | Comp", "6 e 5"],
  ["3. Mercado", "Meio: o contexto", "Como o mercado e as categorias crescem e a rede acompanha?", "Mercado Geral | IQVIA", "5"],
  ["4. Redes e marca exclusiva", "Meio: onde há espaço", "Onde a marca própria vende abaixo do que o tamanho da rede pede e quem a fabrica?", "Participação, Mercado M.E, Fornecedores ME", "4, 5 e 4"],
  ["5. Lojas", "Fim: onde agir", "Onde estão as lojas, quais estados crescem por loja e quais perdem?", "Lojas", "4"],
], [2.5, 2.1, 4.1, 2.6, 1.03], [0.4, 0.66, 0.66, 0.66, 0.66, 0.66], 10, "Cada página termina com um botão \"Continue\" para a seguinte, e a última volta ao início. A ordem das duas primeiras segue o uso: as páginas mais usadas vêm primeiro.");

slideTab("Como vamos chamar o painel?", ["Opção", "Como se lê", "A favor", "Ponto de atenção"], [
  ["A. Mercado e Marca Própria (sugestão)", "Descreve o caminho que as páginas contam, do mercado até a marca própria", "Curto e claro para a diretoria; cobre mercado, redes e lojas", "Não cita o fornecedor do dado, que vai no subtítulo"],
  ["B. Marca Própria no Mercado", "Foco na marca própria dentro do mercado", "Direto ao que a Intercron acompanha", "Deixa redes e lojas fora do nome"],
  ["C. Radar de Mercado", "Ideia de monitorar e agir", "Combina com \"do número ao detalhe\"", "Vago: não diz que o foco é a marca própria"],
  ["D. Painel IQVIA (manter)", "O nome do painel atual", "Já é conhecido pelos usuários", "Descreve a fonte, não o que entrega; e não diferencia o novo do antigo"],
], [3.3, 3.6, 2.9, 2.53], [0.4, 0.8, 0.8, 0.8, 0.8], 10.5, "Sugestão: a opção A, com \"dados IQVIA\" no subtítulo e como fonte no rodapé. Se o contrato com o IQVIA tiver regra para o uso do nome, vale conferir antes.");

slideTab("Do número ao detalhe: clique, dica de ferramenta e página de detalhe", ["Página", "O número que se vê", "Dica de ferramenta (passar o mouse)", "Clique no visual", "Página de detalhe (oculta)"], [
  ["1. Visão geral", "Marca própria +18,1% contra 2025", "Barra da rede: marca própria mês a mês, contra o ano anterior", "Filtra a página na rede", "Produtos, pelo botão Ver detalhe"],
  ["2. Produtos e oportunidades", "30 lacunas nos 20 maiores; 281 produtos somam 80%", "Produto: venda mês a mês e redes que vendem", "A rede nas lacunas filtra a lista do que falta", "Todos os produtos, com Pareto e lançamentos"],
  ["3. Mercado", "A rede perde participação em fraldas infantis", "Quadro da categoria: participação mês a mês", "A categoria filtra os laboratórios", "Laboratórios e categorias completos"],
  ["4. Redes e marca exclusiva", "Drogal com share de 5,64%, abaixo da média de 7,19%", "Bolha da rede: share mês a mês e distância até a média", "A bolha mostra onde falta venda; o simulador calcula o alvo", "Produtos da rede, na página 2"],
  ["5. Lojas", "Rio de Janeiro cai 4,3%", "Estado: venda mês a mês e lojas com venda", "O estado mostra as lojas com maior queda", "Lojas do estado (melhoria do retainer)"],
], [2.2, 2.7, 3.0, 2.4, 2.03], [0.4, 0.78, 0.78, 0.78, 0.78, 0.78], 9.5, "Dica de ferramenta aparece ao passar o mouse e some ao sair; o clique filtra a página; a página de detalhe fica fora do menu e guarda a lista completa. Os slides seguintes mostram cada comportamento.");

slideTab("Os filtros: o que fica e onde", ["Filtro", "Usuários que usam (de 6)", "Onde fica"], [
  ["Rede", "6", "Painel de filtros, em Principais"],
  ["Categoria", "6", "Painel de filtros, em Principais"],
  ["Loja ou bandeira", "6", "Painel de filtros, em Principais"],
  ["Marca", "5", "Painel de filtros, em Mais filtros"],
  ["Laboratório ou fornecedor", "5", "Painel de filtros, em Mais filtros"],
  ["Produto (EAN)", "5", "Painel de filtros, em Mais filtros"],
  ["Marca exclusiva", "5", "Painel de filtros, em Mais filtros"],
  ["Região", "4", "Fora das páginas 1 a 4; fica na página Lojas, junto do mapa por estado"],
], [3.4, 2.6, 6.33], [0.4, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46, 0.46], 11);
{ const s = pres.slides[pres.slides.length - 1], runs = [];
  const pt = (t, last) => runs.push({ text: t, options: { bullet: true, fontSize: 11.5, color: TK.text, breakLine: !last, paraSpaceAfter: 6 } });
  pt("O botão Filtros abre e fecha o painel; fechado, uma faixa mostra o que está ativo e a base de comparação (por exemplo, \"jan a set/2026, contra jan a set/2025\").");
  pt("O período (acumulado do ano, mês, 12 meses) e a medida (faturamento ou unidades) ficam sempre à vista, fora do painel.");
  pt("Os filtros valem para todas as páginas do painel e o botão Limpar volta ao estado inicial (acumulado do ano).", true);
  T(s, runs, { x: 0.5, y: 5.6, w: 12.3, h: 1.3, valign: "top", fontSize: 11.5 }); }

function slideIntro(titulo, linhas) {
  return slideTab(titulo, ["Tópico", "Detalhe"], linhas, [2.4, 9.93], [0.34, 0.5, 0.82, 0.82, 0.58, 0.58, 0.66, 0.5], 9.5);
}
const novaPag = (titulo, fn, o) => { const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText(titulo, { placeholder: "title" }); return fn(s, 0.5, 1.3, 12.33, 5.6, o || {}); };

// ---------- pagina 1 ----------
slideIntro("Página 1: Visão geral. O que ela explica e por que é assim", [
  ["O que a página responde", "Como a marca própria vai contra a rede Assifarma e o mercado, no acumulado do ano e no mês, e o que mudou contra o ano anterior."],
  ["Por que está assim", "A resposta vem primeiro, na frase do topo. Dois cartões em destaque (marca própria e share na rede) e o contexto ao lado. O gráfico \"Quem cresceu mais que o mercado?\" fica junto dos cartões, e a tendência mensal vem por último. A página abre em acumulado do ano, a comparação com o ano anterior está em todos os números, e os filtros ficam recolhidos para liberar a tela."],
  ["Quem pediu (de 6 usuários)", "Faturamento da marca própria, do mercado total, share da marca própria na rede, oportunidades por rede e participação por rede: 5 cada. Faturamento da rede e unidades vendidas: 4. Variação contra o mês anterior e contra o mesmo mês do ano anterior: 3 cada, e comparar com o ano anterior é essencial para os 6. Acumulado do ano como padrão: 4. Pediram também gráficos de Assifarma contra o mercado e de marca própria contra o mercado."],
  ["De onde vêm os dados", "Camada gold do modelo IQVIA, com 25 meses (setembro de 2024 a setembro de 2026) e 12 redes. Os valores do wireframe são reais: acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025."],
  ["O que muda em relação ao painel de hoje", "12 controles soltos viram um botão Filtros retrátil e um seletor de período. Os cartões ganham hierarquia. As caixas de texto de apoio viram o ícone ⓘ. A página abre num período definido: hoje, com tudo em \"Todos\", os cartões somam os 25 meses."],
  ["Como se aprofunda", "Passe o mouse na barra de uma rede e a dica de ferramenta mostra a marca própria dela mês a mês (próximos slides). Clique na rede e a página inteira passa a mostrar só ela. \"Ver detalhe\" abre a página de detalhe de produtos."],
  ["O que fica para validar", "Se o mercado total deve reagir ao filtro de rede (hoje, com a rede escolhida, o mercado continua o total)."],
]);
novaPag("Página 1: Visão geral (acumulado do ano, menu estendido)", pagina1, { modo: "acum" });
{ const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText("Página 1: menu recolhido e painel de filtros aberto", { placeholder: "title" });
  const a = pagina1(s, 0.5, 1.3, 12.33, 5.6, { modo: "acum", recolhido: true, abertos: true }); drawerFiltros(s, a); }
novaPag("Página 1: o mesmo painel no modo Mês (setembro/2026)", pagina1, { modo: "mes" });
novaPag("Página 1, dica de ferramenta: passe o mouse na barra da Drogal", pagina1, { modo: "acum", tip: true });

// ---------- pagina 2 ----------
slideIntro("Página 2: Produtos e oportunidades. O que ela explica e por que é assim", [
  ["O que a página responde", "Quais produtos sustentam a marca própria, quais crescem ou caem contra o ano anterior e onde ainda há espaço para vender mais."],
  ["Por que está assim", "Frase-resumo e dois cartões em destaque: concentração (quantos produtos somam 80%) e lacunas nos 20 maiores. Um ranking dos 8 maiores produtos com a variação contra 2025 e o número de redes que vendem. Barras de lacunas por rede e uma lista de ação que o clique em uma rede filtra. A curva de Pareto e os lançamentos estão nos cartões, e a lista completa fica na página de detalhe."],
  ["Quem pediu (de 6 usuários)", "A página Produtos é a mais usada do painel atual, junto com a visão geral: 6 de 6 usam com frequência. Categorias | Comp: 5. Oportunidades de produto por rede: 5. Pareto 80/20 de produtos: 4. Os usuários citam, como decisões que os números sustentam, ajustar o mix, cobrar a rede, adesão de fornecedor ou categoria e análise de lançamentos. \"Oportunidade individual por rede\" e \"top itens de venda por rede da marca própria\" não existiam."],
  ["De onde vêm os dados", "Vendas mensais por produto e rede, na camada gold. Acumulado de janeiro a setembro de 2026: 1.360 produtos com venda e 12 redes. Lançamentos pelo sinalizador de produto novo do IQVIA: 124 produtos, R$ 23,2 Mi (4,1% da marca própria, contra 1,5% no mercado). Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "A matriz de 20 produtos por 12 redes vira barras de lacunas e lista. O Pareto em faixas de 5% vira uma curva simples, com o ponto dos 80%. Os cartões ganham variação contra 2025 e o valor de 2025."],
  ["Como se aprofunda", "O clique em uma rede nas lacunas filtra a lista do que falta nela (e o ranking passa a mostrar os maiores produtos dela). \"Ver todas\" abre a página de detalhe com todos os produtos, Pareto acumulado e redes que vendem."],
  ["O que fica para validar", "Hoje \"a rede vende\" significa qualquer venda acima de zero (a Drogaria Moderna conta com R$ 36 em Newflock); propomos um valor mínimo. Também falta confirmar o corte de \"20 maiores\"."],
]);
novaPag("Página 2: Produtos e oportunidades (acumulado do ano)", pagina2, {});
novaPag("Página 2: clique em uma rede e a lista mostra o que falta", pagina2, { recolhido: true, sel: "Farmácias São Paulo" });
detalhe("Página de detalhe: todos os produtos da marca própria", "Ver todas, na página 2", "Acumulado jan a set/2026  |  Rede: todas  |  Medida: faturamento",
  ["#", "Produto", "R$ Mi 2026", "R$ Mi 2025", "vs 2025", "% do total", "% acumulado (Pareto)", "Redes que vendem"],
  [0.4, 4.2, 1.1, 1.1, 1.0, 1.0, 1.6, 1.3], [
    ["1", "Carti Master Cápsulas Cúrcuma x60", "13,29", "12,18", "▲ +9,2%", "2,4%", "2,4%", "11 de 12"],
    ["2", "Triane Soro Fisiológico Tópico 0,9% 500 ml", "10,72", "5,99", "▲ +79,1%", "1,9%", "4,3%", "11 de 12"],
    ["3", "Borg Cápsulas Magnésio Treonato x60", "7,58", "6,31", "▲ +20,2%", "1,4%", "5,6%", "11 de 12"],
    ["4", "Borg Cápsulas Magnésio Dimalato x60", "7,41", "5,08", "▲ +46,0%", "1,3%", "6,9%", "12 de 12"],
    ["5", "Flock Baby Fralda Calça Hiper Pacotão XG x48", "7,27", "7,36", "▼ -1,2%", "1,3%", "8,2%", "11 de 12"],
    ["6", "Qualifral Fralda Geriátrica Grande x30", "6,89", "8,87", "▼ -22,3%", "1,2%", "9,4%", "11 de 12"],
    ["7", "Flock Baby Fralda Calça Hiper Pacotão G x60", "6,73", "8,30", "▼ -18,9%", "1,2%", "10,6%", "11 de 12"],
    ["8", "Borg Cápsulas 5Mag x60", "6,31", "0,27", "▲ novo", "1,1%", "11,7%", "11 de 12"],
    ["9", "Flock Baby Fralda Calça Hiper Pacotão XXG x48", "6,16", "5,09", "▲ +21,0%", "1,1%", "12,8%", "11 de 12"],
    ["10", "Qualifral Fralda Geriátrica Unissex G-XG x16", "5,68", "9,66", "▼ -41,2%", "1,0%", "13,9%", "11 de 12"],
    ["11", "Cronovit Comprimido Efervescente Vitamina C x10", "5,64", "5,94", "▼ -5,0%", "1,0%", "14,9%", "10 de 12"],
    ["12", "Newflock Papel Higiênico Folha Dupla 12 pague 11", "5,44", "5,99", "▼ -9,2%", "1,0%", "15,9%", "4 de 12"],
    ["...", "1.348 produtos a mais; \"281 produtos\" fecham 80,1%", "", "", "", "", "80,1% em 281", ""],
  ], 11, "Colunas e ordenação mudam pelo usuário (classificar, exportar). \"Redes que vendem\" conta qualquer venda no período. Dados reais de jan a set/2026.");

// ---------- pagina 3 ----------
slideIntro("Página 3: Mercado. O que ela explica e por que é assim", [
  ["O que a página responde", "Como o mercado e as categorias crescem, se a rede acompanha esse crescimento, quais laboratórios movem o mercado e onde a rede vende abaixo da sua média."],
  ["Por que está assim", "Diferente das páginas 1 e 2, a tendência vem primeiro: seis quadros pequenos mostram a participação da rede no mercado mês a mês, uma categoria em cada, de modo que se vê de relance quem sobe, quem cai e quem oscila. Ao lado, o gráfico de quem mais ganha e perde mercado entre os laboratórios e uma lista dos grandes laboratórios em que a rede está abaixo da média."],
  ["Quem pediu (de 6 usuários)", "A página Mercado Geral | IQVIA tem uso frequente de 5 em 6, e Categorias | Comp também 5. Faturamento do mercado total: 5. Ranking de laboratórios e fornecedores: 2. Pediram gráficos de Assifarma contra o mercado e um \"comparativo de fornecedor por categoria e presença por rede\", que não existia. As decisões citadas: negociar com fornecedor e custo, ajustar o mix e cobrar a rede."],
  ["De onde vêm os dados", "Mesmo modelo IQVIA: 113 categorias, 6.612 laboratórios (5.809 com venda em 2026) e 25 meses. A rede é o conjunto das bandeiras da Assifarma. Os valores do wireframe são reais: participação mensal de out/2025 a set/2026 e acumulado contra jan a set/2025."],
  ["O que muda em relação ao painel de hoje", "Hoje a página tem duas tabelas e dois gráficos de barras, sem uma conclusão: lista categorias e laboratórios, mas não diz onde a rede ganha ou perde participação. Agora cada quadro traz a direção (sobe, cai) e a lista aponta onde a rede está abaixo da média."],
  ["Como se aprofunda", "O clique em um quadro (categoria) filtra o gráfico e a lista para os laboratórios dela. \"Ver todos\" abre a página de detalhe de laboratórios, com a presença nas redes, e há uma segunda página de detalhe com a tabela completa de categorias."],
  ["O que fica para validar", "Medicamentos é 54% do mercado e pode precisar de um recorte (o modelo traz classificação, crônico, controlado e farmácia popular). A \"média\" usada é a participação da rede no mercado total (3,83%), e o valor \"se chegasse à média\" é uma referência, não uma previsão."],
]);
novaPag("Página 3: Mercado (acumulado do ano)", pag3alt, {});
novaPag("Página 3: clique em uma categoria e veja os laboratórios", pag3alt, { recolhido: true, sel: true });
detalhe("Página de detalhe: laboratórios", "Ver todos, na página 3", "Acumulado jan a set/2026  |  Categoria: todas  |  Medida: faturamento",
  ["Laboratório", "Mercado R$ Bi", "vs 2025", "Rede R$ Mi", "Rede no laboratório", "Redes que vendem"],
  [2.6, 1.3, 1.2, 1.3, 1.6, 1.5], [
    ["Eurofarma", "12,03", "▲ +13,8%", "474,6", "3,94%", "12 de 12"],
    ["EMS", "10,70", "▲ +15,6%", "482,8", "4,51%", "12 de 12"],
    ["Lilly", "8,68", "▲ +283,2%", "271,4", "3,13%", "12 de 12"],
    ["Achê", "7,64", "▲ +10,2%", "265,1", "3,47%", "12 de 12"],
    ["Cimed", "5,69", "▲ +7,1%", "210,3", "3,70%", "12 de 12"],
    ["Neo Química", "5,48", "▲ +1,7%", "126,1", "2,30%", "12 de 12"],
    ["União Química", "4,23", "▲ +3,4%", "130,3", "3,08%", "12 de 12"],
    ["Biolab-Sanus", "3,81", "▲ +14,0%", "138,5", "3,64%", "12 de 12"],
    ["FQM Grupo", "3,72", "▲ +3,8%", "129,9", "3,50%", "12 de 12"],
    ["Medley", "3,72", "▲ +8,8%", "204,5", "5,50%", "12 de 12"],
    ["Nestlé", "3,68", "▲ +3,3%", "218,4", "5,94%", "12 de 12"],
    ["P&G", "3,66", "▲ +11,5%", "150,8", "4,12%", "12 de 12"],
    ["Novo Nordisk", "3,50", "▼ -37,0%", "94,9", "2,71%", "12 de 12"],
    ["Teuto Brasileiro", "3,31", "▲ +4,2%", "51,1", "1,54%", "12 de 12"],
  ], 13, "Filtro por categoria e por rede; o clique em um laboratório mostra as categorias dele e as redes em que ele vende. Dados reais de jan a set/2026.");
detalhe("Página de detalhe: categorias (tabela hierárquica)", "Ver todas as categorias, na página 3", "Acumulado jan a set/2026  |  Nível: categoria (abre em subcategoria e produto)  |  Medida: faturamento",
  ["Categoria", "Mercado R$ Bi", "Cresc. mercado", "Cresc. rede", "Rede no mercado", "vs 2025 (p.p.)", "Marca própria R$ Mi"],
  [2.4, 1.2, 1.3, 1.2, 1.4, 1.3, 1.5], [
    ["▸ Medicamentos", "109,46", "+11,5%", "+16,7%", "3,40%", "▲ +0,15", "n/d"],
    ["▸ Vitaminas", "8,29", "+5,8%", "+14,6%", "4,40%", "▲ +0,34", "128,8"],
    ["▸ Analgésicos", "7,29", "+3,9%", "+6,2%", "3,38%", "▲ +0,07", "0,7"],
    ["▸ Capilar", "7,18", "+12,7%", "+18,1%", "4,48%", "▲ +0,20", "21,5"],
    ["▸ Dermo", "7,14", "+8,5%", "+15,5%", "3,78%", "▲ +0,23", "30,1"],
    ["▸ Digestivos / prod. intestinais", "6,18", "+7,0%", "+10,8%", "3,34%", "▲ +0,12", "17,7"],
    ["▸ Higiene pessoal", "4,95", "+8,7%", "+9,6%", "4,73%", "▲ +0,04", "22,9"],
    ["▸ Fraldas infantis", "4,66", "+5,6%", "+3,8%", "5,58%", "▼ -0,09", "48,4"],
    ["▸ Tosse e gripe", "4,04", "-4,6%", "-4,5%", "2,79%", "0,00", "7,2"],
    ["▸ Alimentos infantis", "3,83", "+9,0%", "+9,8%", "5,22%", "▲ +0,04", "n/d"],
    ["▸ Alimentos", "3,15", "+11,1%", "+15,9%", "9,56%", "▲ +0,40", "10,6"],
    ["▸ Higiene oral", "2,85", "+8,6%", "+13,6%", "4,43%", "▲ +0,20", "19,0"],
    ["▸ Protetor solar", "2,79", "+1,3%", "+8,5%", "4,22%", "▲ +0,28", "18,6"],
    ["▸ Suplementos nutricionais", "2,35", "+12,4%", "+23,4%", "7,45%", "▲ +0,66", "22,5"],
    ["▸ Fraldas geriátricas", "2,04", "+6,1%", "+15,8%", "6,31%", "▲ +0,53", "69,6"],
  ], 7, "O sinal ▸ abre a subcategoria (níveis do IQVIA) e depois o produto. \"n/d\": sem venda de marca própria na categoria. Dados reais de jan a set/2026.");

// ---------- pagina 4 ----------
slideIntro("Página 4: Redes e marca exclusiva. O que ela explica e por que é assim", [
  ["O que a página responde", "Quanto cada rede pesa e vende de marca própria, onde a marca própria vende abaixo do que o tamanho da rede pede, quem fabrica a marca própria e como ela se compara às marcas exclusivas das outras redes do varejo."],
  ["Por que está assim", "Sem fileira de cartões: duas áreas lado a lado. À esquerda, as redes num gráfico de dispersão (tamanho da rede contra share da marca própria, com a média marcada), em que quem está grande e abaixo da média aparece de imediato, e um simulador de share-alvo. À direita, um seletor alterna as marcas exclusivas do mercado e os fornecedores da marca própria. O clique em uma rede troca o ranking por uma lista dos produtos em que ela vende menos do que o peso dela."],
  ["Quem pediu (de 6 usuários)", "Participação por rede: 5. Pediram \"share da marca própria em cada rede\" (não existia), \"comparativo de fornecedor por categoria e presença por rede\" e \"top 5 marcas exclusivas\" (2). No painel atual, Mercado M.E tem uso frequente de 5 em 6, Participação 4 e Fornecedores ME 4. A maior dor citada foi não conseguir manusear o painel e simular cenários, e o simulador responde a isso. As decisões citadas: cobrar a rede, negociar com fornecedor e adesão."],
  ["De onde vêm os dados", "Mesmo modelo IQVIA. Marca exclusiva é o laboratório de marca própria de cada rede varejista (Raia Drogasil, Pague Menos, DPSP, Panvel e outros, 19 ao todo); os fornecedores da marca própria vêm da coluna de fornecedor de marca exclusiva do cadastro de produtos. Acumulado de janeiro a setembro de 2026. Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "Hoje são três páginas (Participação, Mercado M.E e Fornecedores ME), com barras e tabelas. Passam a ser uma só, com um gráfico novo que mostra de uma vez quem está abaixo da média, um simulador e a visão de fornecedores."],
  ["Como se aprofunda", "Passe o mouse na bolha da Drogal e a dica de ferramenta mostra o share dela mês a mês, contra o ano anterior. Clique e a página mostra onde ela vende menos do que o esperado (as fraldas geriátricas Qualifral e o papel higiênico Newflock). O simulador calcula quanto vale chegar a um share-alvo, e o botão leva à página 2, já filtrada na rede."],
  ["O que fica para validar", "O \"esperado\" usa o peso da rede no total (Drogal: 35,5%) e o valor do simulador é uma referência, não uma previsão. Falta confirmar se cada rede tem sortimento próprio: a Qualifral geriátrica pode não fazer parte do sortimento da Drogal."],
]);
novaPag("Página 4: Redes e marca exclusiva (acumulado do ano)", pagina4, {});
novaPag("Página 4, dica de ferramenta: passe o mouse na bolha da Drogal", pagina4, { tip: true });
novaPag("Página 4: clique na bolha da Drogal e a página mostra onde falta venda", pagina4, { recolhido: true, sel: true });
novaPag("Página 4: o simulador, com o share-alvo da Drogal em 8%", pagina4, { sel: true, alvo: 8.0 });
novaPag("Página 4: o seletor troca para os fornecedores da marca própria", pagina4, { forn: true });

// ---------- pagina 5 ----------
slideIntro("Página 5: Lojas. O que ela explica e por que é assim", [
  ["O que a página responde", "Onde estão as lojas, quanto vendem, quais estados crescem por loja e quais perdem, e onde olhar primeiro para agir."],
  ["Por que está assim", "Também sem fileira de cartões: o mapa por estado ocupa a esquerda (tamanho da bolha é a venda, cor é a variação) e a tabela de estados fica à direita, com lojas, venda e venda por loja contra 2025. Abaixo, o comportamento das lojas (quantas crescem, caem ou são novas) e a concentração da venda. É o fecho da história: do panorama até a loja onde agir."],
  ["Quem pediu (de 6 usuários)", "A página Lojas tem uso frequente de 4 em 6. Pediram \"mapa de vendas por região\" (2), \"média de venda por loja\" (1) e \"total de lojas com venda\" (1). As leituras por loja específica (lojas sem venda de um produto, top lojas por bandeira, SKU em lojas sem venda) dependem de carregar o cadastro de lojas no modelo e da atualização dos CNPJs, e ficam como melhoria do retainer."],
  ["De onde vêm os dados", "Vendas por loja e por mês, com a geografia pelo brick (estado e região). 1.269 lojas com venda em 2026 (1.162 em 2025), em 9 estados: Sudeste (SP, MG, ES, RJ), Nordeste (PB, BA, PE, RN) e Sul (PR). Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "A tabela única de leitura por região e estado vira mapa mais tabela, com comparação com 2025. A venda por loja aparece ao lado do total, para separar o crescimento por loja nova do crescimento por loja."],
  ["Como se aprofunda", "Passe o mouse em um estado e a dica de ferramenta mostra a venda mês a mês e o número de lojas com venda. Clique em Rio de Janeiro: das 65 lojas, 46 vendem menos, e as duas maiores quedas perderam mais de 80% (de R$ 3,5 Mi para R$ 0,65 Mi e de R$ 1,5 Mi para R$ 0,18 Mi)."],
  ["O que fica para validar", "A venda por rede e produto existe, mas a loja específica dentro de uma rede ainda não aparece com nome e rede: o código da loja do IQVIA já liga ao cadastro de lojas em 95,7% das lojas (99,3% da venda), e as 54 restantes dependem da atualização dos CNPJs, que aguarda o retorno das redes. O mapa nativo depende de o recurso de mapas estar ativo no ambiente; se não estiver, a alternativa é barras por estado."],
]);
novaPag("Página 5: Lojas (acumulado do ano)", pagina5, {});
novaPag("Página 5, dica de ferramenta: passe o mouse no Rio de Janeiro", pagina5, { tip: true });
novaPag("Página 5: clique em um estado e a página mostra as lojas que mais caíram", pagina5, { recolhido: true, sel: true });

slideTab("Fica para o retainer: o que depende de ligar a loja ao cadastro", ["Melhoria", "O que entrega", "Do que depende"], [
  ["Loja específica dentro de uma rede", "Nome da loja, filtro por rede na página de lojas, top lojas por bandeira", "Carregar o cadastro de lojas no modelo (95,7% das lojas, 99,3% da venda, já ligam por código) e atualizar os CNPJs das 54 restantes: aguardando o retorno das redes"],
  ["Lojas sem venda de um produto", "Lista de lojas ativas que não vendem um produto da marca própria", "Cadastro de lojas ativas com status mantido pelas redes"],
  ["SKU em lojas sem venda", "Oportunidade de produto por loja, e não só por rede", "Mesmo cruzamento, mais o nível produto por loja já existente no modelo"],
  ["Cruzamento com as bases dos outros painéis", "Painel e Campanha de Vendas falando da mesma loja, pelo CNPJ", "Fase 1 do IQVIA e Fase 2 (royalties) concluídas; alinhar o que cada venda mede"],
], [3.2, 4.2, 4.93], [0.4, 0.9, 0.8, 0.8, 0.8], 10.5, "Hoje o painel não cruza com as bases em Excel dos outros painéis. Esses itens entram como ponto de melhoria do retainer, depois de fechar a Fase 1 do IQVIA e a Fase 2.");

slideTab("Para decidir na reunião", ["Decisão", "Opções", "Sugestão"], [
  ["Nome do painel (slide 4)", "Mercado e Marca Própria; Marca Própria no Mercado; Radar de Mercado; manter Painel IQVIA", "Mercado e Marca Própria, com dados IQVIA como fonte"],
  ["Quando uma rede \"vende\" um produto", "Qualquer venda acima de zero (hoje) ou um valor mínimo no período", "Valor mínimo, definido pela Intercron"],
  ["Ligar a loja ao cadastro de lojas (nome, rede, CNPJ)", "Agora, na Fase 1, ou como melhoria do retainer", "Já liga em 95,7% das lojas (99,3% da venda); decidir o momento"],
  ["Lojas maduras e persistência na página 5", "Incluir ou deixar para depois", "Incluir: separa o crescimento por loja do crescimento por abertura (mesmas lojas: +6,9%)"],
  ["Logos da Assifarma e dos concorrentes nos comparativos", "Incluir nesta fase ou depois", "Depois, com uma base de imagens"],
  ["Recorte de Medicamentos (54% do mercado)", "Por classificação, crônico, controlado ou farmácia popular", "Incluir um seletor, sem nova carga"],
  ["Prazo para decidir o desenho e entrar em vigor", "Decidir até 02/12/2026 e entrar em vigor em 21/12/2026", "Proposta: decisão do desenho até 02/12 e painéis novos em vigor em 21/12/2026, começando 2027 no novo modelo"],
], [3.8, 4.8, 3.73], [0.4, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], 10.5);
slideEncerramento();

// ================= APENDICE INTERNO (so na versao de trabalho) =================
if (COM_ESTUDO) {
  slideTab("Interno: matriz de cobertura, o pedido contra onde está", ["O que foi pedido (formulário) ou era bom no antigo", "Quantos", "Onde fica agora", "Situação"], [
    ["Faturamento da marca própria, mercado e rede; share na rede; participação por rede; oportunidades por rede", "5 e 4", "Páginas 1, 2 e 4", "Coberto"],
    ["Unidades vendidas", "4", "Seletor global Faturamento/Unidades, em todas as páginas", "Coberto"],
    ["Pareto 80/20 de produtos", "4", "Curva na página 2 e coluna de % acumulado na página de detalhe", "Coberto"],
    ["Variação contra o mês anterior e contra o ano anterior", "3 e 3", "Página 1 (mês e acumulado); demais páginas contra o ano anterior", "Coberto"],
    ["Ranking de laboratórios e fornecedores", "2", "Página 3 (laboratórios) e seletor de fornecedores na página 4", "Coberto"],
    ["Top 5 marcas exclusivas", "2", "Página 4, ranking das marcas exclusivas", "Coberto"],
    ["Mapa de vendas por região; total e média de lojas", "2 e 1", "Página 5", "Coberto"],
    ["Comparativo de fornecedor por categoria e presença por rede", "pedido", "Página de detalhe de laboratórios (redes que vendem); fornecedores na página 4", "Parcial (por categoria, via clique)"],
    ["Manusear o painel e simular cenários (maior dor)", "citada", "Simulador de share-alvo na página 4 e páginas de detalhe", "Coberto"],
    ["Análise de lançamentos", "citada", "Cartão de lançamentos na página 2 (sinalizador de produto novo)", "Coberto (nível resumo)"],
    ["Categorias | Comp (tabela hierárquica) e Fornecedores ME", "5 e 4", "Detalhe de categorias; seletor de fornecedores", "Coberto"],
    ["Lojas sem venda de um produto; top lojas por bandeira; SKU em lojas sem venda", "1 e antigo", "Retainer: carregar o cadastro de lojas (já liga por código em 95,7%) e atualizar os CNPJs", "Adiado"],
    ["Painel contado como história, com resumo e possibilidade de aprofundar", "pedido e 1", "Página 1 como resumo, botão Continue em cada página e título que conclui", "Coberto"],
    ["Logos da Assifarma e dos concorrentes; acompanhamento em tempo real", "1 e 1", "Logos: a decidir. Tempo real: dados mensais, selo de atualização no topo", "A decidir"],
  ], [5.2, 1.0, 4.2, 1.93], [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3], 8,"Critério (Davi, 30/11): o painel antigo é parâmetro de melhora; entra o que era bom e o que os poucos respondentes pediram.");

  slideTab("Interno: o que o modelo IQVIA traz, o que já usamos e o que sobra", ["Tabela do modelo", "Tamanho", "Colunas que usamos", "Colunas disponíveis que ainda não usamos"], [
    ["Produto (dim_produto)", "235.792 produtos, 6.612 laboratórios, 113 categorias", "Categoria, laboratório, produto, marca exclusiva, fornecedor da marca exclusiva, sinalizador de novo", "Marca, família, corporação, NEC níveis 1 a 4, áreas da farmácia, crônico, controlado, farmácia popular, PBM, classificação, tipo de fralda"],
    ["Vendas mensais (vendas_mensal)", "25 meses, 12 redes, 12 bandeiras", "Faturamento (RS_PC), rede, bandeira, período", "Unidades (QT_UNIDADE), região intermediária, área trabalhada"],
    ["Período (dim_periodo)", "25 meses (set/2024 a set/2026)", "Mês, ano, acumulado do ano, 12 meses móveis", "Trimestre, semestre"],
    ["Geografia (dim_geografia)", "27 estados, 1.282 bricks", "Estado, região", "Brick, região intermediária"],
    ["Vendas por loja (vendas_loja_mensal)", "1.280 lojas por código", "Venda por loja e estado", "Unidades; o código liga ao cadastro de lojas do Campanha (id_pdv_assifarma) em 95,7% das lojas, mas o cadastro ainda não está no modelo"],
  ], [3.0, 3.0, 3.1, 3.23], [0.38, 0.82, 0.66, 0.5, 0.66], 9.5, "Aberturas úteis sem nova carga: recorte de Medicamentos (crônico, controlado, classificação), lançamentos por marca e família, hierarquia NEC nas categorias.");

  slideTab("Interno: cada elemento novo e o visual nativo do Power BI que o faz", ["No desenho", "Visual nativo do Power BI", "Observação de construção"], [
    ["Curva de Pareto (página 2)", "Gráfico de dispersão com linha, ou de área, com o eixo X em ordem de ranking", "O ponto dos 80% é uma linha de referência; os dados vêm da medida de % acumulado que já existe"],
    ["Dica de ferramenta (páginas 1, 4 e 5)", "Página de dica de ferramenta (tooltip) com gráfico de linhas", "Uma página de dica serve a todas as redes ou estados; o tamanho é 3 por 2 polegadas"],
    ["Simulador de share-alvo (página 4)", "Parâmetro \"e se\" (segmentação em barra) mais medida de potencial", "Potencial = (alvo - share atual) x faturamento da rede; vale para a rede selecionada"],
    ["Seletor Marcas exclusivas | Fornecedores", "Seletor em blocos ligado a um parâmetro de campo", "Troca o visual sem duplicar a página"],
    ["Páginas de detalhe (drill-through)", "Página de drill-through com botão Voltar e tabela", "Ficam fora do menu; herdam os filtros da origem; permitem classificar e exportar"],
    ["Gancho \"Continue\" no topo de cada página", "Botão de navegação de página", "Um botão por página; na última, volta à primeira"],
    ["Múltiplos pequenos (página 3)", "Gráfico de linhas com múltiplos pequenos por categoria", "A escolha das 6 categorias é regra (as maiores, ou as de maior variação)"],
    ["Dispersão das redes e mapa por estado (páginas 4 e 5)", "Dispersão com tamanho (eixo logarítmico) e mapa de bolhas", "O mapa depende de o recurso de mapas estar ativo; alternativa: barras por estado"],
  ], [3.7, 4.3, 4.33], [0.36, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56], 9);
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  if (applyTheme) await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();

