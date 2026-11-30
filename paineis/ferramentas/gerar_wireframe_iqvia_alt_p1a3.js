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
  { text: { text: "WIREFRAME  |  PAINEL IQVIA", options: { x: 7.3, y: 0.14, w: 5.53, h: 0.25, fontSize: 8.5, fontFace: "Consolas", color: TK.acc2, align: "right", margin: 0, charSpacing: 1 } } },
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
    T(s, "Painel IQVIA", { x: fx + 0.16, y: fy + 0.58, w: navW - 0.3, h: 0.18, fontSize: 8.5, color: TK.sup });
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
  blocos(s, bx, cy, 2.9, ch, ["Acumulado", "Mês", "12 meses"], mes ? 1 : 0);
  RR(s, { x: bx + 3.0, y: cy, w: 1.45, h: ch, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: TK.ctrl, width: 1 } });
  T(s, mes ? "Mês: set/2026" : "Até: set/2026", { x: bx + 3.08, y: cy, w: 1.15, h: ch, fontSize: 9.5, valign: "middle" });
  T(s, "▾", { x: bx + 3.0 + 1.45 - 0.28, y: cy, w: 0.22, h: ch, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
  blocos(s, bx + 4.6, cy, 1.9, ch, ["Faturamento", "Unidades"], 0);
  const btnX = bx + cw - 0.9 - 0.1 - 1.55;
  botao(s, btnX, cy, 1.55, ch, "≡  Filtros", !!o.abertos);
  botao(s, bx + cw - 0.9, cy, 0.9, ch, "Limpar", false);
  RR(s, { rectRadius: 0.1, x: bx, y: cy + ch + 0.06, w: cw, h: 0.26, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  T(s, o.faixa, { x: bx + 0.1, y: cy + ch + 0.06, w: cw - 0.2, h: 0.26, fontSize: 9, color: TK.sup, valign: "middle" });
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
    faixa: mes ? "Setembro de 2026, contra agosto de 2026 e setembro de 2025  |  Filtros: nenhum" : "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  Filtros: nenhum",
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção no gráfico: " + sel + " (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const g = 0.13, tot = a.w - 4 * g, hl = tot * 0.25, cx = (tot - 2 * hl) / 3, ky = a.y, kh = 0.95;
  cartao(s, a.x, ky, hl, kh, "Produtos que somam 80%", "281 (21%)", { neutro: true, r: "de 1.360 produtos com venda" }, { neutro: true, r: "os 10 maiores: 14,0% do total" }, true);
  cartao(s, a.x + hl + g, ky, hl, kh, "Lacunas nos 20 maiores", "30 de 240", { neutro: true, r: "17 em Rosário, a menor rede", cor: TK.warn }, { neutro: true, r: "12,5% das combinações produto x rede" }, true);
  const c0 = a.x + 2 * (hl + g);
  cartao(s, c0, ky, cx, kh, "Produtos com venda", "1.360", { ok: true, t: "+7,0%", r: "vs ano anterior" }, { neutro: true, r: "2025: 1.271" });
  cartao(s, c0 + (cx + g), ky, cx, kh, "Oportunidades abertas", "5.276", { ok: true, up: false, t: "-9,3%", r: "vs ano anterior" }, { neutro: true, r: "2025: 5.820" });
  cartao(s, c0 + 2 * (cx + g), ky, cx, kh, "Redes com venda", "12 de 12", { neutro: true, r: "todas vendem a marca própria" }, { neutro: true, r: "" });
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção na tabela: Fraldas infantis (clique de novo para limpar)" : "Filtros: nenhum"),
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

function pagina4(s, fx, fy, fw, fh, o) {
  const sel = !!o.sel; // true = bolha da Drogal selecionada
  const a = shell(s, 3, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: sel
      ? [{ text: "Drogal, até set: ", options: { color: TK.sup } }, { text: "share da marca própria de 5,64%, 1,55 p.p. abaixo da média; o espaço está nas fraldas e no papel higiênico.", options: { bold: true } }]
      : [{ text: "Até set/2026: ", options: { color: TK.sup } }, { text: "a marca própria é a 3ª maior marca exclusiva e a que mais cresce das 5 maiores; 4 de 12 redes estão abaixo da média.", options: { bold: true } }],
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção no gráfico: Drogal (clique de novo para limpar)" : "Filtros: nenhum"),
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
    chip(s, a.x + 0.3 + 2 * cw3, cy, cw3, chh, "Drogal, se chegasse à média", "≈ R$ 43 Mi", "referência, não previsão");
  } else {
    chip(s, a.x + 0.1, cy, cw3, chh, "Share da marca própria na Drogal", "5,64%", "▼ 1,55 p.p. abaixo da média", TK.bad, true);
    chip(s, a.x + 0.2 + cw3, cy, cw3, chh, "Marca própria na Drogal", "R$ 155,84 Mi", "▲ +21,4% vs ano anterior", TK.ok);
    chip(s, a.x + 0.3 + 2 * cw3, cy, cw3, chh, "Peso da Drogal na rede", "35,5%", "R$ 2,76 Bi de R$ 7,79 Bi");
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
  if (sel) { // dica de ferramenta da bolha selecionada
    const d = 0.12 + 0.5 * Math.sqrt(155.84 / 195.73), bxp = lx(2.7635) - d / 2 - 2.55, byp = ly(5.64) - 0.62;
    RR(s, { x: bxp, y: byp, w: 2.4, h: 0.82, rectRadius: 0.08, fill: { color: TK.bg }, line: { color: TK.warn, width: 1 } });
    T(s, [{ text: "Drogal", options: { bold: true, breakLine: true } }, { text: "Rede R$ 2,76 Bi, marca própria R$ 155,84 Mi", options: { breakLine: true } }, { text: "Share 5,64%: faltam 1,55 p.p. até a média", options: { breakLine: true } }, { text: "Se chegasse à média: ≈ R$ 43 Mi", options: { color: TK.warn } }],
      { x: bxp + 0.08, y: byp + 0.05, w: 2.25, h: 0.72, fontSize: 7.5, valign: "top" });
  }
  // ---- zona B: marcas exclusivas, ou o que a Drogal vende abaixo do esperado ----
  cardBox(s, bx, a.y, wB, a.h);
  titulo(s, bx, a.y, wB, sel ? "Drogal: onde a marca própria vende menos do que o peso da rede (esperado: 35,5% de cada produto)" : "A marca própria da Assifarma é a 3ª maior marca exclusiva e a que mais cresce entre as 5 maiores", true, 0.36);
  const cwB = (wB - 0.2 - 0.1) / 2, cyB = a.y + 0.46;
  if (!sel) {
    chip(s, bx + 0.1, cyB, cwB, chh, "Marcas exclusivas no mercado", "R$ 4,18 Bi", "▲ +11,7% · 2,1% do mercado", TK.ok);
    chip(s, bx + 0.2 + cwB, cyB, cwB, chh, "Peso da Assifarma nelas", "13,5%", "2025: 13,1%", null, true);
    const X0 = bx + 0.1, W = wB - 0.2, hyB = cyB + chh + 0.1;
    T(s, "Marca exclusiva", { x: X0, y: hyB, w: W * 0.4, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "Mercado (R$ Mi)", { x: X0 + W * 0.40, y: hyB, w: W * 0.4, h: 0.16, fontSize: 7, color: TK.sup });
    T(s, "vs 2025", { x: X0 + W * 0.84, y: hyB, w: W * 0.16, h: 0.16, fontSize: 7, color: TK.sup });
    const maxM = ME9[0][1], rowH = Math.min(0.24, (a.y + a.h - hyB - 0.25) / 9);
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção no mapa: Rio de Janeiro (clique de novo para limpar)" : "Filtros: nenhum"),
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
  return a;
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  Filtros: nenhum",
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção no mapa em blocos: Qualifral Fralda Geriátrica Grande x30 (clique de novo para limpar)" : "Filtros: nenhum"),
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
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção nos múltiplos pequenos: Fraldas infantis (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  const wl = a.w * 0.62, wr = a.w - wl - 0.12, rx = a.x + wl + 0.12;
  cardBox(s, a.x, a.y, wl, a.h);
  titulo(s, a.x, a.y, wl, "Participação da rede no mercado por mês (out/25 a set/26), escala própria em cada quadro; setas: p.p. contra 2025", true);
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
  titulo(s, rx, y2, wr, sel ? "Fraldas infantis: rede por laboratório" : "Grandes laboratórios com a rede abaixo da média", false);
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

// ================= SLIDES (comparativo) =================
{ const s = pres.addSlide({ masterName: "CAPA" });
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "COMPARATIVO INTERNO", { x: 0.8, y: 2.3, w: 6, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Páginas 1 a 3: um desenho alternativo", { placeholder: "title" });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([{ text: "Para comparar com o wireframe v4, sem substituí-lo", options: { breakLine: true } }, { text: "Uso interno  |  30/11/2026", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } }], { placeholder: "body" });
}

slideTab("O que muda em cada página: v4 contra a alternativa", ["Página", "v4 (a que você aprovou)", "Alternativa", "O que ganha", "O que perde"], [
  ["1. Visão geral", "Frase, 5 cartões, três faixas (resposta, participação, tendência)", "Cadeia mercado, rede e marca própria; ponte do crescimento (rede, categoria ou produto); três períodos lado a lado", "Mostra de onde veio o crescimento e os três períodos de uma vez", "Os 5 cartões com variação em cada indicador e a evolução mensal em linha"],
  ["2. Produtos e oportunidades", "Ranking dos 8 maiores, lacunas por rede e lista de ação", "Mapa em blocos dos 24 maiores (tamanho: venda; cor: variação) e quem sobe e quem cai; o clique abre o produto rede a rede", "Concentração e variação na mesma imagem; aparece a troca de fraldas por pants", "As lacunas por rede (Rosário) e a lista de ação saem da tela"],
  ["3. Mercado", "Tabela das 8 maiores categorias, quem puxa o mercado e laboratórios abaixo da média", "Múltiplos pequenos: participação da rede mês a mês em 6 categorias; quem puxa o mercado", "Tendência no tempo, e não só o acumulado", "Duas categorias a menos na tela e a coluna de crescimento da rede"],
], [1.9, 2.5, 3.1, 2.5, 2.33], [0.4, 1.2, 1.2, 1.2], 9.5, "A moldura (menu retrátil, frase-resumo, período, filtros) é a mesma da v4; só o corpo de cada página muda.");

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 1: de onde veio o crescimento (por rede)", { placeholder: "title" });
  pag1alt(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 1: o mesmo gráfico por categoria", { placeholder: "title" });
  pag1alt(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, cat: true }); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 2: o mapa em blocos dos 24 maiores produtos", { placeholder: "title" });
  pag2alt(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 2: clique em um produto e veja rede a rede", { placeholder: "title" });
  pag2alt(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: true }); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 3: participação da rede mês a mês, por categoria", { placeholder: "title" });
  pag3alt(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Alternativa, página 3: clique em uma categoria e veja os laboratórios", { placeholder: "title" });
  pag3alt(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: true }); }

slideTab("Para decidir: o que reaproveitar", ["Elemento", "Página", "Visual nativo do Power BI", "Ponto de atenção"], [
  ["Cadeia mercado, rede e marca própria", "1", "Três cartões ligados por medidas de razão", "Os percentuais (3,83% e 7,19%) vão em medidas; sem o funil, que ficaria com barras muito finas"],
  ["Ponte do crescimento (cascata)", "1", "Gráfico de cascata, com seletor Rede, Categoria, Produto (parâmetro de campo)", "Eixo começando em R$ 440 Mi; \"Por produto\" tem muitos itens e pede o corte nos maiores"],
  ["Três períodos lado a lado", "1", "Cartões com medidas de período (mês, 12 meses, acumulado)", "Com eles, o seletor de período deixa de ser necessário nesta página"],
  ["Mapa em blocos (treemap)", "2", "Mapa de árvore com cor por regra de variação", "24 produtos mais um bloco \"demais\"; nomes curtos precisam de uma coluna própria no modelo"],
  ["Múltiplos pequenos", "3", "Gráfico de linhas com múltiplos pequenos por categoria", "A escolha das 6 categorias é regra (as maiores, ou as de maior variação)"],
  ["Moldura: menu, frase, período, filtros", "Todas", "Igual à v4", "Nada muda, e pode valer para qualquer das duas versões"],
], [3.2, 0.9, 4.4, 3.83], [0.4, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], 10);

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  if (applyTheme) await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();

