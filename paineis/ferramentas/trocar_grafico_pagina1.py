"""
Troca, na pagina '1. Visao geral (wireframe)', o grafico de indice base 100 por 'Crescimento contra o mesmo periodo do ano anterior':
uma coluna por grupo (Mercado, Rede Assifarma, Marca propria) com o % escrito, mercado em cinza-azulado, rede e marca propria em verde
(cresceram pelo menos como o mercado) ou vermelho (menos). Mantem posicao e tamanho do visual. Acrescenta as medidas ao modelo se faltarem.
Desktop FECHADO ao rodar.  Uso: py trocar_grafico_pagina1.py [pasta_do_projeto]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_crescimento as mc
import pbir_visuais as pv

RAIZ = sys.argv[1] if len(sys.argv) > 1 else r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
SM = os.path.join(RAIZ, "Painel-IQVIA.SemanticModel", "definition")
RP = os.path.join(RAIZ, "Painel-IQVIA.Report")
pv.iniciar(RP)
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

# medidas novas (so as que faltam)
caminho = os.path.join(SM, "tables", "Medidas.tmdl")
t = open(caminho, encoding="utf-8").read()
marca = "\n\tpartition Medidas"
bloco, novas = "", 0
for nome, expr, fmt, pasta in mc.C:
    if f"measure '{nome}' =" in t:
        continue
    bloco += f"\n\tmeasure '{nome}' = {expr}\n" + (f"\t\tformatString: {fmt}\n" if fmt else "") + f"\t\tdisplayFolder: {pasta}\n"
    novas += 1
if novas:
    t = t.replace(marca, bloco + marca, 1)
    open(caminho, "w", encoding="utf-8", newline="\n").write(t)
print("Medidas acrescentadas:", novas)

# visual: o que usa Tab_Comparativo na pagina 1
pages = os.path.join(RP, "definition", "pages")
pid1 = [n for n in os.listdir(pages) if os.path.isfile(os.path.join(pages, n, "page.json"))
        and json.load(open(os.path.join(pages, n, "page.json"), encoding="utf-8"))["displayName"] == "1. Visão geral (wireframe)"][0]
vis = os.path.join(pages, pid1, "visuals")
alvo = [n for n in os.listdir(vis) if "Tab_Comparativo" in open(os.path.join(vis, n, "visual.json"), encoding="utf-8").read()]
assert len(alvo) == 1, f"esperava 1 visual com Tab_Comparativo, achei {len(alvo)}"
arq = os.path.join(vis, alvo[0], "visual.json")
j = json.load(open(arq, encoding="utf-8"))
curinga = {"data": [{"dataViewWildcard": {"matchingOption": 1}}]}
j["visual"]["visualType"] = "clusteredColumnChart"
j["visual"]["query"] = {"queryState": {
    "Category": {"projections": [pv.p_coluna("Tab_Comparativo", "Item", True, "Grupo")]},
    "Y": {"projections": [pv.p_medida("Crescimento vs ano anterior")]},
    "Tooltips": {"projections": [pv.proj(pv.campo_medida("Dica valor período"), "Medidas", "Dica valor período", False, "Neste período"),
                                 pv.proj(pv.campo_medida("Dica valor ano anterior"), "Medidas", "Dica valor ano anterior", False, "No mesmo período do ano anterior")]}}}
j["visual"]["objects"] = {
    "dataPoint": [{"properties": {"fill": {"solid": {"color": {"expr": pv.campo_medida("Crescimento cor")}}}}, "selector": curinga}],
    "labels": [{"properties": {"show": pv.lit("true"), "fontSize": pv.lit("20D")}}],
    "legend": [{"properties": {"show": pv.lit("false")}}],
    "categoryAxis": [{"properties": {"fontSize": pv.lit("14D"), "showAxisTitle": pv.lit("false")}}],
    "valueAxis": [{"properties": {"show": pv.lit("false"), "showAxisTitle": pv.lit("false")}}]}
j["visual"]["visualContainerObjects"]["title"] = [{"properties": {
    "show": pv.lit("true"),
    "text": pv.lit("'Quem cresceu mais que o mercado? Crescimento contra o mesmo período do ano anterior (verde: igual ou acima do mercado; vermelho: abaixo)'")}}]
pv.gravar_json(arq, j)
print("Grafico trocado:", alvo[0], "| posicao mantida:", j["position"])

# linha "como ler" visivel sob o titulo (so cria se ainda nao existir)
FRASE = "Passe o mouse sobre as colunas do gráfico de crescimento para ver os valores em R$ de cada grupo."
ja = [n for n in os.listdir(vis) if FRASE in open(os.path.join(vis, n, "visual.json"), encoding="utf-8").read()]
if not ja:
    pv.texto(pid1, 40, 56, 760, 28, FRASE, 12, 60000)
    print("Linha 'como ler' criada na pagina 1")
