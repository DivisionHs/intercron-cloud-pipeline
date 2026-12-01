// Wireframe v5 do painel unificado (Desempenho das Redes + Campanha de Vendas): padrao visual e pagina 1, com DADOS REAIS.
// Mesmo desenho do wireframe do IQVIA: tema Nexus escuro, so componentes nativos do Power BI, menu lateral retratil com a marca
// da Intercron, filtros retrateis, frase que conclui no topo (leitura em F), fio da historia com "Continue", status com forma e palavra.
// Numeros: Base-Nova-Build/wireframe_v5/numeros_pagina1.json, gerado por scripts/12_numeros_wireframe_unificado.py (somente leitura da BASE_CAMPANHAS.xlsx).
// Uso: node gerar_wireframe_unificado_v5.js <saida.pptx>        (precisa do pptxgenjs via NODE_PATH)
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const SKILL = process.env.PPTX_SKILL || "C:/Users/davih/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/47783398-ff16-4739-a747-b6e35e6c8906/1f2da017-cbc1-4f4e-b4a4-02697f51dfc5/skills/pptx";
let applyTheme = null;
try { applyTheme = require(SKILL + "/scripts/apply_theme.js").applyTheme; } catch (e) { console.log("aviso: apply_theme indisponivel"); }

const SAIDA = process.argv[2] || "wireframe-unificado-v5.pptx";
const DADOS = "G:/Meu Drive/Mind/01-Projetos/Intercron/Base-Nova-Build/wireframe_v5/numeros_pagina1.json";
const LOGO_DIR = "G:/Meu Drive/Mind/01-Projetos/Nexus-Marca/svg/";
const LOGO_H = LOGO_DIR + "logo-horizontal-escuro.svg";
const WORDMARK = LOGO_DIR + "wordmark-sem-intelligence-escuro.svg";
const SIMBOLO_COMPLETO = LOGO_DIR + "simbolo-completo-escuro.svg";
const LOGO_IC = "C:/intercron-cloud-pipeline/paineis/ferramentas/assets/intercron-wordmark.png"; // 531 x 83
const D = JSON.parse(fs.readFileSync(DADOS, "utf8"));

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
pres.title = "Painel de vendas das redes: wireframe";
pres.author = "Nexus Intelligence";

pres.defineSlideMaster({ title: "CAPA", background: { color: TK.bg }, objects: [
  { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.75, w: 8.6, h: 1.4, fontSize: 38, fontFace: FONTB, color: TK.text, align: "left", valign: "top", margin: 0 }, text: "" } },
  { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.6, w: 8.0, h: 1.0, fontSize: 16, fontFace: FONT, color: TK.sup, valign: "top", margin: 0 }, text: "" } } ] });
pres.defineSlideMaster({ title: "CONTEUDO", background: { color: TK.bg }, objects: [
  { image: { x: 0.5, y: 0.15, w: 0.75, h: 0.75 * 71 / 240, path: WORDMARK } },
  { text: { text: "WIREFRAME  |  PAINEL DE VENDAS DAS REDES", options: { x: 7.3, y: 0.14, w: 5.53, h: 0.25, fontSize: 8.5, fontFace: "Consolas", color: TK.acc2, align: "right", margin: 0, charSpacing: 1 } } },
  { line: { x: 0.5, y: 0.5, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
  { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.6, w: 12.3, h: 0.62, fontSize: 26, fontFace: FONTB, color: TK.text, align: "left", valign: "middle", margin: 0 }, text: "" } },
  { line: { x: 0.5, y: 7.02, w: 12.33, h: 0, line: { color: TK.line, width: 0.75 } } },
  { text: { text: "Nexus Intelligence", options: { x: 0.5, y: 7.08, w: 5, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, margin: 0 } } } ],
  slideNumber: { x: 11.8, y: 7.08, w: 1.03, h: 0.25, fontSize: 9, fontFace: "Consolas", color: TK.sup, align: "right" } });

// ---------- helpers ----------
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: FONT, color: TK.text }, o));
const R = (s, o) => s.addShape(pres.ShapeType.rect, o);
const RR = (s, o) => s.addShape(pres.ShapeType.roundRect, Object.assign({ rectRadius: 0.05 }, o));
const fmt = (n, d) => n.toFixed(d).replace(".", ",");
const mi = (v) => fmt(v / 1e6, 2);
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
const NAV = ["Visão geral", "Desempenho das redes", "Campanha de vendas", "Tendência e projeção", "Lojas"];
const ICONES = ["⌂", "▦", "◔", "◎", "▤"];
// fio da historia: onde estamos, quem entrega, a campanha, para onde vamos, onde agir
const PROXIMA = ["Continue: quem entrega (Redes)  →", "Continue: a campanha  →", "Continue: para onde vamos  →", "Continue: onde agir (Lojas)  →", "Fim da história: voltar ao início  ↺"];

function shell(s, ativo, fx, fy, fw, fh, o) {
  const recolhido = !!o.recolhido, navW = recolhido ? 0.7 : 1.9;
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
    T(s, "Painel de vendas das redes", { x: fx + 0.16, y: fy + 0.58, w: navW - 0.3, h: 0.18, fontSize: 8.5, color: TK.sup });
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
  const cy = fy + 0.5, ch = 0.32, btnX = bx + cw - 0.9 - 0.1 - 1.55;
  const bl = o.blocos || { itens: ["Mês fechado", "Acumulado do ano"], ativo: 0 }, bw0 = bl.itens.length === 3 ? 3.3 : 3.0, dw = o.dropW || 1.45;
  blocos(s, bx, cy, bw0, ch, bl.itens, bl.ativo);
  RR(s, { x: bx + bw0 + 0.1, y: cy, w: dw, h: ch, rectRadius: 0.08, fill: { color: TK.surf }, line: { color: TK.ctrl, width: 1 } });
  T(s, o.drop || "Mês: out/2026", { x: bx + bw0 + 0.18, y: cy, w: dw - 0.35, h: ch, fontSize: 9.5, valign: "middle" });
  T(s, "▾", { x: bx + bw0 + 0.1 + dw - 0.28, y: cy, w: 0.22, h: ch, fontSize: 10, color: TK.sup, align: "center", valign: "middle" });
  botao(s, btnX, cy, 1.55, ch, "≡  Filtros", !!o.abertos);
  botao(s, bx + cw - 0.9, cy, 0.9, ch, "Limpar", false);
  RR(s, { rectRadius: 0.1, x: bx, y: cy + ch + 0.06, w: cw, h: 0.26, fill: { color: TK.surf }, line: { color: TK.line, width: 0.75 } });
  T(s, o.faixa, { x: bx + 0.1, y: cy + ch + 0.06, w: cw - 3.1, h: 0.26, fontSize: 9, color: TK.sup, valign: "middle" });
  RR(s, { x: bx + cw - 2.95, y: cy + ch + 0.09, w: 2.85, h: 0.2, rectRadius: 0.1, fill: { color: TK.surf2 }, line: { color: TK.acc, width: 1 } });
  T(s, PROXIMA[ativo], { x: bx + cw - 2.95, y: cy + ch + 0.09, w: 2.85, h: 0.2, fontSize: 8, bold: true, color: TK.acc2, align: "center", valign: "middle" });
  const topo = cy + ch + 0.06 + 0.26 + 0.08;
  return { x: bx, y: topo, w: cw, h: fy + fh - topo - 0.12, btnX, cy, ch, fy };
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
function waterfall(s, x, y, w, h, itens, ymin, ymax) {
  const n = itens.length, slot = w / n, bw = slot * 0.6;
  const py = (v) => y + h * (1 - (v - ymin) / (ymax - ymin));
  s.addShape(pres.ShapeType.line, { x, y: y + h, w, h: 0, line: { color: TK.ctrl, width: 0.75 } });
  let acum = 0;
  itens.forEach((it, i) => {
    const bx = x + i * slot + (slot - bw) / 2;
    let topo, base, cor;
    if (it.total) { topo = it.v; base = ymin; acum = it.v; cor = TK.data[4]; }
    else { base = it.v >= 0 ? acum : acum + it.v; topo = it.v >= 0 ? acum + it.v : acum; acum += it.v; cor = it.v >= 0 ? TK.ok : TK.bad; }
    RR(s, { x: bx, y: py(topo), w: bw, h: Math.max(0.03, py(base) - py(topo)), rectRadius: 0.03, fill: { color: cor }, line: { color: cor, width: 0.25 } });
    const rot = it.total ? fmt(it.v, 2) : (it.v >= 0 ? "+" : "") + fmt(it.v, 2);
    T(s, rot, { x: bx - 0.15, y: py(topo) - 0.18, w: bw + 0.3, h: 0.16, fontSize: 7, bold: true, align: "center", valign: "middle", color: it.total ? TK.text : cor });
    T(s, it.n, { x: x + i * slot - 0.04, y: y + h + 0.04, w: slot + 0.08, h: 0.3, fontSize: 6, color: TK.sup, align: "center", valign: "top" });
    if (i < n - 1) s.addShape(pres.ShapeType.line, { x: bx + bw, y: py(acum), w: slot - bw, h: 0, line: { color: TK.ctrl, width: 0.5, dashType: "dash" } });
  });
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

// ---------- numeros reais (out/2026 fechado, nov/2026 ate a ultima semana recebida) ----------
const NOME = { DROGAFARMA: "Drogafarma", DROGAL: "Drogal", DROGARIA_CRISTINA: "Drogaria Cristina", DROGARIA_MODERNA: "Drogaria Moderna", DROGA_LIDER: "Droga Líder",
  FARMACIAS_SAO_PAULO: "Farmácias São Paulo", INDIANA: "Indiana", MINAS_BRASIL: "Minas Brasil", REDEPHARMA: "Redepharma", VALE_VERDE: "Vale Verde" };
const CURTO = { DROGARIA_CRISTINA: "Cristina", DROGARIA_MODERNA: "Moderna", DROGA_LIDER: "Líder", FARMACIAS_SAO_PAULO: "F. São Paulo", MINAS_BRASIL: "Minas Brasil", VALE_VERDE: "Vale Verde" };
const OUT = "2026-10", ANT = "2025-10", NOV = "2026-11";
const mOut = D.por_mes[OUT], real = mOut.venda, meta = mOut.meta, pct = 100 * real / meta, gap = meta - real;
const yoy = 100 * (real / D.por_mes[ANT].venda - 1);
const status = (p) => (p >= 100 ? { ico: "●", txt: "Na meta", cor: TK.ok } : p >= 95 ? { ico: "▲", txt: "Atenção", cor: TK.warn } : { ico: "■", txt: "Crítico", cor: TK.bad });
const REDES = D.redes_dentro.map((c) => { const r = D.por_rede[OUT + "|" + c], a = D.por_rede[ANT + "|" + c];
  return { c, nome: NOME[c] || c, curto: CURTO[c] || NOME[c] || c, real: r.venda, meta: r.meta, pct: 100 * r.venda / r.meta, dif: r.venda - r.meta, yoy: 100 * (r.venda / a.venda - 1) }; });
const RANK = REDES.slice().sort((p, q) => q.pct - p.pct);
const NA_META = RANK.filter((r) => r.pct >= 100);
const PIOR = REDES.slice().sort((p, q) => p.dif - q.dif)[0];
const PARTE_PIOR = 100 * (-PIOR.dif) / gap;
const MESES26 = D.meses.filter((m) => m >= "2026-01" && m <= OUT);
const PCT26 = MESES26.map((m) => 100 * D.por_mes[m].venda / D.por_mes[m].meta);
const ROT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out"];
let abaixo = 0; for (let i = PCT26.length - 1; i >= 0 && PCT26[i] < 100; i--) abaixo++;
const NOV_REAL = D.por_mes[NOV].venda, NOV_META = D.por_mes[NOV].meta;
const sems = new Set(Object.keys(D.por_semana).filter((k) => k.startsWith(NOV + "|")).map((k) => k.split("|")[2]).filter((x) => x !== "sem"));
const ULT_SEM = Math.max.apply(null, Array.from(sems).map(Number));
const FIM_SEM = { 1: "07/11", 2: "15/11", 3: "21/11", 4: "30/11" }[ULT_SEM];
const HEADLINE = [{ text: "Outubro/2026: ", options: { color: TK.sup } }, { text: "o painel fechou em " + fmt(pct, 1) + "% da meta; só " + NA_META.length + " de " + REDES.length + " redes bateram e a " + PIOR.nome + " responde por " + Math.round(PARTE_PIOR) + "% da diferença.", options: { bold: true } }];

// ---------- pagina 1: Visao geral ----------
function pagina1(s, fx, fy, fw, fh, o) {
  const a = shell(s, 0, fx, fy, fw, fh, { recolhido: o.recolhido, abertos: o.abertos, headline: HEADLINE,
    faixa: "Out/2026, mês fechado, contra a meta do mês e out/2025  |  " + REDES.length + " redes  |  Filtros: nenhum  |  Dados de out/2026 completos" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95, st = status(pct);
  cartao(s, a.x, ky, kw, kh, "Atingimento da meta", fmt(pct, 1) + "%", { neutro: true, r: st.ico + " " + st.txt + ": faixa de 95% a 100%", cor: st.cor }, { neutro: true, r: "Meta de out: R$ " + mi(meta) + " Mi" }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Venda real", "R$ " + mi(real) + " Mi", { ok: yoy >= 0, t: (yoy >= 0 ? "+" : "") + fmt(yoy, 1) + "%", r: "vs out/2025" }, { neutro: true, r: "Out/2025: R$ " + mi(D.por_mes[ANT].venda) + " Mi" });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Diferença para a meta", "-R$ " + mi(gap) + " Mi", { neutro: true, r: PIOR.nome + ": -R$ " + mi(-PIOR.dif) + " Mi (" + Math.round(PARTE_PIOR) + "%)", cor: TK.warn }, { neutro: true, r: "Maior folga: " + RANK[0].nome + ", +R$ " + mi(RANK[0].dif) + " Mi" });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Redes na meta", NA_META.length + " de " + REDES.length, { neutro: true, r: NA_META.map((r) => r.nome).join(" e ") }, { neutro: true, r: "Abaixo de 100% há " + abaixo + " meses (jun a out)", cor: TK.warn });
  const r3h = 0.72, r2 = ky + kh + 0.08, rh2 = a.h - kh - 0.16 - r3h, tot = a.w - 0.24, w1 = tot * 0.33, w2 = tot * 0.31, w3 = tot - w1 - w2;
  // 1) atingimento mes a mes
  const b1 = bloco(s, a.x, r2, w1, rh2, "Atingimento da meta mês a mês, 2026 (%)", true);
  s.addChart(pres.charts.LINE, [{ name: "Atingimento (%)", labels: ROT.slice(0, PCT26.length), values: PCT26.map((v) => Math.round(v * 10) / 10) }, { name: "Meta (100%)", labels: ROT.slice(0, PCT26.length), values: PCT26.map(() => 100) }],
    chartBase({ x: b1.ax, y: b1.ay, w: b1.aw, h: b1.ah, valAxisHidden: false, valAxisMinVal: 92, valAxisMaxVal: 108, valAxisMajorUnit: 4, valAxisLabelColor: TK.sup, valAxisLabelFontSize: 7,
      chartColors: [TK.data[0], TK.data[1]], lineSize: 2, lineDataSymbolSize: 5, showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7 }));
  // 2) ranking das redes (lista nativa: tabela com barras e icones de status)
  const x2 = a.x + w1 + 0.12, b2 = bloco(s, x2, r2, w2, rh2, "Ranking das redes: % da meta (linha = 100%)", true);
  const cN = x2 + 0.12, wN = w2 * 0.34, cB = cN + wN, wB = w2 * 0.30, cP = cB + wB + 0.04, cS = x2 + w2 - 0.78;
  const hy = r2 + 0.3, rowH = Math.min(0.175, (rh2 - 0.5) / RANK.length), maxP = 125;
  T(s, "Rede", { x: cN, y: hy, w: wN, h: 0.15, fontSize: 7, color: TK.sup, valign: "middle" });
  T(s, "% da meta", { x: cB, y: hy, w: wB, h: 0.15, fontSize: 7, color: TK.sup, valign: "middle" });
  T(s, "Situação", { x: cS, y: hy, w: 0.7, h: 0.15, fontSize: 7, color: TK.sup, valign: "middle" });
  RANK.forEach((r, i) => {
    const yy = hy + 0.2 + i * rowH, ss = status(r.pct), sel = o.tip && r.c === "INDIANA";
    if (sel) RR(s, { x: x2 + 0.05, y: yy - 0.01, w: w2 - 0.1, h: rowH, rectRadius: 0.04, fill: { color: TK.surf2 }, line: { color: TK.acc2, width: 1 } });
    T(s, (i + 1) + "  " + r.nome, { x: cN, y: yy, w: wN, h: rowH - 0.02, fontSize: 7, valign: "middle" });
    RR(s, { x: cB, y: yy + 0.03, w: Math.max(0.05, wB * r.pct / maxP), h: rowH - 0.08, rectRadius: 0.03, fill: { color: ss.cor }, line: { color: ss.cor, width: 0.25 } });
    T(s, fmt(r.pct, 1), { x: cB + wB * r.pct / maxP + 0.04, y: yy, w: 0.4, h: rowH - 0.02, fontSize: 7, valign: "middle" });
    T(s, [{ text: ss.ico + " ", options: { color: ss.cor } }, { text: ss.txt, options: { color: TK.text } }], { x: cS, y: yy, w: 0.78, h: rowH - 0.02, fontSize: 7, valign: "middle" });
  });
  s.addShape(pres.ShapeType.line, { x: cB + wB * 100 / maxP, y: hy + 0.18, w: 0, h: rowH * RANK.length + 0.04, line: { color: TK.sup, width: 0.75, dashType: "dash" } });
  // 3) onde esta a diferenca (cascata, R$ Mi)
  const x3 = x2 + w2 + 0.12, b3 = bloco(s, x3, r2, w3, rh2, "Onde está a diferença (R$ Mi)", true);
  const negs = REDES.filter((r) => r.dif < 0).sort((p, q) => p.dif - q.dif).slice(0, 3), pos = REDES.slice().sort((p, q) => q.dif - p.dif)[0];
  const usados = new Set(negs.concat(pos).map((r) => r.c)), demais = REDES.filter((r) => !usados.has(r.c)).reduce((p, r) => p + r.dif, 0);
  const itens = [{ n: "Meta", v: meta / 1e6, total: true }].concat(negs.map((r) => ({ n: r.curto, v: r.dif / 1e6 })), [{ n: pos.curto, v: pos.dif / 1e6 }, { n: "Demais", v: demais / 1e6 }, { n: "Real", v: real / 1e6, total: true }]);
  waterfall(s, b3.ax + 0.05, b3.ay + 0.22, b3.aw - 0.1, b3.ah - 0.62, itens, Math.floor(real / 1e6 - 1), Math.ceil(meta / 1e6 + 0.3));
  // linha de baixo: mes aberto, marcado e fora das variacoes
  const r3 = r2 + rh2 + 0.08;
  cardBox(s, a.x, r3, a.w, r3h);
  T(s, "Novembro/2026, em andamento: dados até " + FIM_SEM + " (" + ULT_SEM + " de 4 períodos). Fica fora do atingimento e das variações até o mês fechar.", { x: a.x + 0.12, y: r3 + 0.06, w: a.w - 2.2, h: 0.2, fontSize: 9, fontFace: FONTB });
  T(s, [{ text: "Venda até " + FIM_SEM + ": ", options: { color: TK.sup } }, { text: "R$ " + mi(NOV_REAL) + " Mi", options: { bold: true } }, { text: "     Meta do mês inteiro: ", options: { color: TK.sup } }, { text: "R$ " + mi(NOV_META) + " Mi", options: { bold: true } }, { text: "     A tendência do mês aberto está na página 4.", options: { color: TK.sup } }], { x: a.x + 0.12, y: r3 + 0.32, w: a.w - 2.2, h: 0.3, fontSize: 9, valign: "middle" });
  botao(s, a.x + a.w - 1.95, r3 + 0.2, 1.8, 0.3, "Ver tendência  →", false);
  if (o.tip) { // dica de ferramenta: passar o mouse na linha da Indiana
    const t = REDES.find((r) => r.c === "INDIANA"), tx = x2 - 2.6, ty = r2 + 0.6;
    RR(s, { x: tx, y: ty, w: 3.4, h: 2.15, rectRadius: 0.08, fill: { color: TK.bg }, line: { color: TK.acc2, width: 1.25 } });
    T(s, [{ text: t.nome, options: { bold: true, fontSize: 10, breakLine: true } }, { text: "Out/2026: R$ " + mi(t.real) + " Mi de R$ " + mi(t.meta) + " Mi  ", options: { breakLine: false } }, { text: "■ Crítico", options: { color: TK.bad, bold: true, breakLine: true } }, { text: (t.yoy >= 0 ? "▲ +" : "▼ ") + fmt(t.yoy, 1) + "% vs out/2025", options: { color: t.yoy >= 0 ? TK.ok : TK.bad, bold: true } }], { x: tx + 0.1, y: ty + 0.06, w: 3.2, h: 0.62, fontSize: 7.5, valign: "top" });
    T(s, "Atingimento da Indiana por mês, 2026 (%)", { x: tx + 0.1, y: ty + 0.72, w: 3.2, h: 0.15, fontSize: 7, color: TK.sup });
    const v = MESES26.map((m) => { const r = D.por_rede[m + "|INDIANA"]; return Math.round(1000 * r.venda / r.meta) / 10; });
    s.addChart(pres.charts.LINE, [{ name: "Indiana", labels: ROT.slice(0, v.length), values: v }, { name: "Meta (100%)", labels: ROT.slice(0, v.length), values: v.map(() => 100) }],
      chartBase({ x: tx + 0.05, y: ty + 0.86, w: 3.3, h: 1.25, valAxisHidden: false, valAxisMinVal: 85, valAxisMaxVal: 110, valAxisMajorUnit: 5, valAxisLabelColor: TK.sup, valAxisLabelFontSize: 6.5, chartColors: [TK.data[0], TK.data[1]], lineSize: 2, lineDataSymbolSize: 4 }));
  }
  return a;
}
function drawerFiltros(s, a) {
  const w = 5.2, h = 2.1, x = a.btnX + 1.55 - w, y = a.cy + a.ch + 0.06;
  RR(s, { x, y, w, h, rectRadius: 0.14, fill: { color: TK.surf }, line: { color: TK.acc, width: 1.5 } });
  T(s, "Filtros", { x: x + 0.2, y: y + 0.1, w: 2, h: 0.25, fontSize: 12, fontFace: FONTB, valign: "middle" });
  botao(s, x + w - 1.9, y + 0.1, 0.9, 0.26, "Limpar", false);
  botao(s, x + w - 0.95, y + 0.1, 0.8, 0.26, "Fechar  ✕", false);
  T(s, "PRINCIPAIS", { x: x + 0.2, y: y + 0.5, w: 3, h: 0.18, fontSize: 8, fontFace: "Consolas", color: TK.acc2, charSpacing: 1 });
  const sw = (w - 0.4 - 0.3) / 3;
  slicer(s, x + 0.2, y + 0.72, sw, "Rede", "Todas", true);
  slicer(s, x + 0.2 + sw + 0.15, y + 0.72, sw, "Campanha", "Todas");
  slicer(s, x + 0.2 + 2 * (sw + 0.15), y + 0.72, sw, "Grupo de lojas", "Todos");
  T(s, "A semana do painel vai de domingo a sábado. As redes fora da meta (Drogafuji, Rosário e Nossa Drogaria) ficam fora de todas as páginas.", { x: x + 0.2, y: y + 1.4, w: w - 0.4, h: 0.55, fontSize: 8, color: TK.sup, valign: "top" });
}

// ================= PAGINAS 2 A 5 (dados reais: numeros_paginas_2_a_5.json) =================
const COM_ESTUDO = !!process.env.COM_ESTUDO;
const D2 = JSON.parse(fs.readFileSync("G:/Meu Drive/Mind/01-Projetos/Intercron/Base-Nova-Build/wireframe_v5/numeros_paginas_2_a_5.json", "utf8"));
const DENTRO = D.redes_dentro;
const sv = (ym, c, s) => D2.semanal_venda[ym + "|" + c + "|" + s] || 0;
const sm = (ym, c, s) => D2.semanal_meta[ym + "|" + c + "|" + s] || 0;
const PERIODOS = [["2026-10", "1", "Out S1"], ["2026-10", "2", "Out S2"], ["2026-10", "3", "Out S3"], ["2026-10", "4", "Out S4"], ["2026-11", "1", "Nov S1"], ["2026-11", "2", "Nov S2"], ["2026-11", "3", "Nov S3"]];
const somaP = (fn, lista, p) => lista.reduce((a, c) => a + fn(p[0], c, p[1]), 0);
const pctPer = (p, lista) => { const m = somaP(sm, lista, p); return m ? 100 * somaP(sv, lista, p) / m : 0; };
const PCT_SEM = PERIODOS.map((p) => pctPer(p, DENTRO));
const NOVP = PERIODOS.filter((p) => p[0] === NOV);
const novV = NOVP.reduce((a, p) => a + somaP(sv, DENTRO, p), 0), novM = NOVP.reduce((a, p) => a + somaP(sm, DENTRO, p), 0), novPct = 100 * novV / novM;
const metaS4 = somaP(sm, DENTRO, [NOV, "4"]);
const tendNov = Math.min(novV + metaS4 * novPct / 100, NOV_META); // prudente: o teto de 100% vale so para a meta geral (cada rede tem meta propria e pode passar de 100%); a confirmar
const metaMes = D2.meta_mensal_2026, metaAno = Object.keys(metaMes).reduce((a, k) => a + metaMes[k], 0);
const realFech = MESES26.reduce((a, m) => a + D.por_mes[m].venda, 0);
const projAno = realFech + tendNov + metaMes["2026-12"], pctAno = 100 * projAno / metaAno;
const MJ = MESES26, M25 = MJ.map((m) => "2025" + m.slice(4));
const gR = (m, c) => D.por_rede[m + "|" + c] || { venda: 0, meta: 0 };
const ROWS2 = DENTRO.map((c) => { const real2 = MJ.reduce((p, m) => p + gR(m, c).venda, 0), meta2 = MJ.reduce((p, m) => p + gR(m, c).meta, 0), a25 = M25.reduce((p, m) => p + gR(m, c).venda, 0), lj = D2.lojas_ativas_rede[c] || 0;
  return { c, nome: NOME[c] || c, real: real2, meta: meta2, a25, pct: 100 * real2 / meta2, yoy: 100 * (real2 / a25 - 1), dif: real2 - meta2, lj, porLoja: lj ? gR(OUT, c).venda / lj / 1000 : 0 }; }).sort((p, q) => q.pct - p.pct);
const TOT2 = ROWS2.reduce((a, r) => ({ real: a.real + r.real, meta: a.meta + r.meta, a25: a.a25 + r.a25, lj: a.lj + r.lj }), { real: 0, meta: 0, a25: 0, lj: 0 });
const pctAc = 100 * TOT2.real / TOT2.meta, yoyAc = 100 * (TOT2.real / TOT2.a25 - 1);
const CRESCEM = ROWS2.filter((r) => r.yoy > 0), CAEM = ROWS2.filter((r) => r.yoy < 0), ACIMA = ROWS2.filter((r) => r.pct >= 100);
const MAIS_CRESCE = ROWS2.slice().sort((p, q) => q.yoy - p.yoy)[0], MAIOR_PESO = ROWS2.slice().sort((p, q) => q.real - p.real)[0];
const sinal = (v, d) => (v >= 0 ? "+" : "") + fmt(v, d);
const milh = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

function pagina2(s, fx, fy, fw, fh, o) {
  const a = shell(s, 1, fx, fy, fw, fh, { recolhido: o.recolhido, blocos: { itens: ["Mês fechado", "Acumulado do ano"], ativo: 1 }, drop: "Até: out/2026",
    headline: [{ text: "Jan a out/2026: ", options: { color: TK.sup } }, { text: "venda de R$ " + fmt(TOT2.real / 1e6, 0) + " Mi, " + sinal(yoyAc, 1) + "% sobre 2025; " + CRESCEM.length + " de " + ROWS2.length + " redes crescem, mas só " + ACIMA.length + " estão acima da meta no ano.", options: { bold: true } }],
    faixa: "Jan a out/2026, contra a meta e jan a out/2025  |  " + ROWS2.length + " redes  |  Filtros: nenhum  |  Dados de jan a out/2026 completos" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95, st = status(pctAc);
  cartao(s, a.x, ky, kw, kh, "Venda acumulada", "R$ " + fmt(TOT2.real / 1e6, 1) + " Mi", { ok: yoyAc >= 0, t: sinal(yoyAc, 1) + "%", r: "vs jan a out/2025" }, { neutro: true, r: "2025: R$ " + fmt(TOT2.a25 / 1e6, 1) + " Mi" }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Atingimento no ano", fmt(pctAc, 1) + "%", { neutro: true, r: st.ico + " " + st.txt, cor: st.cor }, { neutro: true, r: "Meta: R$ " + fmt(TOT2.meta / 1e6, 1) + " Mi" });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Redes que crescem", CRESCEM.length + " de " + ROWS2.length, { neutro: true, r: "Mais: " + MAIS_CRESCE.nome + " (" + sinal(MAIS_CRESCE.yoy, 1) + "%)" }, { neutro: true, r: CAEM.length ? "Caem: " + CAEM.map((r) => r.nome).join(" e ") : "Menor: " + ROWS2.slice().sort((p, q) => p.yoy - q.yoy)[0].nome + " (" + sinal(ROWS2.slice().sort((p, q) => p.yoy - q.yoy)[0].yoy, 1) + "%)", cor: TK.warn });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Maior peso", MAIOR_PESO.nome, { neutro: true, r: fmt(100 * MAIOR_PESO.real / TOT2.real, 0) + "% da venda do ano" }, { neutro: true, r: "Acima da meta no ano: " + ACIMA.length + " redes" });
  const r2 = ky + kh + 0.08, rh = a.h - kh - 0.08, wl = (a.w - 0.12) * 0.62, wr = a.w - 0.12 - wl;
  // tabela por rede: a unica do painel (visual nativo Tabela, com icones de status)
  const b1 = bloco(s, a.x, r2, wl, rh, "Todas as redes: meta, venda e variação no ano (única tabela do painel)", true);
  const colW = [1.35, 0.78, 0.78, 0.78, 0.7, 0.85, 0.7, 1.1], esc = (b1.aw) / colW.reduce((p, q) => p + q, 0);
  const cab = ["Rede", "Meta (Mi)", "Real (Mi)", "Dif. (Mi)", "% da meta", "Situação", "vs 2025", "Venda por loja (mil, out)"];
  const H = (t, i) => ({ text: t, options: { bold: true, color: TK.onAcc, fill: { color: TK.acc }, fontSize: 6.5, fontFace: FONTB, align: i === 0 || i === 5 ? "left" : "right" } });
  const cel = (t, i, k, cor, bold) => ({ text: t, options: { fontSize: 7, color: cor || TK.text, bold: !!bold, fill: { color: k % 2 ? TK.surf2 : TK.surf }, align: i === 0 || i === 5 ? "left" : "right" } });
  const corpo = ROWS2.map((r, k) => { const ss = status(r.pct), cy2 = r.yoy >= 0 ? TK.ok : TK.bad;
    return [cel(r.nome, 0, k), cel(fmt(r.meta / 1e6, 2), 1, k), cel(fmt(r.real / 1e6, 2), 2, k), cel(sinal(r.dif / 1e6, 2), 3, k, r.dif >= 0 ? TK.ok : TK.bad), cel(fmt(r.pct, 1) + "%", 4, k, null, true), cel(ss.ico + " " + ss.txt, 5, k, ss.cor), cel((r.yoy >= 0 ? "▲ " : "▼ ") + sinal(r.yoy, 1) + "%", 6, k, cy2), cel(fmt(r.porLoja, 1), 7, k)]; });
  const stT = status(pctAc), kT = ROWS2.length;
  corpo.push([cel("Total", 0, kT, null, true), cel(fmt(TOT2.meta / 1e6, 2), 1, kT, null, true), cel(fmt(TOT2.real / 1e6, 2), 2, kT, null, true), cel(sinal((TOT2.real - TOT2.meta) / 1e6, 2), 3, kT, (TOT2.real - TOT2.meta) >= 0 ? TK.ok : TK.bad, true), cel(fmt(pctAc, 1) + "%", 4, kT, null, true), cel(stT.ico + " " + stT.txt, 5, kT, stT.cor, true), cel((yoyAc >= 0 ? "▲ " : "▼ ") + sinal(yoyAc, 1) + "%", 6, kT, yoyAc >= 0 ? TK.ok : TK.bad, true), cel(fmt(gR(OUT, DENTRO[0]).venda * 0 + (DENTRO.reduce((p, c) => p + gR(OUT, c).venda, 0)) / TOT2.lj / 1000, 1), 7, kT, null, true)]);
  s.addTable([cab.map(H)].concat(corpo), { x: b1.ax, y: b1.ay, w: b1.aw, colW: colW.map((c) => c * esc), rowH: Math.min(0.245, b1.ah / (corpo.length + 1)), fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.02, 0.06, 0.02, 0.06] });
  // rosca: peso das redes
  const hRight = (rh - 0.08) / 2, xr = a.x + wl + 0.12;
  const b2 = bloco(s, xr, r2, wr, hRight, "Peso das redes na venda do ano", true);
  const top3 = ROWS2.slice().sort((p, q) => q.real - p.real).slice(0, 3), outras = TOT2.real - top3.reduce((p, r) => p + r.real, 0);
  s.addChart(pres.charts.DOUGHNUT, [{ name: "Peso", labels: top3.map((r) => r.nome).concat(["Outras " + (ROWS2.length - 3)]), values: top3.map((r) => Math.round(r.real / 1e5) / 10).concat([Math.round(outras / 1e5) / 10]) }],
    { x: b2.ax, y: b2.ay, w: b2.aw, h: b2.ah, holeSize: 58, chartColors: [TK.data[0], TK.data[1], TK.data[3], TK.data[4]], showPercent: true, showValue: false, showLegend: true, legendPos: "r", legendColor: TK.text, legendFontFace: FONT, legendFontSize: 7, dataLabelColor: TK.text, dataLabelFontSize: 7, dataBorder: { pt: 1, color: TK.surf }, plotArea: { fill: { color: TK.surf } }, chartArea: { fill: { color: TK.surf } } });
  const b3 = bloco(s, xr, r2 + hRight + 0.08, wr, hRight, "Venda mês a mês: 2026 contra 2025 (R$ Mi)", true);
  s.addChart(pres.charts.BAR, [{ name: "2026", labels: ROT.slice(0, MJ.length), values: MJ.map((m) => Math.round(D.por_mes[m].venda / 1e5) / 10) }, { name: "2025", labels: ROT.slice(0, MJ.length), values: M25.map((m) => Math.round(D.por_mes[m].venda / 1e5) / 10) }],
    chartBase({ x: b3.ax, y: b3.ay, w: b3.aw, h: b3.ah, barDir: "col", barGapWidthPct: 50, chartColors: [TK.data[0], TK.data[4]], showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7, valAxisMinVal: 40 }));
  return a;
}

function pagina3(s, fx, fy, fw, fh, o) {
  const piorI = PCT_SEM.indexOf(Math.min.apply(null, PCT_SEM)), melhorI = PCT_SEM.indexOf(Math.max.apply(null, PCT_SEM));
  const a = shell(s, 2, fx, fy, fw, fh, { recolhido: o.recolhido, blocos: { itens: ["Mês", "Semana", "Dia"], ativo: 1 }, drop: "Campanha: Todas", dropW: 1.6,
    headline: [{ text: "Semana a semana: ", options: { color: TK.sup } }, { text: "o atingimento oscila de " + fmt(Math.min.apply(null, PCT_SEM), 0) + "% a " + fmt(Math.max.apply(null, PCT_SEM), 0) + "% porque as faixas do mês têm de 6 a 10 dias; novembro está em " + fmt(novPct, 1) + "% até " + FIM_SEM + ".", options: { bold: true } }],
    faixa: "Out e nov/2026 por semana (faixas do mês)  |  Campanha: todas  |  Dados até " + FIM_SEM + "/2026" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95, st = status(novPct);
  const per = (i) => PERIODOS[i], vP = (i) => somaP(sv, DENTRO, per(i)), mP = (i) => somaP(sm, DENTRO, per(i));
  cartao(s, a.x, ky, kw, kh, "Novembro até " + FIM_SEM, fmt(novPct, 1) + "%", { neutro: true, r: st.ico + " " + st.txt + ": faixa de 95% a 100%", cor: st.cor }, { neutro: true, r: "Venda R$ " + mi(novV) + " Mi, meta até a data R$ " + mi(novM) + " Mi" }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Melhor semana", fmt(PCT_SEM[melhorI], 1) + "%", { neutro: true, r: per(melhorI)[2] + ": venda R$ " + mi(vP(melhorI)) + " Mi" }, { neutro: true, r: "Meta da semana: R$ " + mi(mP(melhorI)) + " Mi" });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Pior semana", fmt(PCT_SEM[piorI], 1) + "%", { neutro: true, r: per(piorI)[2] + ": venda R$ " + mi(vP(piorI)) + " Mi", cor: TK.warn }, { neutro: true, r: "Meta da semana: R$ " + mi(mP(piorI)) + " Mi" });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Cobertura dos dados", DENTRO.length + " de " + DENTRO.length + " redes", { neutro: true, r: "com dados até " + FIM_SEM + " (semana " + ULT_SEM + " de nov)" }, { neutro: true, r: "Drogafuji e Rosário: sem dado em nov", cor: TK.warn });
  const r2 = ky + kh + 0.08, rh2 = 2.4, wl = (a.w - 0.12) * 0.5, wr = a.w - 0.12 - wl;
  const b1 = bloco(s, a.x, r2, wl, rh2, "Atingimento por semana, out e nov/2026 (% da meta)", true);
  s.addChart(pres.charts.BAR, [{ name: "Atingimento (%)", labels: PERIODOS.map((p) => p[2]), values: PCT_SEM.map((v) => Math.round(v * 10) / 10) }],
    chartBase({ x: b1.ax, y: b1.ay, w: b1.aw, h: b1.ah, barDir: "col", barGapWidthPct: 45, chartColors: PCT_SEM.map((v) => status(v).cor), showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7.5, dataLabelFormatCode: '0.0"%"', valAxisMinVal: 0, valAxisMaxVal: 140, catAxisLabelFontSize: 7.5 }));
  const xr = a.x + wl + 0.12, b2 = bloco(s, xr, r2, wr, rh2, "As maiores redes, semana a semana (% da meta, mesma escala)", true);
  const MINIS = [["Indiana", ["INDIANA"]], ["Drogal", ["DROGAL"]], ["Redepharma", ["REDEPHARMA"]], ["Outras 7 redes", DENTRO.filter((c) => !["INDIANA", "DROGAL", "REDEPHARMA"].includes(c))]];
  const mw = (b2.aw - 0.1) / 2, mh = (b2.ah - 0.08) / 2;
  MINIS.forEach((m, i) => {
    const mx = b2.ax + (i % 2) * (mw + 0.1), my = b2.ay + Math.floor(i / 2) * (mh + 0.08), vals = PERIODOS.map((p) => Math.round(10 * pctPer(p, m[1])) / 10);
    T(s, m[0], { x: mx + 0.02, y: my, w: mw - 0.04, h: 0.15, fontSize: 7.5, fontFace: FONTB, valign: "middle" });
    s.addChart(pres.charts.LINE, [{ name: m[0], labels: PERIODOS.map((p) => p[2].replace("Out ", "O").replace("Nov ", "N")), values: vals }, { name: "Meta", labels: PERIODOS.map((p) => p[2]), values: vals.map(() => 100) }],
      chartBase({ x: mx, y: my + 0.15, w: mw, h: mh - 0.15, valAxisMinVal: 60, valAxisMaxVal: 140, chartColors: [TK.data[0], TK.data[1]], lineSize: 1.75, lineDataSymbolSize: 4, catAxisLabelFontSize: 6 }));
  });
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3, mM = PERIODOS.map((p) => somaP(sm, DENTRO, p));
  cardBox(s, a.x, r3, a.w, rh3);
  T(s, "Como a semana é contada", { x: a.x + 0.12, y: r3 + 0.05, w: 3, h: 0.18, fontSize: 9, fontFace: FONTB, color: TK.acc2 });
  T(s, [{ text: "Hoje, até 31/12/2026: ", options: { bold: true } }, { text: "faixas do mês (1 a 7, 8 a 15, 16 a 21 e 22 em diante), com 7, 8, 6 e 9 a 10 dias; a meta semanal vai de R$ " + mi(Math.min.apply(null, mM)) + " Mi a R$ " + mi(Math.max.apply(null, mM)) + " Mi.", options: { breakLine: true } },
    { text: "A partir de 2027: ", options: { bold: true } }, { text: "domingo a sábado, sempre 7 dias. A semana 1 de 2027 vai de 27/12/2026 a 02/01/2027; o mês da semana é o do sábado. A pasta de cada semana leva o nome do domingo que a abre.", options: {} }],
    { x: a.x + 0.12, y: r3 + 0.24, w: a.w - 0.24, h: rh3 - 0.28, fontSize: 8, valign: "top" });
  return a;
}

function pagina4(s, fx, fy, fw, fh, o) {
  const a = shell(s, 3, fx, fy, fw, fh, { recolhido: o.recolhido, blocos: { itens: ["Mês em andamento", "Ano"], ativo: 0 }, drop: "Mês: nov/2026", dropW: 1.5,
    headline: [{ text: "Novembro e o ano: ", options: { color: TK.sup } }, { text: "novembro está em " + fmt(novPct, 1) + "% da meta até " + FIM_SEM + "; no ritmo atual fecha em R$ " + mi(tendNov) + " Mi (" + fmt(100 * tendNov / NOV_META, 1) + "%) e o ano em " + fmt(pctAno, 1) + "% da meta.", options: { bold: true } }],
    faixa: "Nov/2026, mês em andamento  |  Tendência prudente: nunca acima de 100% da meta geral  |  Dados até " + FIM_SEM + "/2026" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95, stT = status(100 * tendNov / NOV_META), stA = status(pctAno), nov25 = D.por_mes["2025-11"].venda, yoyT = 100 * (tendNov / nov25 - 1);
  cartao(s, a.x, ky, kw, kh, "Fechamento de novembro", "R$ " + mi(tendNov) + " Mi", { neutro: true, r: stT.ico + " " + stT.txt + ": " + fmt(100 * tendNov / NOV_META, 1) + "% da meta", cor: stT.cor }, { neutro: true, r: "Meta do mês: R$ " + mi(NOV_META) + " Mi" }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Semanas recebidas", ULT_SEM + " de 4", { neutro: true, r: "Dados de 1 a " + FIM_SEM + "; falta 22 a 30/11" }, { neutro: true, r: "A semana que falta vale " + fmt(100 * metaS4 / NOV_META, 0) + "% da meta do mês" });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Tendência contra nov/2025", sinal(yoyT, 1) + "%", { ok: yoyT >= 0, t: "mês fechado", r: "de nov/2025" }, { neutro: true, r: "Nov/2025: R$ " + mi(nov25) + " Mi" });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Fechamento do ano", fmt(pctAno, 1) + "%", { neutro: true, r: stA.ico + " " + stA.txt, cor: stA.cor }, { neutro: true, r: "R$ " + fmt(projAno / 1e6, 1) + " Mi de R$ " + fmt(metaAno / 1e6, 1) + " Mi" });
  const r2 = ky + kh + 0.08, rh2 = 2.4, wl = (a.w - 0.12) * 0.42, wr = a.w - 0.12 - wl;
  const b1 = bloco(s, a.x, r2, wl, rh2, "Novembro acumulado: real contra meta (R$ Mi)", true);
  const m1 = somaP(sm, DENTRO, NOVP[0]), m2 = m1 + somaP(sm, DENTRO, NOVP[1]), m3 = m2 + somaP(sm, DENTRO, NOVP[2]), v1 = somaP(sv, DENTRO, NOVP[0]), v2 = v1 + somaP(sv, DENTRO, NOVP[1]), v3 = v2 + somaP(sv, DENTRO, NOVP[2]);
  const r1 = (v) => Math.round(v / 1e5) / 10, L4 = ["S1", "S2", "S3", "S4"];
  s.addChart(pres.charts.LINE, [{ name: "Real acumulado", labels: L4, values: [r1(v1), r1(v2), r1(v3), null] }, { name: "Tendência", labels: L4, values: [null, null, r1(v3), r1(tendNov)] }, { name: "Meta acumulada", labels: L4, values: [r1(m1), r1(m2), r1(m3), r1(NOV_META)] }],
    chartBase({ x: b1.ax, y: b1.ay, w: b1.aw, h: b1.ah, valAxisHidden: false, valAxisMinVal: 0, valAxisLabelColor: TK.sup, valAxisLabelFontSize: 7, chartColors: [TK.data[0], TK.warn, TK.data[1]], lineSize: 2, lineDataSymbolSize: 5, showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7 }));
  const xr = a.x + wl + 0.12, b2 = bloco(s, xr, r2, wr, rh2, "Projeção do ano: real, tendência de nov e meta de dez (R$ Mi)", true);
  const MESES12 = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov*", "Dez"], metaV = Object.keys(metaMes).sort().map((k) => r1(metaMes[k]));
  s.addChart(pres.charts.BAR, [{ name: "Meta", labels: MESES12, values: metaV }, { name: "Real (Nov*: tendência)", labels: MESES12, values: MJ.map((m) => r1(D.por_mes[m].venda)).concat([r1(tendNov), 0]) }],
    chartBase({ x: b2.ax, y: b2.ay, w: b2.aw, h: b2.ah, barDir: "col", barGapWidthPct: 45, chartColors: [TK.data[4], TK.data[0]], showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7, valAxisMinVal: 40, catAxisLabelFontSize: 7 }));
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3;
  cardBox(s, a.x, r3, a.w, rh3);
  T(s, "Como a tendência é calculada", { x: a.x + 0.12, y: r3 + 0.05, w: 4, h: 0.18, fontSize: 9, fontFace: FONTB, color: TK.acc2 });
  T(s, "Tendência do mês aberto = venda até a data + meta das semanas que faltam, no ritmo atual (" + fmt(novPct, 1) + "%), nunca acima de 100% da meta geral (regra a confirmar). A projeção do ano soma o real dos meses fechados, a tendência de novembro e a meta de dezembro (ainda sem dado). Novembro fica fora do atingimento e das variações até fechar.",
    { x: a.x + 0.12, y: r3 + 0.24, w: a.w - 0.24, h: rh3 - 0.28, fontSize: 8, valign: "top" });
  return a;
}

// Pagina 4 (continuacao): tendencia por rede, a visao dos socios (tabela Tendencia x Meta do Informativo Socios)
function pagina4b(s, fx, fy, fw, fh, o) {
  const L = DENTRO.map((c) => {
    const mes = ["1", "2", "3", "4"].reduce((p, w) => p + sm(NOV, c, w), 0), ate = NOVP.reduce((p, q) => p + sm(NOV, c, q[1]), 0), real = NOVP.reduce((p, q) => p + sv(NOV, c, q[1]), 0);
    const pr = ate ? 100 * real / ate : 0, falta = sm(NOV, c, "4"), tend = real + falta * pr / 100, a25 = gR("2025-11", c).venda;
    return { c, nome: NOME[c] || c, mes, ate, real, pr, tend, pt: mes ? 100 * tend / mes : 0, falta, yoy: a25 ? 100 * (tend / a25 - 1) : 0 };
  }).sort((p, q) => q.pt - p.pt);
  const sMes = L.reduce((p, r) => p + r.mes, 0), sReal = L.reduce((p, r) => p + r.real, 0), sAte = L.reduce((p, r) => p + r.ate, 0), sTend = L.reduce((p, r) => p + r.tend, 0), sA25 = L.reduce((p, r) => p + gR("2025-11", r.c).venda, 0);
  const NA = L.filter((r) => r.pt >= 100), PIORR = L[L.length - 1], MAISF = L.slice().sort((p, q) => q.falta - p.falta)[0], faltaTot = Math.max(sMes - sTend, 0);
  console.log("pagina4b: soma das redes R$", mi(sTend), "Mi; tendencia total da pagina 4 R$", mi(tendNov), "Mi; redes na meta:", NA.length);
  const a = shell(s, 3, fx, fy, fw, fh, { recolhido: o.recolhido, blocos: { itens: ["Mês em andamento", "Ano"], ativo: 0 }, drop: "Mês: nov/2026", dropW: 1.5,
    headline: [{ text: "Por rede: ", options: { color: TK.sup } }, { text: NA.length + " de " + L.length + " redes fecham novembro na meta no ritmo atual; " + PIORR.nome + " é a que mais preocupa, com " + fmt(PIORR.pt, 1) + "% da meta.", options: { bold: true } }],
    faixa: "Nov/2026, mês em andamento  |  Tendência no ritmo de cada rede, contra a meta individual dela  |  Dados até " + FIM_SEM + "/2026" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95, stP = status(PIORR.pt);
  cartao(s, a.x, ky, kw, kh, "Redes que fecham na meta", NA.length + " de " + L.length, { neutro: true, r: "no ritmo atual de novembro" }, { neutro: true, r: "Abaixo de 95%: " + L.filter((r) => r.pt < 95).length + " redes", cor: TK.warn }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Maior risco", PIORR.nome, { neutro: true, r: stP.ico + " " + stP.txt + ": " + fmt(PIORR.pt, 1) + "% da meta", cor: stP.cor }, { neutro: true, r: "Tendência R$ " + mi(PIORR.tend) + " Mi de R$ " + mi(PIORR.mes) + " Mi" });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Falta para a meta geral", "R$ " + mi(faltaTot) + " Mi", { neutro: true, r: "tendência R$ " + mi(sTend) + " Mi de R$ " + mi(sMes) + " Mi" }, { neutro: true, r: fmt(100 * sTend / sMes, 1) + "% da meta geral", cor: TK.warn });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Semana que falta (22 a 30/11)", MAISF.nome, { neutro: true, r: "maior meta na semana: R$ " + mi(MAISF.falta) + " Mi" }, { neutro: true, r: fmt(100 * MAISF.falta / MAISF.mes, 0) + "% da meta do mês dela" });
  const rh3 = 0.58, r2 = ky + kh + 0.08, rh2 = a.h - kh - 0.16 - rh3, wl = (a.w - 0.12) * 0.62, wr = a.w - 0.12 - wl;
  const b1 = bloco(s, a.x, r2, wl, rh2, "Tendência por rede: meta, venda até " + FIM_SEM + " e fechamento esperado", true);
  const colW = [1.35, 0.8, 0.85, 0.85, 0.85, 0.85, 1.0, 0.75], esc = b1.aw / colW.reduce((p, q) => p + q, 0);
  const cab = ["Rede", "Meta do mês (Mi)", "Venda até " + FIM_SEM + " (Mi)", "% da meta até a data", "Tendência (Mi)", "Tend. % da meta", "Situação", "vs nov/2025"];
  const H = (t, i) => ({ text: t, options: { bold: true, color: TK.onAcc, fill: { color: TK.acc }, fontSize: 6.5, fontFace: FONTB, align: i === 0 || i === 6 ? "left" : "right" } });
  const cel = (t, i, k, cor, bold) => ({ text: t, options: { fontSize: 7, color: cor || TK.text, bold: !!bold, fill: { color: k % 2 ? TK.surf2 : TK.surf }, align: i === 0 || i === 6 ? "left" : "right" } });
  const corpo = L.map((r, k) => { const ss = status(r.pt);
    return [cel(r.nome, 0, k), cel(fmt(r.mes / 1e6, 2), 1, k), cel(fmt(r.real / 1e6, 2), 2, k), cel(fmt(r.pr, 1) + "%", 3, k), cel(fmt(r.tend / 1e6, 2), 4, k), cel(fmt(r.pt, 1) + "%", 5, k, null, true), cel(ss.ico + " " + ss.txt, 6, k, ss.cor), cel((r.yoy >= 0 ? "▲ " : "▼ ") + sinal(r.yoy, 1) + "%", 7, k, r.yoy >= 0 ? TK.ok : TK.bad)]; });
  const kT = L.length, ptT = 100 * sTend / sMes, ssT = status(ptT), yT = 100 * (sTend / sA25 - 1);
  corpo.push([cel("Total", 0, kT, null, true), cel(fmt(sMes / 1e6, 2), 1, kT, null, true), cel(fmt(sReal / 1e6, 2), 2, kT, null, true), cel(fmt(100 * sReal / sAte, 1) + "%", 3, kT, null, true), cel(fmt(sTend / 1e6, 2), 4, kT, null, true), cel(fmt(ptT, 1) + "%", 5, kT, null, true), cel(ssT.ico + " " + ssT.txt, 6, kT, ssT.cor, true), cel((yT >= 0 ? "▲ " : "▼ ") + sinal(yT, 1) + "%", 7, kT, yT >= 0 ? TK.ok : TK.bad, true)]);
  if (!process.env.SEM_TAB4B) s.addTable([cab.map(H)].concat(corpo), { x: b1.ax, y: b1.ay, w: b1.aw, colW: colW.map((c) => c * esc), rowH: Math.min(0.245, b1.ah / (corpo.length + 1)), fontFace: FONT, valign: "middle", border: { type: "solid", pt: 0.5, color: TK.line }, margin: [0.02, 0.06, 0.02, 0.06] });
  const xr = a.x + wl + 0.12, b2 = bloco(s, xr, r2, wr, rh2, "Tendência contra a meta, por rede (% da meta)", true);
  if (!process.env.SEM_CHART4B) s.addChart(pres.charts.BAR, [{ name: "Tendência (% da meta)", labels: L.map((r) => r.nome), values: L.map((r) => Math.round(r.pt * 10) / 10) }],
    chartBase({ x: b2.ax, y: b2.ay, w: b2.aw, h: b2.ah, barDir: "bar", barGapWidthPct: 35, chartColors: L.map((r) => status(r.pt).cor), catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7, dataLabelFormatCode: '0.0"%"', valAxisMinVal: 0, valAxisMaxVal: Math.ceil(Math.max.apply(null, L.map((r) => r.pt)) / 10) * 10 + 10 }));
  const r3 = r2 + rh2 + 0.08;
  cardBox(s, a.x, r3, a.w, rh3);
  T(s, "Como ler esta página:", { x: a.x + 0.12, y: r3 + 0.04, w: 3, h: 0.16, fontSize: 8, fontFace: FONTB, color: TK.acc2 });
  T(s, "Cada rede segue o próprio ritmo até " + FIM_SEM + " e completa a semana que falta com a meta dela. Cada rede tem a meta individual e pode passar de 100%, compensando outra; a meta geral só é batida se a soma fechar em 100% ou mais. A soma das redes (R$ " + mi(sTend) + " Mi) pode diferir da tendência total da página 4 (R$ " + mi(tendNov) + " Mi), que usa o ritmo do conjunto. Novembro fica fora do atingimento e das variações até fechar.",
    { x: a.x + 0.12, y: r3 + 0.2, w: a.w - 0.24, h: rh3 - 0.22, fontSize: 7.5, valign: "top" });
  return a;
}

function pagina5(s, fx, fy, fw, fh, o) {
  const comV = D2.ft_lojas.lojas_com_venda_por_rede, UM = D2.ft_lojas.ultimo_mes, mesUm = ROT[Number(UM.slice(5)) - 1].toLowerCase() + "/" + UM.slice(0, 4);
  const LJ = DENTRO.map((c) => ({ c, nome: NOME[c] || c, at: D2.lojas_ativas_rede[c] || 0, com: comV[c] || 0, pl: (D2.lojas_ativas_rede[c] ? gR(OUT, c).venda / D2.lojas_ativas_rede[c] / 1000 : 0) })).sort((p, q) => q.at - p.at);
  const totAt = LJ.reduce((p, r) => p + r.at, 0), totCom = LJ.reduce((p, r) => p + r.com, 0), outV = DENTRO.reduce((p, c) => p + gR(OUT, c).venda, 0);
  const a = shell(s, 4, fx, fy, fw, fh, { recolhido: o.recolhido, blocos: { itens: ["Mês fechado", "Acumulado do ano"], ativo: 0 }, drop: "Mês: out/2026",
    headline: [{ text: "Lojas: ", options: { color: TK.sup } }, { text: milh(totAt) + " lojas ativas pela Receita contra " + milh(totCom) + " com venda em " + mesUm + ": a diferença é o que validar com as redes.", options: { bold: true } }],
    faixa: "Lojas ativas: base da Receita Federal  |  Venda por loja: último mês disponível, " + mesUm + "  |  Filtros: nenhum" });
  const g = 0.13, kw = (a.w - 3 * g) / 4, ky = a.y, kh = 0.95;
  cartao(s, a.x, ky, kw, kh, "Lojas ativas", milh(totAt), { neutro: true, r: "nas " + DENTRO.length + " redes, pela Receita" }, { neutro: true, r: "1.447 contando as redes fora da meta" }, true);
  cartao(s, a.x + (kw + g), ky, kw, kh, "Lojas com venda, " + mesUm, milh(totCom), { neutro: true, r: "último mês com venda por loja" }, { neutro: true, r: "Diferença para as ativas: " + (totAt - totCom), cor: TK.warn });
  cartao(s, a.x + 2 * (kw + g), ky, kw, kh, "Venda por loja ativa, out", "R$ " + fmt(outV / totAt / 1000, 1) + " mil", { neutro: true, r: "venda do mês ÷ lojas ativas" }, { neutro: true, r: "Maior: " + LJ.slice().sort((p, q) => q.pl - p.pl)[0].nome + " (R$ " + fmt(LJ.slice().sort((p, q) => q.pl - p.pl)[0].pl, 1) + " mil)" });
  cartao(s, a.x + 3 * (kw + g), ky, kw, kh, "Concentração", fmt(D2.ft_lojas.top10_peso_pct, 1) + "%", { neutro: true, r: "da venda nas 10 maiores lojas" }, { neutro: true, r: "em " + mesUm + ": venda pulverizada" });
  const r2 = ky + kh + 0.08, rh2 = 2.4, tot = a.w - 0.24, w1 = tot * 0.42, w2 = tot * 0.28, w3 = tot - w1 - w2;
  const b1 = bloco(s, a.x, r2, w1, rh2, "Lojas ativas e lojas com venda, por rede", true);
  s.addChart(pres.charts.BAR, [{ name: "Ativas (Receita)", labels: LJ.map((r) => r.nome), values: LJ.map((r) => r.at) }, { name: "Com venda em " + mesUm, labels: LJ.map((r) => r.nome), values: LJ.map((r) => r.com) }],
    chartBase({ x: b1.ax, y: b1.ay, w: b1.aw, h: b1.ah, barDir: "bar", barGapWidthPct: 40, chartColors: [TK.data[0], TK.data[1]], catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, showLegend: true, legendPos: "b", legendColor: TK.sup, legendFontFace: FONT, legendFontSize: 7 }));
  const x2 = a.x + w1 + 0.12, b2 = bloco(s, x2, r2, w2, rh2, "Lojas ativas por estado (todas as redes)", true);
  const UFS = Object.keys(D2.lojas_ativas_uf).map((k) => [k, D2.lojas_ativas_uf[k]]).sort((p, q) => q[1] - p[1]).slice(0, 8);
  s.addChart(pres.charts.BAR, [{ name: "Lojas", labels: UFS.map((u) => u[0]), values: UFS.map((u) => u[1]) }],
    chartBase({ x: b2.ax, y: b2.ay, w: b2.aw, h: b2.ah, barDir: "bar", barGapWidthPct: 35, chartColors: [TK.data[0]], catAxisOrientation: "maxMin", catAxisLabelFontSize: 7, catAxisLabelFrequency: 1, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7 }));
  const x3 = x2 + w2 + 0.12, b3 = bloco(s, x3, r2, w3, rh2, "Venda por loja ativa, out/2026 (R$ mil)", true), LP = LJ.slice().sort((p, q) => q.pl - p.pl);
  s.addChart(pres.charts.BAR, [{ name: "R$ mil", labels: LP.map((r) => r.nome), values: LP.map((r) => Math.round(r.pl * 10) / 10) }],
    chartBase({ x: b3.ax, y: b3.ay, w: b3.aw, h: b3.ah, barDir: "bar", barGapWidthPct: 35, chartColors: [TK.data[1]], catAxisOrientation: "maxMin", catAxisLabelFontSize: 6.5, catAxisLabelFrequency: 1, showValue: true, dataLabelColor: TK.text, dataLabelFontSize: 7 }));
  const r3 = r2 + rh2 + 0.08, rh3 = a.y + a.h - r3;
  cardBox(s, a.x, r3, a.w, rh3);
  T(s, "O que falta para ter venda por loja mês a mês", { x: a.x + 0.12, y: r3 + 0.05, w: 5, h: 0.18, fontSize: 9, fontFace: FONTB, color: TK.acc2 });
  T(s, "A venda por loja só existe até " + mesUm + " e vem identificada por número de loja, sem CNPJ. Com os arquivos das redes por loja (a partir de 2027) e o CNPJ da filial, a venda liga ao cadastro da Receita. Até lá, o painel mostra o último mês disponível e a diferença entre lojas ativas e lojas com venda, que a Intercron valida com as redes.",
    { x: a.x + 0.12, y: r3 + 0.24, w: a.w - 0.24, h: rh3 - 0.28, fontSize: 8, valign: "top" });
  return a;
}

// ---------- como os dados chegam: pastas hoje, pastas em 2027 e acesso das redes ----------
function arvore(s, x, y, w, h, titulo, linhas) {
  cardBox(s, x, y, w, h);
  T(s, titulo, { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.22, fontSize: 10, fontFace: FONTB, color: TK.acc2 });
  const n = linhas.length, lh = Math.min(0.46, (h - 0.5) / n);
  linhas.forEach((l, i) => {
    T(s, [{ text: l[0], options: { fontFace: "Consolas", color: l[2] || TK.text, bold: !!l[3] } }, { text: l[1] ? "   " + l[1] : "", options: { fontFace: FONT, color: TK.sup, fontSize: 9.5 } }], { x: x + 0.2, y: y + 0.45 + i * lh, w: w - 0.4, h: lh, fontSize: 11.5, valign: "middle" });
  });
}
function pontos(s, x, y, w, h, titulo, itens, cor) {
  cardBox(s, x, y, w, h);
  T(s, titulo, { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.22, fontSize: 10, fontFace: FONTB, color: cor || TK.acc2 });
  const runs = []; itens.forEach((t, i) => runs.push({ text: t, options: { bullet: true, fontSize: 11.5, color: TK.text, breakLine: i < itens.length - 1, paraSpaceAfter: 10 } }));
  T(s, runs, { x: x + 0.15, y: y + 0.45, w: w - 0.3, h: h - 0.55, valign: "top", fontSize: 11.5 });
}
function slidePastasHoje() {
  const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText("Como estão as pastas hoje (BI Intercron)", { placeholder: "title" });
  arvore(s, 0.5, 1.35, 7.4, 5.35, "OneDrive e SharePoint da Intercron, hoje", [
    ["BI Intercron\\", "", TK.text, true], ["  Acompanhamento Semanal\\", "painel e planilha de sortimento"], ["  Bases Compartilhadas\\", "BASE_CAMPANHAS (94 MB, uma planilha só), Metas_redes, bd_LOJAS, LOGOS"],
    ["    Backup\\", "3 cópias da BASE_CAMPANHAS, cerca de 300 MB", TK.warn], ["    para_data_lake\\", ""], ["  Campanha Vendas\\", "painel e 3 cópias antigas do painel", TK.warn], ["  Desempenho das Redes\\", "painel"],
    ["  Desempenho IQVIA\\", "painel (7 GB)"], ["  Projetos\\", "painéis e planilhas de projetos"], ["  Super Dia D\\", "painel, bases e backup"]]);
  pontos(s, 8.1, 1.35, 4.73, 5.35, "O que pesa hoje", [
    "As redes mandam o arquivo por WhatsApp ou grupo, e a base é montada à mão numa planilha só (BASE_CAMPANHAS).",
    "Não há pasta por rede: não dá para ver quem enviou, quando, nem o que faltou.",
    "Cópias e backups manuais (\"Copia\", \"Copia (2)\", \"Base com números inflados\") dividem a pasta com o que está em uso.",
    "O calendário existe em 3 desenhos e 6 versões, e cada painel guarda as suas dimensões.",
    "O dia e a hora da atualização dependem do aviso de que as bases chegaram."], TK.warn);
}
function slidePastas2027() {
  const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText("Como ficam as pastas a partir de janeiro de 2027", { placeholder: "title" });
  arvore(s, 0.5, 1.35, 7.9, 5.35, "BI Intercron, a partir da virada do ano", [
    ["BI Intercron\\", "", TK.text, true], ["  Entrada das redes\\", "só as redes enviam; cada rede vê só a sua pasta", TK.acc2, true], ["    INDIANA\\", "uma pasta por rede (DROGAL\\, MINAS_BRASIL\\ ...)"],
    ["      2027\\01\\2026-12-27\\", "ano e mês do sábado; nome = domingo que abre a semana"], ["        arquivo bruto da rede", "o original não muda"],
    ["  Aprovados\\", "base padrão gerada pela Nexus (só Intercron e Nexus)", TK.ok, true], ["  Conferência\\", "relatório por rede e semana: aprovado, atenção, reprovado"],
    ["  Bases Compartilhadas\\", "dimensões únicas: redes, lojas, produtos, metas, logos"], ["  Painéis\\", "um arquivo por painel; versões pelo histórico do SharePoint"], ["  Arquivo 2026\\", "histórico congelado, sem uso diário"]]);
  pontos(s, 8.6, 1.35, 4.23, 5.35, "O que muda", [
    "Entra por pasta de rede, não por WhatsApp: cada envio fica registrado.",
    "Semana de domingo a sábado; o painel tem a semana passada inteira toda segunda-feira.",
    "O painel lê só a pasta Aprovados, depois da conferência.",
    "Reenviar o mesmo arquivo substitui o anterior (sem somar duas vezes).",
    "Uma dimensão única de redes e de lojas para todos os painéis.",
    "Sem \"Copia\" nem backup manual: o histórico de versões do SharePoint faz esse papel."]);
}
function slideAcessoRedes() {
  const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText("Acesso das redes: cada uma vê só a pasta dela", { placeholder: "title" });
  pontos(s, 0.5, 1.35, 6.1, 5.35, "Como cada rede acessa", [
    "A rede entra com o e-mail do próprio domínio, como convidada do SharePoint da Intercron, sem criar conta nova na Intercron.",
    "Permissão por pasta: a pasta da rede tem um grupo (por exemplo, \"Rede INDIANA\") com permissão de edição só nela. Uma rede não vê a pasta de outra.",
    "Aprovados, Conferência e as demais pastas ficam só com a Intercron e a Nexus.",
    "Se a rede não tiver conta Microsoft, um link de solicitação de arquivos da pasta dela permite só enviar, sem ver nada.",
    "Piloto com duas redes em dezembro antes de abrir para as 10."]);
  pontos(s, 6.75, 1.35, 6.08, 2.55, "O que precisamos do TI da Intercron", [
    "Confirmar se o compartilhamento externo do SharePoint está liberado e limitá-lo aos domínios das redes.",
    "Criar os grupos por rede e dar permissão de edição só na pasta de cada uma.",
    "Lista de contatos por rede (e-mail e domínio) e quem valida os envios."], TK.warn);
  pontos(s, 6.75, 4.05, 6.08, 2.65, "O que a Nexus faz", [
    "Monta a estrutura de pastas e o modelo de nome (rede, ano, mês e domingo da semana).",
    "Confere cada arquivo que chega (soma, EAN, semana esperada) e gera o relatório por rede e semana.",
    "Move o aprovado para Aprovados; o painel lê só essa pasta."]);
  T(s, "Depende do que o TI da Intercron liberar. A apresentação às redes é em dezembro, para começar o ano no novo modelo.", { x: 0.5, y: 6.78, w: 12.3, h: 0.22, fontSize: 9, color: TK.sup });
}

// ================= SLIDES =================
{ const s = pres.addSlide({ masterName: "CAPA" });
  s.addImage({ path: SIMBOLO_COMPLETO, x: 8.3, y: 2.6, w: 6.2, h: 6.2, transparency: 88 });
  s.addImage({ path: LOGO_H, x: 0.8, y: 0.7, w: 2.6, h: 2.6 * 99 / 372 });
  T(s, "WIREFRAME DO PAINEL | PARA AVALIAÇÃO", { x: 0.8, y: 2.3, w: 8, h: 0.3, fontSize: 11, fontFace: "Consolas", color: TK.acc, charSpacing: 3 });
  s.addText("Painel de vendas das redes", { placeholder: "title" });
  for (let i = 0; i < 12; i++) {
    const t = i / 11, a = [0x8B, 0x6D, 0xFF], b = [0x22, 0xD8, 0xE8];
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t).toString(16).padStart(2, "0")).join("").toUpperCase();
    R(s, { x: 0.8 + i * 0.1, y: 4.3, w: 0.1, h: 0.05, fill: { color: c }, line: { color: c, width: 0 } });
  }
  s.addText([{ text: "Desempenho das Redes e Campanha de Vendas em um só painel", options: { breakLine: true } },
    { text: "Intercron  |  01/12/2026  |  números reais de outubro/2026", options: { fontSize: 13, fontFace: "Consolas", color: TK.sup } }], { placeholder: "body" });
}
slideTab("O padrão do painel: o que vale para todas as páginas", ["Elemento", "Como fica", "Por que"], [
  ["Estrutura", "Menu lateral retrátil (estendido ou só ícones) com o logo da Intercron; filtros em um painel que abre e fecha", "Libera a tela e mantém a mesma navegação em todas as páginas"],
  ["Leitura em F", "Frase que conclui no topo; depois cartões, gráficos e, por último, o detalhe, da esquerda para a direita e de cima para baixo", "O mais importante vem primeiro; o olhar desce pelo lado esquerdo"],
  ["Fio da história", "Cada página termina com \"Continue\" para a próxima; a última volta ao início", "Mesmo padrão do painel IQVIA"],
  ["Semana", "Domingo a sábado no painel novo. Até o fim de 2026 os arquivos seguem como hoje (1 a 7, 8 a 15, 16 a 21 e 22 em diante)", "Padrão brasileiro; o método antigo termina com o ano"],
  ["Mês em andamento", "Marcado como \"em andamento\", com os dados até a data; fora do atingimento e das variações", "Evita ler um mês parcial como fechado"],
  ["Status", "Círculo, triângulo e quadrado, sempre com a palavra: na meta (100% ou mais), atenção (95% a 100%), crítico (abaixo de 95%)", "Não depende só de cor; uma faixa única para todo o painel"],
  ["Redes", "10 redes na conta; Drogafuji, Rosário e Nossa Drogaria ficam fora, por uma regra só na base", "Cartão, gráfico e tabela somam o mesmo conjunto de redes"],
  ["Dados", "Reais: venda atual (BASE_CAMPANHAS) e meta mensal por rede; out/2026 fechado e nov/2026 até " + FIM_SEM, "Out/2026 confere com o painel de hoje: 95,02%, Drogal 102,70%, Indiana 92,31%"],
], [1.9, 6.3, 4.13], [0.4, 0.55, 0.62, 0.45, 0.62, 0.45, 0.62, 0.55, 0.62], 10, "A tabela por rede aparece uma vez só no painel (página 2): as demais páginas usam gráficos e cartões, sem repetir a mesma tabela.");
slideTab("Página 1: Visão geral. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Como o painel fechou o mês contra a meta, quem entregou, onde está a diferença e o que vem pela frente."],
  ["Por que está assim", "A conclusão vem na frase do topo. Em seguida, quatro cartões (atingimento, venda real, diferença para a meta e redes na meta), o atingimento mês a mês, o ranking e a cascata da diferença. A linha de baixo avisa que novembro está em andamento e leva à tendência."],
  ["De onde vêm os números", "Venda atual (ft_VENDA_REDES da BASE_CAMPANHAS) e meta mensal por rede (soma da meta semanal). Out/2026 fechado: meta R$ " + mi(meta) + " Mi, venda R$ " + mi(real) + " Mi, " + fmt(pct, 2) + "%, igual ao painel atual."],
  ["O que muda em relação ao painel de hoje", "Cartão, ranking e cascata usam as mesmas redes. O mês aberto aparece marcado e não entra no atingimento. Um só \"ano anterior\" (mesmo mês). A tabela por rede sai desta página e fica na página 2."],
  ["Como se aprofunda", "Passe o mouse em uma rede do ranking e a dica de ferramenta mostra o atingimento dela mês a mês. Clique na rede e a página mostra só ela. \"Ver tendência\" leva à página 4."],
  ["O que fica para validar", "As quatro medidas dos cartões; se o ranking mostra todas as redes ou as 5 piores; se o aviso de novembro fica nesta página."],
], [2.4, 9.93], [0.4, 0.5, 1.05, 0.9, 0.9, 0.8, 0.7], 10);
function novaPag(titulo, fn, o) { const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText(titulo, { placeholder: "title" }); return fn(s, 0.5, 1.3, 12.33, 5.6, o || {}); }
novaPag("Página 1: Visão geral (outubro/2026, mês fechado, menu estendido)", pagina1, {});
{ const s = pres.addSlide({ masterName: "CONTEUDO" }); s.addText("Página 1: menu recolhido e painel de filtros aberto", { placeholder: "title" });
  const a = pagina1(s, 0.5, 1.3, 12.33, 5.6, { recolhido: true, abertos: true }); drawerFiltros(s, a); }
novaPag("Página 1, dica de ferramenta: passe o mouse na Indiana", pagina1, { tip: true });

// ---------- pagina 2 ----------
slideTab("Página 2: Desempenho das redes. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Quanto cada rede vendeu contra a meta e contra o ano anterior, no acumulado do ano, e quanto pesa no total."],
  ["Por que está assim", "Quatro cartões (venda, atingimento, quantas redes crescem e maior peso), a única tabela por rede do painel, o peso das redes e a venda mês a mês contra 2025. A tabela traz meta, real, diferença, status, variação e venda por loja ativa."],
  ["De onde vêm os números", "Venda atual (ft_VENDA_REDES) e meta mensal por rede; jan a out/2026 contra jan a out/2025. Lojas ativas: base da Receita Federal."],
  ["O que muda em relação ao painel de hoje", "Um só \"ano anterior\" (hoje há dois). A projeção deixa de ficar presa em julho (vai para a página 4). A tabela por rede aparece só aqui. A venda por loja usa as lojas ativas da Receita, com data e fonte, em vez do número digitado dentro do painel."],
  ["Como se aprofunda", "Clique em uma rede e a página mostra só ela (mês a mês, contra 2025). Passe o mouse na linha da tabela para ver a venda mensal da rede."],
  ["O que fica para validar", "Se o ano anterior é 2025; se a página oculta Duplicata de VENDAS pode ser descartada; se a venda por loja usa lojas ativas da Receita ou o número informado pelas redes."],
], [2.4, 9.93], [0.4, 0.5, 1.0, 0.5, 0.95, 0.6, 0.7], 10);
novaPag("Página 2: Desempenho das redes (acumulado jan a out/2026)", pagina2, {});

// ---------- pagina 3 ----------
slideTab("Página 3: Campanha de vendas. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Como a venda evolui semana a semana contra a meta e se os dados de todas as redes já chegaram."],
  ["Por que está assim", "Cartões do mês em andamento, melhor e pior semana e a cobertura dos dados por rede. O gráfico mostra o atingimento de cada semana (verde, amarelo ou vermelho, com a palavra na faixa) e os pequenos múltiplos mostram as maiores redes na mesma escala."],
  ["De onde vêm os números", "Venda atual e meta semanal (ft_META_SEMANAL), por faixa do mês: out/2026 com 4 semanas e nov/2026 com 3 recebidas."],
  ["O que muda em relação ao painel de hoje", "Seletor de campanha no topo e seletor Mês, Semana e Dia (o Dia entra quando as redes mandarem os dados dia a dia). O gráfico segue uma linha do tempo, e não soma pelo nome do mês. Rosário e Drogafuji saem pela regra única de redes."],
  ["A semana", "Hoje as semanas são faixas do mês (7, 8, 6 e 9 a 10 dias) e a meta semanal oscila; por isso o atingimento semanal vai de 75% a 120%. A partir de 2027, domingo a sábado, sempre 7 dias."],
  ["O que fica para validar", "Como a meta semanal será distribuída nas semanas de domingo a sábado; qual o mês de uma semana que cruza dois meses (proposta: o do sábado)."],
], [2.4, 9.93], [0.4, 0.5, 1.0, 0.5, 0.95, 0.75, 0.6], 10);
novaPag("Página 3: Campanha de vendas (semana a semana)", pagina3, {});

// ---------- pagina 4 ----------
slideTab("Página 4: Tendência e projeção. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Vamos fechar o mês na meta? E o ano? O que falta chegar?"],
  ["Por que está assim", "Quatro cartões (fechamento de novembro, semanas recebidas, tendência contra nov/2025 e fechamento do ano), o acumulado do mês contra a meta e a projeção do ano mês a mês."],
  ["De onde vêm os números", "Venda até " + FIM_SEM + " (3 de 4 semanas) e meta semanal; metas mensais de 2026 (jan a dez)."],
  ["O que muda em relação ao painel de hoje", "A projeção parte do último mês fechado, e não de julho. A tendência vale só para o mês aberto, nunca acima de 100% da meta geral (a confirmar). O mês parcial deixa de aparecer como fechado."],
  ["Como se aprofunda", "A semana que falta e a rede que mais pesa nela aparecem na dica de ferramenta da linha de tendência."],
  ["O que fica para validar", "Se a tendência segue o ritmo prudente de hoje; se a projeção do ano usa a meta de dezembro até haver dado."],
], [2.4, 9.93], [0.4, 0.5, 1.0, 0.6, 0.9, 0.6, 0.6], 10);
novaPag("Página 4: Tendência e projeção (novembro em andamento)", pagina4, {});
slideTab("Página 4 (continuação): Tendência por rede. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Quais redes fecham o mês na meta no ritmo atual, quais estão em risco e quanto falta para a meta."],
  ["Por que está assim", "É a tabela Tendência x Meta que hoje só existe na página dos sócios, agora no mesmo painel e com os mesmos status das demais páginas: quatro cartões, a única tabela da tendência por rede e um gráfico para ver o risco de relance."],
  ["De onde vêm os números", "Venda até " + FIM_SEM + " e meta semanal de cada rede em novembro (3 de 4 semanas); nov/2025 para a comparação."],
  ["O que muda em relação ao painel de hoje", "A tendência vale só para o mês aberto, no ritmo de cada rede e contra a meta individual dela: uma rede pode passar de 100% e compensar outra, e a meta geral só é batida se a soma fechar em 100% ou mais. O mês parcial deixa de aparecer como fechado e a coluna de ano anterior usa só nov/2025."],
  ["Como se aprofunda", "Clique em uma rede e a página mostra só ela. Passe o mouse na barra para ver a venda semana a semana."],
  ["O que fica para validar", "Se esta visão é para os sócios ou para todos; quais colunas os sócios precisam ver."],
], [2.4, 9.93], [0.4, 0.5, 1.05, 0.65, 0.85, 0.55, 0.6], 10);
if (!process.env.SEM_P4B) novaPag("Página 4 (continuação): Tendência por rede (novembro em andamento)", pagina4b, {});

// ---------- pagina 5 ----------
slideTab("Página 5: Lojas. O que ela explica e por que é assim", ["Tópico", "Detalhe"], [
  ["O que a página responde", "Quantas lojas ativas cada rede tem, quantas vendem e quanto vende cada loja."],
  ["Por que está assim", "Quatro cartões (lojas ativas, lojas com venda, venda por loja ativa e concentração), as lojas ativas contra as com venda por rede, as lojas por estado e a venda por loja ativa em outubro."],
  ["De onde vêm os números", "Lojas ativas: base da Receita Federal por CNPJ, conferida com as listas da Intercron. Venda por loja: última venda por loja disponível, jun/2026 (número de loja, sem CNPJ)."],
  ["O que muda em relação ao painel de hoje", "A quantidade de lojas deixa de ser um número digitado dentro do painel e passa a vir de uma base com data e fonte, a mesma para todos os painéis."],
  ["O que depende das redes", "A venda por loja mês a mês e as lojas com venda por CNPJ dependem dos arquivos das redes e do CNPJ da filial, a partir de 2027."],
  ["O que fica para validar", "A diferença entre lojas ativas e lojas com venda (a Intercron valida com as redes); quais colunas de loja os sócios precisam ver."],
], [2.4, 9.93], [0.4, 0.5, 0.95, 0.65, 0.65, 0.75, 0.7], 10);
novaPag("Página 5: Lojas", pagina5, {});

// ---------- como os dados chegam ----------
slidePastasHoje();
slidePastas2027();
slideAcessoRedes();

// ---------- decisoes e proximos passos ----------
slideTab("O que precisa ser decidido", ["Decisão", "Por que importa", "Proposta"], [
  ["Redes na conta", "Cartão e tabela da Campanha usavam metas de redes diferentes", "10 redes na conta; Drogafuji, Rosário e Nossa Drogaria fora, por uma regra só na base"],
  ["Semana", "As faixas do mês têm de 6 a 10 dias e a meta semanal oscila", "Domingo a sábado em 2027; faixas atuais até o fim de 2026"],
  ["Tendência e projeção", "A projeção ficava presa em julho", "Tendência só do mês aberto, nunca acima de 100% da meta geral; ano = real fechado + tendência + meta restante"],
  ["Mês em andamento", "Mês parcial aparecia como fechado", "Marcar \"em andamento\" e deixar fora do atingimento e das variações"],
  ["Quantidade de lojas", milh(D2.ft_lojas.lojas_com_venda) + " lojas com venda em jun/2026 contra 1.447 ativas pela Receita", "Média por loja usa as lojas ativas da Receita; a diferença é validada com as redes"],
  ["Meta de share e mercado (página 6)", "Origem digitada; ft_MetaShare em avaliação pela Intercron", "Fica fora desta versão e entra com a resposta da Intercron"],
  ["Pastas e acesso das redes", "Hoje não há pasta por rede nem registro de quem enviou", "Estrutura do slide anterior; o TI da Intercron confirma o compartilhamento externo por domínio"],
], [2.6, 4.4, 5.33], [0.4, 0.62, 0.62, 0.7, 0.62, 0.7, 0.62, 0.7], 10, "A coluna Proposta é uma sugestão, ainda sem decisão.");
slideTab("Os próximos painéis e a ordem proposta", ["Painel", "O que traz", "Base que usa", "Ordem"], [
  ["Painel de vendas das redes (este documento)", "Desempenho das Redes e Campanha de Vendas em um só painel, em cinco páginas", "Venda e meta das redes, lojas ativas pela Receita", "Agora: em avaliação"],
  ["Semanal e fornecedores", "Venda por semana, por categoria e por fornecedor, contra o ano anterior", "A mesma venda das redes e a lista de produtos por EAN", "Em seguida"],
  ["Sortimento e sell in", "Portfólio, produtos prioritários e sell in contra sell out", "Planilha de sortimento, do time comercial", "A combinar"],
  ["Super Dia D (mensal)", "Venda de marca própria no dia, ranking parcial, prêmio e share", "Planilhas do evento, preenchidas pela Intercron", "A combinar"],
  ["Projetos", "Visão de projetos, aderência por rede, projetos contra venda e lead time e contatos", "Planilhas de projetos e venda de marca própria por EAN", "A combinar"],
], [3.0, 4.3, 3.2, 1.83], [0.4, 0.62, 0.62, 0.62, 0.62, 0.62], 10, "Todos usam as mesmas dimensões (rede, loja, produto e calendário) e o mesmo padrão de navegação. O painel IQVIA segue em arquivo próprio, com as mesmas dimensões. Cada painel novo tem seu esqueleto antes de ser construído e, no fim, um guia único explica como ler cada um.");
slideTab("Próximos passos", ["Quando", "Quem", "O quê"], [
  ["Agora", "Intercron", "Ver o wireframe e dizer, página a página, se faz sentido ou o que ajustar"],
  ["Em seguida", "Nexus", "Ajustar o desenho com o retorno e enviar a versão final"],
  ["A combinar", "Intercron", "Decidir os pontos do slide \"O que precisa ser decidido\" e responder sobre a ft_MetaShare"],
  ["A combinar", "Intercron", "Dizer a ordem dos próximos painéis (slide anterior)"],
  ["A combinar", "TI da Intercron", "Confirmar o compartilhamento externo e criar as pastas e os grupos por rede"],
  ["Dezembro", "Intercron", "Apresentar às redes o novo jeito de enviar (pasta por rede, semana de domingo a sábado)"],
  ["Janeiro de 2027", "Nexus e Intercron", "Painel unificado no novo modelo, com a venda nova das redes"],
], [2.2, 2.6, 7.53], [0.4, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55], 11, "Os números são reais: out/2026 fechado e nov/2026 até " + FIM_SEM + ". O desenho é um wireframe: ajusta com o que decidirmos.");

if (COM_ESTUDO) {
  slideTab("Interno: cada elemento do painel e o visual nativo do Power BI que o faz", ["No desenho", "Visual nativo do Power BI", "Observação de construção"], [
    ["Cartões (páginas 1 a 5)", "Cartão (card) com valor e subtítulo; ícone e palavra por formatação condicional", "Medidas DAX; as faixas (95% e 100%) vêm de uma tabela única"],
    ["Atingimento mês a mês; semana a semana", "Gráfico de linhas (linha constante em 100%) e de colunas com cor por regra", "Cor por formatação condicional, nunca só cor: a palavra vai no rótulo"],
    ["Ranking das redes", "Tabela com barras de dados e ícones de status", "Barras com a linha de 100% como linha de referência"],
    ["Onde está a diferença", "Gráfico de cascata", "Meta, as redes que mais pesam, demais redes e real"],
    ["Tabela por rede (página 2)", "Tabela com formatação condicional (ícones, cores) e linha de total", "A única tabela por rede do painel"],
    ["Peso das redes; mês a mês; lojas", "Rosca (até 5 fatias), colunas agrupadas e barras", "Rosca com 4 fatias"],
    ["Redes semana a semana", "Gráfico de linhas com pequenos múltiplos", "Mesma escala nos quatro quadros"],
    ["Dica de ferramenta", "Página de dica de ferramenta (tooltip) com gráfico de linhas", "Uma página serve a todas as redes"],
    ["Menu lateral retrátil e filtros retráteis", "Navegador de páginas, botões com marcadores (favoritos) e segmentações (slicers) em painel", "Menu estendido e só ícones por marcador"],
    ["Mês, Semana e Dia; Mês fechado e Acumulado", "Segmentação em botões ligada a parâmetro de campo", "Dia entra com os dados dia a dia"],
    ["Continue (fio da história)", "Botão de navegação de página", "Um por página; o último volta ao início"],
    ["Tendência do mês aberto", "Gráfico de linhas com três séries (real, tendência e meta acumulada)", "Medida de tendência prudente, a confirmar"],
  ], [3.0, 5.0, 4.33], [0.4, 0.46, 0.46, 0.46, 0.4, 0.46, 0.4, 0.4, 0.46, 0.46, 0.4, 0.4, 0.46], 9);
}

(async () => {
  await pres.writeFile({ fileName: SAIDA });
  if (applyTheme) await applyTheme(SAIDA, THEME);
  console.log("ok", SAIDA);
})();
