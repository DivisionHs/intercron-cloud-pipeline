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

// ================= SLIDES (versao para a Intercron) =================
{ // 1 capa
  const s = pres.addSlide({ masterName: "CAPA" });
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "WIREFRAME DO PAINEL", { x: 0.8, y: 2.3, w: 6, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Painel IQVIA: as cinco páginas", { placeholder: "title" });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([{ text: "Visão geral, produtos, mercado, redes e lojas, do número ao detalhe", options: { breakLine: true } },
    { text: "Intercron  |  30/11/2026", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } }], { placeholder: "body" });
}

slideTab("As cinco páginas do painel e a ordem", ["Página", "Pergunta que responde", "Páginas do painel atual que ela reúne", "Usuários que usam com frequência (de 6)"], [
  ["1. Visão geral", "Como a marca própria vai contra a rede e o mercado?", "Gerais | Intercron, Gerais | Assifarma", "6 e 5"],
  ["2. Produtos e oportunidades", "Quais produtos sustentam a marca própria e onde ainda há espaço?", "Produtos, Categorias | Comp", "6 e 5"],
  ["3. Mercado", "Como o mercado, as categorias e os laboratórios se comportam?", "Mercado Geral | IQVIA", "5"],
  ["4. Redes e marca exclusiva", "Quanto cada rede pesa e como vão as marcas exclusivas?", "Participação, Mercado M.E, Fornecedores ME", "4, 5 e 4"],
  ["5. Lojas", "Quais lojas vendem e onde há leitura por região?", "Lojas", "4"],
], [2.8, 4.6, 3.3, 1.63], [0.4, 0.7, 0.7, 0.7, 0.7, 0.7], 10.5, "A ordem segue o uso: as duas páginas mais usadas ficam em primeiro e segundo, e o botão \"Ver detalhe\" da visão geral leva direto à página 2.");

slideTab("Do número ao detalhe: o caminho de aprofundamento de cada página", ["Página", "O número que se vê", "1º clique", "Onde chega", "Exemplo real (jan a set/2026)"], [
  ["1. Visão geral", "Marca própria +18,1% contra 2025", "Uma rede no gráfico de participação", "A página inteira filtrada na rede; \"Ver detalhe\" leva à página 2", "Drogal: marca própria +21,4%"],
  ["2. Produtos e oportunidades", "281 produtos somam 80%; 30 lacunas nos 20 maiores", "Uma rede nas barras de lacunas", "A lista de produtos que a rede ainda não vende", "Rosário não vende 17 dos 20 maiores"],
  ["3. Mercado", "A rede perde participação em fraldas infantis", "Uma categoria na tabela", "Os laboratórios da categoria, com ganho e perda de participação", "P&G -0,51 p.p. e Softys -0,55 p.p."],
  ["4. Redes e marca exclusiva", "Drogal com share de 5,64%, abaixo da média de 7,19%", "A bolha da rede", "Os produtos em que ela vende menos do que o peso dela na rede", "Qualifral geriátrica: R$ 31 mil de R$ 6,9 Mi"],
  ["5. Lojas", "Rio de Janeiro cai 4,3%", "Um estado no mapa ou na tabela", "As lojas do estado com maior queda", "Duas lojas caíram mais de 80%"],
], [2.6, 3.0, 2.2, 2.7, 1.83], [0.4, 0.78, 0.78, 0.78, 0.78, 0.78], 10, "Cada página leva do número ao motivo em dois cliques, e o caminho cruza as páginas vizinhas: a lacuna da Drogal (página 4) está nas fraldas, que as páginas 2 e 3 já mostram.");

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
{
  const s = pres.slides[pres.slides.length - 1];
  const runs = [];
  const pt = (t, last) => runs.push({ text: t, options: { bullet: true, fontSize: 11.5, color: TK.text, breakLine: !last, paraSpaceAfter: 6 } });
  pt("O botão Filtros abre e fecha o painel; fechado, uma faixa mostra o que está ativo e a base de comparação (por exemplo, \"jan a set/2026, contra jan a set/2025\").");
  pt("O período (acumulado do ano, mês, 12 meses) e a medida (faturamento ou unidades) ficam sempre à vista, fora do painel.");
  pt("Os filtros valem para todas as páginas do painel e o botão Limpar volta ao estado inicial (acumulado do ano).", true);
  T(s, runs, { x: 0.5, y: 5.6, w: 12.3, h: 1.3, valign: "top", fontSize: 11.5 });
}

function slideIntro(titulo, linhas) {
  return slideTab(titulo, ["Tópico", "Detalhe"], linhas, [2.4, 9.93], [0.34, 0.5, 0.82, 0.82, 0.58, 0.58, 0.66, 0.5], 9.5);
}

slideIntro("Página 1: Visão geral. O que ela explica e por que é assim", [
  ["O que a página responde", "Como a marca própria vai contra a rede Assifarma e o mercado, no acumulado do ano e no mês, e o que mudou contra o ano anterior."],
  ["Por que está assim", "A resposta vem primeiro, na frase do topo. Dois cartões em destaque (marca própria e share na rede) e o contexto ao lado. O gráfico \"Quem cresceu mais que o mercado?\" fica junto dos cartões, e a tendência mensal vem por último. A página abre em acumulado do ano, a comparação com o ano anterior está em todos os números, e os filtros ficam recolhidos para liberar a tela."],
  ["Quem pediu (de 6 usuários)", "Faturamento da marca própria, do mercado total, share da marca própria na rede, oportunidades por rede e participação por rede: 5 cada. Faturamento da rede e unidades vendidas: 4. Variação contra o mês anterior e contra o mesmo mês do ano anterior: 3 cada, e comparar com o ano anterior é essencial para os 6. Acumulado do ano como padrão: 4. Pediram também gráficos de Assifarma contra o mercado e de marca própria contra o mercado."],
  ["De onde vêm os dados", "Camada gold do modelo IQVIA, com 25 meses (setembro de 2024 a setembro de 2026). Os valores do wireframe são reais: acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025."],
  ["O que muda em relação ao painel de hoje", "12 controles soltos viram um botão Filtros retrátil e um seletor de período. Os cartões ganham hierarquia. As caixas de texto de apoio viram o ícone ⓘ. A página abre num período definido: hoje, com tudo em \"Todos\", os cartões somam os 25 meses."],
  ["Como se aprofunda", "Clique em uma rede no gráfico de participação e a página inteira passa a mostrar só ela. O botão \"Ver detalhe\" das oportunidades leva à página 2, já filtrada na rede. A dica de ferramenta mostra o mês a mês de cada número."],
  ["O que fica para validar", "A regra do CROQUES (2 de 6 marcaram \"precisa ajustar\") e se o mercado total deve reagir ao filtro de rede."],
]);

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 1: Visão geral (acumulado do ano, menu estendido)", { placeholder: "title" });
  pagina1(s, 0.5, 1.3, 12.33, 5.6, { modo: "acum" }); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 1: menu recolhido e painel de filtros aberto", { placeholder: "title" });
  const a = pagina1(s, 0.5, 1.3, 12.33, 5.6, { modo: "acum", recolhido: true, abertos: true });
  drawerFiltros(s, a); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 1: o mesmo painel no modo Mês (setembro/2026)", { placeholder: "title" });
  pagina1(s, 0.5, 1.3, 12.33, 5.6, { modo: "mes" }); }
slideIntro("Página 2: Produtos e oportunidades. O que ela explica e por que é assim", [
  ["O que a página responde", "Quais produtos sustentam a marca própria, quais crescem ou caem contra o ano anterior e onde ainda há espaço para vender mais."],
  ["Por que está assim", "Frase-resumo e dois cartões em destaque: concentração (quantos produtos somam 80%) e lacunas nos 20 maiores. Um ranking dos 8 maiores produtos com a variação contra 2025 e o número de redes que vendem. Barras de lacunas por rede e uma lista de ação que o clique em uma rede filtra. Isso substitui a matriz azul de 20 produtos por 12 redes, em que quase tudo é escuro e a resposta se perde."],
  ["Quem pediu (de 6 usuários)", "A página Produtos é a mais usada do painel atual, junto com a visão geral: 6 de 6 usam com frequência. Categorias | Comp: 5. Oportunidades de produto por rede: 5. Pareto 80/20 de produtos: 4. Lojas sem venda de um produto: 1. Os usuários citam, como decisões que os números sustentam, ajustar o mix, cobrar a rede, adesão de fornecedor ou categoria e análise de lançamentos. \"Top itens de venda por rede da marca própria\" e \"oportunidade individual por rede\" não existem hoje."],
  ["De onde vêm os dados", "Vendas mensais por produto e rede, na camada gold. Marca própria é o laboratório Assifarma (com a exceção CROQUES). Acumulado de janeiro a setembro de 2026: 1.360 produtos com venda, 12 redes. Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "A matriz vira barras de lacunas e lista. O Pareto em faixas de 5% vira uma frase no topo e um ranking com nomes. Os cartões ganham variação contra 2025 e o valor de 2025."],
  ["Como se aprofunda", "Clique em uma rede nas barras de lacunas e a lista mostra o que falta nela; \"Ver todas\" abre a lista completa de produto por rede. Exemplo real: entre os 20 maiores produtos, a Rosário não vende 17."],
  ["O que fica para validar", "Hoje \"a rede vende\" significa qualquer venda acima de zero; propomos um valor mínimo. Também falta confirmar o corte de \"20 maiores\" e a regra do CROQUES."],
]);

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 2: Produtos e oportunidades (acumulado do ano)", { placeholder: "title" });
  pagina2(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 2: clique em uma rede e a lista mostra o que falta", { placeholder: "title" });
  pagina2(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: "Farmácias São Paulo" }); }

slideIntro("Página 3: Mercado. O que ela explica e por que é assim", [
  ["O que a página responde", "Como o mercado e as categorias estão crescendo e se a rede acompanha esse crescimento; quais laboratórios movem o mercado; e onde a rede vende abaixo da sua média."],
  ["Por que está assim", "A mesma estrutura das páginas 1 e 2: frase-resumo, dois cartões em destaque (mercado total e rede no mercado) e o contexto ao lado. Uma tabela das maiores categorias mostra o crescimento do mercado, o da rede e a variação da participação. Um gráfico mostra quem mais ganha e quem mais perde mercado entre os laboratórios. Uma lista mostra os grandes laboratórios em que a rede está abaixo da média. O clique em uma categoria filtra o gráfico e a lista (o segundo slide da página mostra fraldas infantis)."],
  ["Quem pediu (de 6 usuários)", "A página Mercado Geral | IQVIA tem uso frequente de 5 em 6, e Categorias | Comp também 5. Faturamento do mercado total: 5. Ranking de laboratórios e fornecedores: 2. Pediram gráficos de Assifarma contra o mercado e disseram que \"comparativo de fornecedor por categoria e presença por rede\" não existe hoje. As decisões citadas: negociar com fornecedor e custo, ajustar o mix e cobrar a rede."],
  ["De onde vêm os dados", "Mesmo modelo IQVIA. O mercado inclui todos os laboratórios (5.809 com venda em 2026); a rede é o conjunto das bandeiras da Assifarma. Acumulado de janeiro a setembro de 2026, contra o mesmo período de 2025. Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "Hoje a página tem duas tabelas e dois gráficos de barras, sem uma conclusão: lista categorias e laboratórios, mas não diz onde a rede ganha ou perde participação. Agora cada bloco traz direção (ganha, perde) e a lista de ação aponta onde a rede está abaixo da média."],
  ["Como se aprofunda", "Clique em uma categoria e o gráfico e a lista passam a mostrar os laboratórios dela. Exemplo real: em fraldas infantis a rede perde participação em P&G e Softys, e ganha em Kimberly Clark e Santher."],
  ["O que fica para validar", "Medicamentos é 54% do mercado e pode precisar de um recorte por classe. A \"média\" usada na lista de laboratórios é a participação da rede no mercado total (3,83%), e o valor \"se chegasse à média\" é uma referência, não uma previsão. As marcas exclusivas ficam na página 4."],
]);

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 3: Mercado (acumulado do ano)", { placeholder: "title" });
  pagina3(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 3: clique em uma categoria e o painel mostra os laboratórios dela", { placeholder: "title" });
  pagina3(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: true }); }

slideIntro("Página 4: Redes e marca exclusiva. O que ela explica e por que é assim", [
  ["O que a página responde", "Quanto cada rede pesa e vende de marca própria, onde a marca própria vende abaixo do que o tamanho da rede pede e como ela se compara às marcas exclusivas das outras redes do varejo."],
  ["Por que está assim", "Diferente das páginas anteriores, sem fileira de cartões: duas áreas lado a lado. À esquerda, as redes num gráfico de dispersão (tamanho da rede contra share da marca própria, com a média marcada), em que quem está grande e abaixo da média aparece de imediato. À direita, o ranking das marcas exclusivas do mercado. O clique em uma rede troca o ranking por uma lista dos produtos em que ela vende menos do que o peso dela na rede."],
  ["Quem pediu (de 6 usuários)", "Participação por rede: 5. Pediram \"share da marca própria em cada rede\" (não existe hoje), \"comparativo de fornecedor por categoria e presença por rede\" e \"top 5 marcas exclusivas\" (2). No painel atual, Mercado M.E tem uso frequente de 5 em 6, Participação 4 e Fornecedores ME 4. As decisões citadas: cobrar a rede, negociar com fornecedor e adesão."],
  ["De onde vêm os dados", "Mesmo modelo IQVIA. Marca exclusiva é o laboratório de marca própria de cada rede varejista (Raia Drogasil, Pague Menos, DPSP, Panvel e outros, 19 ao todo). Acumulado de janeiro a setembro de 2026, contra o mesmo período de 2025. Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "Hoje são três páginas (Participação, Mercado M.E e Fornecedores ME), com barras e tabelas. Passam a ser uma só, com um gráfico novo que mostra de uma vez quem está abaixo da média."],
  ["Como se aprofunda", "Clique na bolha da Drogal e a página mostra onde ela vende menos do que o esperado: as fraldas geriátricas Qualifral (R$ 31 mil de R$ 6,9 Mi) e o papel higiênico Newflock. O botão leva à página 2, já filtrada na rede."],
  ["O que fica para validar", "O \"esperado\" usa o peso da rede no total (Drogal: 35,5%) e o valor \"se chegasse à média\" é referência. Falta confirmar se cada rede tem sortimento próprio: a Qualifral geriátrica pode não fazer parte do sortimento da Drogal."],
]);

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 4: Redes e marca exclusiva (acumulado do ano)", { placeholder: "title" });
  pagina4(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 4: clique na bolha da Drogal e a página mostra onde falta venda", { placeholder: "title" });
  pagina4(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: true }); }

slideIntro("Página 5: Lojas. O que ela explica e por que é assim", [
  ["O que a página responde", "Onde estão as lojas, quanto vendem, quais estados crescem por loja e quais perdem, e onde olhar primeiro."],
  ["Por que está assim", "Também sem fileira de cartões: o mapa por estado ocupa a esquerda (tamanho da bolha é a venda, cor é a variação) e a tabela de estados fica à direita, com lojas, venda e venda por loja contra 2025. Abaixo, o comportamento das lojas (quantas crescem, caem ou são novas) e a concentração da venda. O clique em um estado mostra as lojas com maior queda."],
  ["Quem pediu (de 6 usuários)", "A página Lojas tem uso frequente de 4 em 6. Pediram \"mapa de vendas por região\" (2), \"média de venda por loja\" (1), \"total de lojas com venda\" (1) e \"lojas sem venda de um produto\" (1). \"Top 3 lojas por bandeira\" e \"SKU em lojas sem venda\" existem no painel atual."],
  ["De onde vêm os dados", "Vendas por loja e por mês, com a geografia pelo brick (estado e região). 1.269 lojas com venda em 2026 (1.162 em 2025), em 9 estados: Sudeste (SP, MG, ES, RJ), Nordeste (PB, BA, PE, RN) e Sul (PR). Os valores do wireframe são reais."],
  ["O que muda em relação ao painel de hoje", "A tabela única de leitura por região e estado vira mapa mais tabela, com comparação com 2025. A venda por loja aparece ao lado do total, para separar o crescimento por loja nova do crescimento por loja."],
  ["Como se aprofunda", "Clique em Rio de Janeiro: das 65 lojas, 46 vendem menos, e as duas maiores quedas perderam mais de 80% (de R$ 3,5 Mi para R$ 0,65 Mi e de R$ 1,5 Mi para R$ 0,18 Mi)."],
  ["O que fica para validar", "O modelo traz a loja só por código: falta ligar o nome, a rede e o CNPJ (a base de lojas da Receita já tem 1.554 CNPJs) para mostrar o nome e filtrar por rede. O mapa nativo depende do recurso de mapas estar ativo no ambiente; se não estiver, a alternativa é barras por estado."],
]);

{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 5: Lojas (acumulado do ano)", { placeholder: "title" });
  pagina5(s, 0.5, 1.3, 12.33, 5.6, {}); }
{ const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 5: clique em um estado e a página mostra as lojas que mais caíram", { placeholder: "title" });
  pagina5(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: true }); }

// ================= APENDICE INTERNO (so na versao de trabalho) =================
if (COM_ESTUDO) {
  slideTab("Interno: visuais nativos das páginas 4 e 5", ["No desenho", "Visual nativo do Power BI", "Observação de construção"], [
    ["Dispersão das redes (tamanho da rede x share da marca própria)", "Gráfico de dispersão com tamanho (bolhas), eixo X em escala logarítmica, rótulo de dados com o nome da rede", "A linha da média é uma linha de referência constante no painel de análise; a cor (acima ou abaixo da média) é formatação condicional"],
    ["Dica de ferramenta da bolha selecionada", "Página de dica de ferramenta (tooltip)", "Mostra rede, marca própria, share e distância até a média; a mesma página serve para todas as redes"],
    ["Ranking das marcas exclusivas", "Tabela com barras de dados e ▲ ▼ por medida de texto, ou barras agrupadas com rótulo", "Destaque da Assifarma por regra de cor"],
    ["Lista de produtos da Drogal", "Tabela com formatação condicional de fonte", "As colunas \"% na Drogal\" e \"Distância\" vêm de medidas que comparam a venda da rede com o peso dela no total"],
    ["Mapa por estado", "Mapa de bolhas (Map) ou mapa preenchido, com localização por estado", "Depende de o recurso de mapas estar ativo no ambiente; alternativa: barras por estado. Tamanho = venda, cor = regra de variação"],
    ["Barra de crescem, caem e novas", "Barras empilhadas 100%, uma por situação da loja", "A situação da loja (cresce, cai, nova) é uma coluna calculada no modelo"],
    ["Chips de concentração e botão \"Ver na página 2\"", "Cartão e botão com navegação de página (drill-through)", "O drill-through leva o filtro de rede para a página 2"],
  ], [3.7, 4.3, 4.33], [0.36, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], 9);

  slideTab("Interno: cada elemento e o visual nativo do Power BI que o faz", ["No desenho", "Visual nativo do Power BI", "Observação de construção"], [
    ["Menu lateral estendido e recolhido", "Botões de navegação de página (ícone e texto), dois grupos alternados por indicadores", "O botão ≡ troca os grupos; a marca da Intercron é uma imagem no grupo estendido"],
    ["Período (Acumulado, Mês, 12 meses) e medida (Faturamento, Unidades)", "Seletor em blocos (botões) ligado a tabelas soltas no modelo", "As medidas leem a escolha com SELECTEDVALUE e SWITCH; sem cópia de visuais"],
    ["Mês de referência", "Seletor em lista suspensa", "Valor padrão: último mês fechado"],
    ["Botão Filtros e painel de filtros", "Botão mais indicador; seletores em lista suspensa agrupados", "O painel abre e fecha por indicador; Limpar é botão de limpar seletores"],
    ["Frase-resumo e faixa de comparação", "Cartão com medida de texto", "Uma só formatação por cartão: na prática o texto sai em uma cor"],
    ["Cartões de indicadores", "Cartão (novo) com valor e rótulos de referência, ou cartão mais medidas de texto", "Setas ▲ ▼ e cor por formatação condicional"],
    ["Quem cresceu mais que o mercado", "Colunas agrupadas, rótulo de dados, cor por regra", "Cinza para o mercado; verde ou vermelho pela regra"],
    ["Participação por rede, oportunidades por rede, lacunas por rede", "Barras agrupadas, ordenadas, com rótulo de dados", "O clique em uma barra filtra os demais visuais da página"],
    ["Evolução mensal", "Gráfico de linhas com duas séries", "Linha 2 é o mesmo mês do ano anterior"],
    ["Quem puxa o mercado (ganhos e perdas por laboratório)", "Barras agrupadas com valores negativos, cor por regra (verde positivo, vermelho negativo)", "O clique em uma categoria da tabela refaz o gráfico para os laboratórios dela"],
    ["Tabela de categorias e lista de laboratórios (página 3)", "Tabela com barras de dados, ▲ ▼ e cor de fonte por formatação condicional", "Medidas de texto para o ▲ ▼; destaque da linha selecionada é o realce nativo"],
    ["Ranking dos 8 maiores produtos e lista de lacunas", "Tabela com barras de dados, ícones e cor de fonte por formatação condicional", "O ▲ ▼ e a palavra \"novo\" saem de uma medida de texto; as barras são a formatação de barras de dados"],
    ["Ícone ⓘ", "Botão com dica de ferramenta (ou página de dica)", "Substitui as caixas de texto de apoio"],
  ], [3.7, 4.3, 4.33], [0.34, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39, 0.39], 8.5);

  slideTab("Interno: página 1, desenho 1.0, painel de hoje e proposta", ["O quê", "Desenho 1.0 (26/10)", "Painel de hoje (prints de 30/11)", "Proposta"], [
    ["Ordem de leitura (F)", "Cartões, gráficos e oportunidades", "Controles no topo, 5 cartões iguais, a resposta no canto inferior esquerdo", "Frase-resumo primeiro; cartões com hierarquia; resposta ao lado dos cartões; tendência por último"],
    ["Filtros", "Botão \"Filtros (8)\" recolhível", "11 listas e 1 seletor soltos no topo", "Botão Filtros retrátil; fechado, só mostra os ativos; aberto, painel com 7 filtros"],
    ["Estado inicial", "Acumulado do ano, mês de referência", "Com tudo em \"Todos\": R$ 532 Bi de mercado e +102% vs ano anterior", "Abre em Acumulado do ano, até o último mês fechado; Limpar volta a esse estado"],
    ["Base de comparação", "Escrita em cada cartão", "Não aparece", "Faixa fixa que muda com o modo"],
    ["Navegação", "Não desenhada", "Link \"Abrir página 3\"", "Menu lateral retrátil com as 5 páginas e a marca da Intercron"],
    ["Cartões", "5 cartões iguais, 2 variações cada", "Os mesmos, todos do mesmo tamanho", "Marca própria e Share em destaque; no acumulado, 1 variação e o valor de 2025"],
    ["Oportunidades", "Bloco que leva à página de produtos", "Cartão, barras e link separados", "Um bloco: número, barras por rede e botão Ver detalhe"],
    ["Textos de apoio", "—", "Instrução abaixo do título e nota no rodapé", "Viram ícone ⓘ com dica de ferramenta"],
  ], [1.6, 2.5, 4.0, 4.23], [0.4, 0.56, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], 9.5);

  slideTab("Interno: o que a página de produtos de hoje diz, com os números da base", ["Elemento de hoje", "O que o dado mostra (jan a set/2026, salvo indicação)", "Problema de leitura", "Proposta"], [
    ["Matriz 20 produtos x 12 redes", "30 de 240 células vazias (12,5%); 17 são de Rosário, a menor rede (R$ 50 Mi, 0,6% da rede Assifarma)", "Um campo escuro e uma coluna clara: a resposta está escondida", "Barras de lacunas por rede e lista de ação filtrada por clique"],
    ["Cartão 5.402 oportunidades (set)", "36% das 14.856 combinações (1.238 produtos x 12 redes); só 30 estão entre os 20 maiores produtos", "Número grande sem tamanho: a maioria é cauda longa", "30 de 240 nos maiores como destaque; o total fica como contexto"],
    ["\"Vende\" = qualquer venda acima de zero", "Newflock papel higiênico: R$ 5,44 Mi no ano, R$ 5,05 Mi só na Indiana; a Drogaria Moderna conta como \"vende\" com R$ 36", "A cobertura parece maior do que é", "A validar: valor mínimo para considerar que a rede vende"],
    ["Pareto em faixas de 5%", "Primeira faixa: 42,2% do faturamento; 272 de 1.238 produtos (22%) somam 80% (set)", "Gráfico abstrato, sem nome de produto", "A frase vai para o topo e o ranking mostra os maiores pelo nome"],
    ["Cartões 1.238, 1.255 e 5.402", "Sem comparação com o ano anterior nem referência", "Número solto, sem direção", "Variação contra 2025 e valor de 2025 nos cartões"],
    ["Onde está o valor", "Rosário tem share de marca própria de 2,3%; a Drogal (maior rede) tem 5,6%, contra 7,2% da média", "Lacuna de produto não mostra o tamanho do ganho", "Candidato à página 4: share por rede e distância até a média (a validar)"],
  ], [2.1, 4.2, 3.3, 2.73], [0.4, 0.82, 0.78, 0.78, 0.7, 0.72, 0.78], 9);

  slideTab("Interno: o padrão de página que vale para todas", ["Princípio", "Na página 1", "Na página 2"], [
    ["Uma pergunta por página, respondida na frase do topo", "A marca própria cresceu 18,1%, acima da rede e do mercado", "21% dos produtos somam 80%; Rosário concentra 17 das 30 lacunas"],
    ["Dois cartões em destaque são a resposta; o resto é contexto", "Marca própria e Share MP na rede", "Produtos que somam 80% e Lacunas nos 20 maiores"],
    ["Título de gráfico que conclui, e não só descreve", "Quem cresceu mais que o mercado?", "No top 8, suplementos e soro crescem e as fraldas caem"],
    ["Ranking com nome e variação, no lugar de gráfico abstrato", "Participação por rede, ordenada", "Top 8 produtos com vs 2025 e redes que vendem"],
    ["Detalhe sob demanda: o clique no gráfico filtra uma lista de ação", "Botão Ver detalhe", "Lacunas por rede filtram a lista de produtos"],
    ["Cor só para direção, sempre com seta e texto", "Setas ▲ ▼ nos cartões", "Setas ▲ ▼ no ranking; âmbar para o alerta de lacuna"],
    ["Texto de apoio vira ícone ⓘ; nada de legenda de cor para explicar o desenho", "Dicas de ferramenta", "A matriz azul escuro e claro sai"],
  ], [4.4, 3.7, 4.23], [0.4, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], 10);
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  if (applyTheme) await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();
