"""
Gera o projeto PBIP do painel IQVIA (modelo semantico em TMDL + relatorio em PBIR) a partir da definicao baixada do
modelo publicado 'teste iqvia' e das medidas de medidas_painel.py. Nao toca no modelo publicado.
Saida: C:\\intercron-cloud-pipeline\\paineis\\painel-iqvia
"""
import json
import os
import re
import secrets
import shutil
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp

AQUI = os.path.dirname(os.path.abspath(__file__))
DEF = os.path.join(AQUI, "def")
RAIZ = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
NOME = "Painel-IQVIA"
SM = os.path.join(RAIZ, f"{NOME}.SemanticModel")
RP = os.path.join(RAIZ, f"{NOME}.Report")
SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition"


def gravar(caminho, texto):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)


def gravar_json(caminho, obj):
    gravar(caminho, json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def plataforma(tipo, nome):
    return {"$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
            "metadata": {"type": tipo, "displayName": nome},
            "config": {"version": "2.0", "logicalId": str(uuid.uuid4())}}


# ---------------------------------------------------------------- modelo semantico
if os.path.isdir(RAIZ):
    shutil.rmtree(RAIZ)
shutil.copytree(os.path.join(DEF, "modelo"), SM)
os.remove(os.path.join(SM, ".platform"))
gravar_json(os.path.join(SM, ".platform"), plataforma("SemanticModel", "Painel IQVIA"))

# tabela de medidas
orig = open(os.path.join(SM, "definition", "tables", "Medidas.tmdl"), encoding="utf-8").read()
partes = orig[orig.index("\tpartition Medidas"):]
linhas = ["table Medidas", ""]
for nome, expr, fmt, pasta in mp.M:
    linhas += [f"\tmeasure '{nome}' = {expr}", f"\t\tformatString: {fmt}", f"\t\tdisplayFolder: {pasta}", ""]
gravar(os.path.join(SM, "definition", "tables", "Medidas.tmdl"), "\n".join(linhas) + "\n" + partes)

# seletor R$ / unidades
gravar(os.path.join(SM, "definition", "tables", "Tab_Medidas.tmdl"),
       "table Tab_Medidas\n\n"
       "\tcolumn ID\n\t\tdataType: int64\n\t\tformatString: 0\n\t\tsummarizeBy: none\n\t\tsourceColumn: [ID]\n\n"
       "\tcolumn Tipo\n\t\tdataType: string\n\t\tsummarizeBy: none\n\t\tsortByColumn: ID\n\t\tsourceColumn: [Tipo]\n\n"
       f"\tpartition Tab_Medidas = calculated\n\t\tmode: import\n\t\tsource = {mp.TAB_MEDIDAS}\n")

# model.tmdl: registra a tabela nova
mt = os.path.join(SM, "definition", "model.tmdl")
t = open(mt, encoding="utf-8").read()
t = t.replace('"Medidas","vw_gold_vendas_loja_mensal"', '"Medidas","Tab_Medidas","vw_gold_vendas_loja_mensal"')
t = t.replace("ref table Medidas\n", "ref table Medidas\nref table Tab_Medidas\n")
gravar(mt, t)

# meses em ordem cronologica no filtro (DS_MES_ANO ordenado por DT_PERIODO)
pt = os.path.join(SM, "definition", "tables", "vw_gold_dim_periodo.tmdl")
t = open(pt, encoding="utf-8").read()
m = re.search(r"(\tcolumn DS_MES_ANO\n)", t)
assert m, "coluna DS_MES_ANO nao encontrada"
t = t.replace(m.group(1), m.group(1) + "\t\tsortByColumn: DT_PERIODO\n", 1)
gravar(pt, t)

# ---------------------------------------------------------------- relatorio (PBIR)
shutil.copytree(os.path.join(DEF, "relatorio", "StaticResources"), os.path.join(RP, "StaticResources"))
os.makedirs(os.path.join(RP, "definition"), exist_ok=True)
shutil.copy(os.path.join(DEF, "relatorio", "definition", "version.json"), os.path.join(RP, "definition", "version.json"))
shutil.copy(os.path.join(DEF, "relatorio", "definition", "report.json"), os.path.join(RP, "definition", "report.json"))
gravar_json(os.path.join(RP, ".platform"), plataforma("Report", "Painel IQVIA"))
gravar_json(os.path.join(RP, "definition.pbir"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
    "version": "4.0", "datasetReference": {"byPath": {"path": f"../{NOME}.SemanticModel"}}})
gravar_json(os.path.join(RAIZ, f"{NOME}.pbip"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
    "version": "1.0", "artifacts": [{"report": {"path": f"{NOME}.Report"}}], "settings": {"enableAutoRecovery": True}})


def lit(v):
    return {"expr": {"Literal": {"Value": v}}}


def campo_medida(nome):
    return {"Measure": {"Expression": {"SourceRef": {"Entity": "Medidas"}}, "Property": nome}}


def campo_coluna(tabela, col):
    return {"Column": {"Expression": {"SourceRef": {"Entity": tabela}}, "Property": col}}


def proj(campo, tabela, nome, ativo=False):
    p = {"field": campo, "queryRef": f"{tabela}.{nome}", "nativeQueryRef": nome}
    if ativo:
        p["active"] = True
    return p


def container(pagina, x, y, w, h, visual, z, titulo=None, sync=None):
    nome = secrets.token_hex(10)
    v = {"$schema": f"{SCHEMA}/visualContainer/2.13.0/schema.json", "name": nome,
         "position": {"x": x, "y": y, "z": z, "height": h, "width": w, "tabOrder": z}, "visual": visual}
    if titulo:
        v["visual"]["visualContainerObjects"] = {"title": [{"properties": {"show": lit("true"), "text": lit(f"'{titulo}'")}}]}
    if sync:
        v["visual"]["syncGroup"] = {"groupName": sync, "fieldChanges": True, "filterChanges": True}
    v["visual"]["drillFilterOtherVisuals"] = True
    gravar_json(os.path.join(RP, "definition", "pages", pagina, "visuals", nome, "visual.json"), v)


def cartao(pagina, x, y, w, h, medida, titulo, z, grande=False):
    obj = {"labels": [{"properties": {"fontSize": lit("'32D'" if grande else "'20D'"), "labelDisplayUnits": lit("0D"),
                                      "labelPrecision": lit("2D")}}],
           "categoryLabels": [{"properties": {"show": lit("false")}}]}
    container(pagina, x, y, w, h, {"visualType": "card", "query": {"queryState": {"Values": {"projections": [
        proj(campo_medida(medida), "Medidas", medida)]}}}, "objects": obj}, z, titulo)


def segmentador(pagina, x, y, w, h, tabela, coluna, titulo, z, unico=False, padrao=None, sync=None):
    col = campo_coluna(tabela, coluna)
    objs = {"data": [{"properties": {"mode": lit("'Dropdown'")}}], "header": [{"properties": {"show": lit("false")}}]}
    if unico:
        objs["selection"] = [{"properties": {"singleSelect": lit("true")}}]
    if padrao:
        objs["general"] = [{"properties": {"filter": {"filter": {"Version": 2, "From": [{"Name": "v", "Entity": tabela, "Type": 0}],
            "Where": [{"Condition": {"In": {"Expressions": [{"Column": {"Expression": {"SourceRef": {"Source": "v"}},
                                                                        "Property": coluna}}],
                                            "Values": [[{"Literal": {"Value": f"'{padrao}'"}}]]}}}]}}}}]
    container(pagina, x, y, w, h, {"visualType": "slicer", "query": {"queryState": {"Values": {"projections": [
        proj(col, tabela, coluna, True)]}}}, "objects": objs}, z, titulo, sync)


def texto(pagina, x, y, w, h, conteudo, tamanho, z, negrito=False):
    estilo = {"fontSize": f"{tamanho}pt"}
    if negrito:
        estilo["fontWeight"] = "bold"
    container(pagina, x, y, w, h, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
        {"textRuns": [{"value": conteudo, "textStyle": estilo}]}]}}]}}, z)


def linha(pagina, x, y, w, h, medida, titulo, z):
    container(pagina, x, y, w, h, {"visualType": "lineChart", "query": {"queryState": {
        "Category": {"projections": [proj(campo_coluna("vw_gold_dim_periodo", "DT_PERIODO"), "vw_gold_dim_periodo", "DT_PERIODO", True)]},
        "Y": {"projections": [proj(campo_medida(medida), "Medidas", medida)]}}}}, z, titulo)


P1, P2 = secrets.token_hex(10), secrets.token_hex(10)
for pid, nome in ((P1, "Visão geral"), (P2, "Evolução mensal")):
    gravar_json(os.path.join(RP, "definition", "pages", pid, "page.json"), {
        "$schema": f"{SCHEMA}/page/2.1.0/schema.json", "name": pid, "displayName": nome,
        "displayOption": "FitToPage", "height": 1080, "width": 1920})
gravar_json(os.path.join(RP, "definition", "pages", "pages.json"), {
    "$schema": f"{SCHEMA}/pagesMetadata/1.1.0/schema.json", "pageOrder": [P1, P2], "activePageName": P1})

# ---- pagina 1: Visao geral
z = 0
texto(P1, 40, 15, 920, 80, "Painel IQVIA | Desempenho de mercado", 28, z := z + 1000, True)
segmentador(P1, 980, 20, 280, 80, "vw_gold_dim_periodo", "DS_MES_ANO", "Período", z := z + 1000, unico=True, padrao="Set/26")
segmentador(P1, 1280, 20, 280, 80, "Tab_Medidas", "Tipo", "Valor", z := z + 1000, unico=True, sync="Valor")
segmentador(P1, 1580, 20, 300, 80, "vw_gold_vendas_mensal", "DS_REDE", "Rede", z := z + 1000)
colunas = [40, 665, 1290]
tot = [("Mercado", "Mercado"), ("Rede Assifarma", "Rede Assifarma"), ("Marca Própria", "Marca Própria")]
for x, (m, t) in zip(colunas, tot):
    cartao(P1, x, 115, 590, 165, m, t, z := z + 1000, True)
    cartao(P1, x, 295, 287, 115, f"{m} % Var Mês Ant", "Variação contra o mês anterior", z := z + 1000)
    cartao(P1, x + 303, 295, 287, 115, f"{m} % Var Ano Ant", "Variação contra o ano anterior", z := z + 1000)
    cartao(P1, x, 425, 287, 100, f"{m} Mês Ant", "Mês anterior", z := z + 1000)
    cartao(P1, x + 303, 425, 287, 100, f"{m} Ano Ant", "Mesmo mês do ano anterior", z := z + 1000)
texto(P1, 40, 545, 900, 45, "Participação", 20, z := z + 1000, True)
sh = [("% Share Assifarma", "Participação da Rede Assifarma no mercado"),
      ("% Share MP", "Participação da Marca Própria na Rede Assifarma"),
      ("% Share MP S/RX", "Participação da Marca Própria na Rede, sem receita (S/RX)")]
for x, (m, t) in zip(colunas, sh):
    cartao(P1, x, 595, 590, 150, m, t, z := z + 1000, True)
    cartao(P1, x, 760, 287, 110, f"{m} Dif p.p. Mês Ant", "Diferença em p.p. contra o mês anterior", z := z + 1000)
    cartao(P1, x + 303, 760, 287, 110, f"{m} Dif p.p. Ano Ant", "Diferença em p.p. contra o ano anterior", z := z + 1000)
cartao(P1, 40, 890, 287, 110, "Lojas", "Lojas da rede com venda", z := z + 1000)
texto(P1, 40, 1015, 1840, 45,
      "Fonte: IQVIA (gold do data lake). Valores em R$ (RS_PC) ou unidades (QT_UNIDADE), conforme o seletor Valor. "
      "Mercado ignora o filtro de rede, como no painel antigo.", 11, z := z + 1000)

# ---- pagina 2: Evolucao mensal
z = 0
texto(P2, 40, 15, 1200, 80, "Evolução mensal", 28, z := z + 1000, True)
segmentador(P2, 1580, 20, 300, 80, "Tab_Medidas", "Tipo", "Valor", z := z + 1000, unico=True, sync="Valor")
for i, (m, t) in enumerate(tot):
    linha(P2, 40, 115 + i * 310, 1840, 295, m, f"{t} por mês", z := z + 1000)

# ---------------------------------------------------------------- arquivos de apoio
gravar(os.path.join(RAIZ, ".gitignore"), "**/.pbi/localSettings.json\n**/.pbi/cache.abf\n")
print("Projeto gerado em", RAIZ)
print("Medidas:", len(mp.M), "| paginas: 2")
