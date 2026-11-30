// Gera o wireframe da pagina 3 (Produtos e oportunidades) do painel IQVIA, no padrao da pagina 1 (v1.2):
// tema Nexus escuro, SOMENTE componentes nativos do Power BI, menu lateral retratil com a marca da Intercron,
// frase-resumo no topo, cartoes com hierarquia, ranking com variacao e lista de acao filtrada por clique.
// Dados reais do modelo publicado, acumulado jan a set/2026 contra jan a set/2025 (consultas de leitura em 30/11/2026).
// Uso: node gerar_wireframe_iqvia_p3_v1.js <saida.pptx>                       (versao para a Intercron)
//      COM_ESTUDO=1 node gerar_wireframe_iqvia_p3_v1.js <saida.pptx>          (versao de trabalho, com diagnostico e principios)
// Precisa do pptxgenjs (NODE_PATH apontando para a pasta node_modules que o contem).
const pptxgen = require("pptxgenjs");
const SKILL = process.env.PPTX_SKILL || "C:/Users/davih/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/47783398-ff16-4739-a747-b6e35e6c8906/1f2da017-cbc1-4f4e-b4a4-02697f51dfc5/skills/pptx";
let applyTheme = null;
try { applyTheme = require(SKILL + "/scripts/apply_theme.js").applyTheme; } catch (e) { console.log("aviso: apply_theme indisponivel"); }

const SAIDA = process.argv[2] || "wireframe-iqvia-p3.pptx";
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
pres.title = "Painel IQVIA: wireframe da pagina 3";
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
const NAV = ["Visão geral", "Mercado", "Produtos e oportunidades", "Redes e marca exclusiva", "Lojas"];
const ICONES = ["⌂", "◔", "▦", "◎", "▤"];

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
  RR(s, { x: bx, y: fy + 0.08, w: cw, h: 0.36, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1.25 } });
  T(s, o.headline, { x: bx + 0.14, y: fy + 0.08, w: cw - 0.28, h: 0.36, fontSize: 11, valign: "middle" });
  const cy = fy + 0.5, ch = 0.32;
  blocos(s, bx, cy, 2.9, ch, ["Acumulado", "Mês", "12 meses"], 0);
  RR(s, { x: bx + 3.0, y: cy, w: 1.45, h: ch, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: TK.ctrl, width: 1 } });
  T(s, "Até: set/2026", { x: bx + 3.08, y: cy, w: 1.15, h: ch, fontSize: 9.5, valign: "middle" });
  T(s, "▾", { x: bx + 3.0 + 1.45 - 0.28, y: cy, w: 0.22, h: ch, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
  blocos(s, bx + 4.6, cy, 1.9, ch, ["Faturamento", "Unidades"], 0);
  botao(s, bx + cw - 0.9 - 0.1 - 1.55, cy, 1.55, ch, "≡  Filtros", false);
  botao(s, bx + cw - 0.9, cy, 0.9, ch, "Limpar", false);
  RR(s, { rectRadius: 0.1, x: bx, y: cy + ch + 0.06, w: cw, h: 0.26, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  T(s, o.faixa, { x: bx + 0.1, y: cy + ch + 0.06, w: cw - 0.2, h: 0.26, fontSize: 9, color: TK.sup, valign: "middle" });
  const topo = cy + ch + 0.06 + 0.26 + 0.08;
  return { x: bx, y: topo, w: cw, h: fy + fh - topo - 0.12 };
}

function chartBase(extra) {
  return Object.assign({ catAxisLabelColor: TK.sup, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 7, valAxisHidden: true,
    valGridLine: { color: TK.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
    plotArea: { fill: { color: TK.surf } }, chartArea: { fill: { color: TK.surf } } }, extra);
}
function bloco(s, x, y, w, h, titulo, info) {
  cardBox(s, x, y, w, h);
  T(s, titulo, { x: x + 0.1, y: y + 0.06, w: w - (info ? 0.5 : 0.2), h: 0.2, fontSize: 9, fontFace: FONTB, valign: "top" });
  if (info) T(s, "ⓘ", { x: x + w - 0.32, y: y + 0.05, w: 0.22, h: 0.22, fontSize: 11, fontFace: "Segoe UI Symbol", color: TK.acc2, align: "center", valign: "middle" });
  return { ax: x + 0.08, ay: y + 0.28, aw: w - 0.16, ah: h - 0.34 };
}
// cartao: v = { t, r, up, ok } (seta + cor) ou { neutro: true, r }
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

// ---------- dados reais (modelo publicado, acumulado jan a set/2026 contra jan a set/2025) ----------
const TOP8 = [ // produto, R$ Mi 2026, variacao contra 2025 (texto), sinal (1 sobe, -1 cai, 0 novo), redes que vendem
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
const LISTA_TODAS = [ // produto, rede, R$ Mi, redes que vendem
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

function pagina3(s, fx, fy, fw, fh, o) {
  const sel = o.sel; // nome da rede selecionada no grafico de lacunas, ou undefined
  const a = shell(s, 2, fx, fy, fw, fh, {
    recolhido: o.recolhido,
    headline: [{ text: "Em 2026, até setembro: ", options: { color: TK.sup } }, { text: "21% dos produtos somam 80% da marca própria; Rosário concentra 17 das 30 lacunas entre os 20 maiores.", options: { bold: true } }],
    faixa: "Acumulado de janeiro a setembro de 2026, contra janeiro a setembro de 2025  |  " + (sel ? "Seleção no gráfico: " + sel + " (clique de novo para limpar)" : "Filtros: nenhum"),
  });
  // faixa 1: hierarquia (2 destaques = a resposta; 3 de contexto)
  const g = 0.13, tot = a.w - 4 * g, hl = tot * 0.25, cx = (tot - 2 * hl) / 3, ky = a.y, kh = 0.95;
  cartao(s, a.x, ky, hl, kh, "Produtos que somam 80%", "281 (21%)", { neutro: true, r: "de 1.360 produtos com venda" }, { neutro: true, r: "os 10 maiores: 14,0% do total" }, true);
  cartao(s, a.x + hl + g, ky, hl, kh, "Lacunas nos 20 maiores", "30 de 240", { neutro: true, r: "17 em Rosário, a menor rede", cor: TK.warn }, { neutro: true, r: "12,5% das combinações produto x rede" }, true);
  const c0 = a.x + 2 * (hl + g);
  cartao(s, c0, ky, cx, kh, "Produtos com venda", "1.360", { ok: true, t: "+7,0%", r: "vs ano anterior" }, { neutro: true, r: "2025: 1.271" });
  cartao(s, c0 + (cx + g), ky, cx, kh, "Oportunidades abertas", "5.276", { ok: true, up: false, t: "-9,3%", r: "vs ano anterior" }, { neutro: true, r: "2025: 5.820" });
  cartao(s, c0 + 2 * (cx + g), ky, cx, kh, "Redes com venda", "12 de 12", { neutro: true, r: "todas vendem a marca própria" }, { neutro: true, r: "" });
  // faixa 2: ranking com variacao (2/3) e lacunas por rede (1/3)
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
  // faixa 3: lista de acao, filtrada pelo clique no grafico de lacunas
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

function tab(s, cabecalho, linhas, colW, rowH, fs) {
  const head = cabecalho.map((t) => ({ text: t, options: { bold: true, color: TK.onAcc, fill: { color: TK.acc }, fontSize: fs + 0.5, fontFace: FONTB } }));
  const body = linhas.map((l, i) => l.map((t, j) => ({ text: t, options: { fontSize: fs, color: TK.text, bold: j === 0, fill: { color: i % 2 ? TK.surf2 : TK.surf } } })));
  s.addTable([head].concat(body), { x: 0.5, y: 1.35, w: colW.reduce((p, q) => p + q, 0), colW, rowH, fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.03, 0.08, 0.03, 0.08] });
}

// ================= SLIDES =================
{ // capa
  const s = pres.addSlide({ masterName: "CAPA" });
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "WIREFRAME DO PAINEL", { x: 0.8, y: 2.3, w: 6, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Painel IQVIA: página 3, Produtos e oportunidades", { placeholder: "title" });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([{ text: "Ranking de produtos, lacunas por rede e lista de ação", options: { breakLine: true } },
    { text: "Intercron  |  30/11/2026", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } }], { placeholder: "body" });
}

if (COM_ESTUDO) { // diagnostico da pagina 3 de hoje (versao de trabalho)
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("O que a página 3 de hoje diz, com os números da base", { placeholder: "title" });
  tab(s, ["Elemento de hoje", "O que o dado mostra (jan a set/2026, salvo indicação)", "Problema de leitura", "Proposta"], [
    ["Matriz 20 produtos x 12 redes", "30 de 240 células vazias (12,5%); 17 são de Rosário, a menor rede (R$ 50 Mi, 0,6% da rede Assifarma)", "Um campo escuro e uma coluna clara: a resposta está escondida num desenho que parece \"tudo igual\"", "Barras de lacunas por rede e lista de ação filtrada por clique"],
    ["Cartão 5.402 oportunidades (set)", "São 36% das 14.856 combinações (1.238 produtos x 12 redes), mas só 30 estão entre os 20 maiores produtos", "Número grande sem tamanho: a maioria é cauda longa de produtos pequenos", "30 de 240 nos maiores como destaque; o total fica como contexto"],
    ["\"Vende\" = qualquer venda acima de zero", "Newflock papel higiênico: R$ 5,44 Mi no ano, R$ 5,05 Mi só na Indiana; a Drogaria Moderna conta como \"vende\" com R$ 36", "A cobertura parece maior do que é", "A validar: valor mínimo para considerar que a rede vende"],
    ["Pareto em faixas de 5%", "Primeira faixa: 42,2% do faturamento; 272 de 1.238 produtos (22%) somam 80% (set)", "Gráfico abstrato, sem nome de produto; a frase de baixo é a mensagem real", "A frase vai para o topo e o ranking mostra os maiores pelo nome"],
    ["Cartões 1.238, 1.255 e 5.402", "Sem comparação com o ano anterior nem referência", "Número solto, sem direção", "Variação contra 2025 e valor de 2025 nos cartões"],
    ["Onde está o valor", "Rosário (menor rede) tem share de marca própria de 2,3%; a Drogal (maior rede) tem 5,6%, contra 7,2% da média", "Lacuna de produto não mostra o tamanho do ganho", "Candidato à página 4 (Redes): share por rede e distância até a média (a validar)"],
  ], [2.1, 4.2, 3.3, 2.73], [0.4, 0.82, 0.78, 0.78, 0.7, 0.72, 0.78], 9);
}

if (COM_ESTUDO) { // principios replicaveis (versao de trabalho)
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("O padrão de página que vale para todas", { placeholder: "title" });
  tab(s, ["Princípio", "Na página 1", "Na página 3"], [
    ["Uma pergunta por página, respondida na frase do topo", "A marca própria cresceu 18,1%, acima da rede e do mercado", "21% dos produtos somam 80%; Rosário concentra 17 das 30 lacunas"],
    ["Dois cartões em destaque são a resposta; o resto é contexto", "Marca própria e Share MP na rede", "Produtos que somam 80% e Lacunas nos 20 maiores"],
    ["Título de gráfico que conclui, e não só descreve", "Quem cresceu mais que o mercado?", "No top 8, suplementos e soro crescem e as fraldas caem"],
    ["Ranking com nome e variação, no lugar de gráfico abstrato", "Participação por rede, ordenada", "Top 8 produtos com vs 2025 e redes que vendem"],
    ["Detalhe sob demanda: o clique no gráfico filtra uma lista de ação", "Botão Ver detalhe", "Lacunas por rede filtram a lista de produtos"],
    ["Cor só para direção (verde, vermelho), sempre com seta e texto", "Setas ▲ ▼ nos cartões", "Setas ▲ ▼ no ranking; âmbar para o alerta de lacuna"],
    ["Texto de apoio vira ícone ⓘ; nada de legenda de cor para explicar o desenho", "Dicas de ferramenta", "A matriz azul escuro e claro sai"],
  ], [4.4, 3.7, 4.23], [0.4, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], 10);
}

{ // pagina 3, menu estendido
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 3: Produtos e oportunidades (acumulado do ano)", { placeholder: "title" });
  pagina3(s, 0.5, 1.3, 12.33, 5.6, {});
}
{ // pagina 3, rede selecionada, menu recolhido
  const s = pres.addSlide({ masterName: "CONTEUDO" });
  s.addText("Página 3: clique em uma rede e a lista mostra o que falta", { placeholder: "title" });
  pagina3(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, sel: "Farmácias São Paulo" });
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  if (applyTheme) await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();
