"""
Refaz a pagina '3. Produtos e oportunidades' no layout do wireframe v0 (slide 4): tres cartoes no topo, Pareto 80/20 de produtos
a esquerda (colunas destacadas ate 80% do faturamento, linha de acumulado) e matriz produto x rede a direita (escuro = a rede vende
o produto, claro = oportunidade). Acrescenta as medidas de cor e de resumo do Pareto (medidas_pagina3.py) e liga os 8 filtros
entre as paginas 1 e 3 (grupos de sincronizacao).
Mantem o identificador da pagina (o botao da pagina 1 continua apontando para ela). Desktop FECHADO ao rodar.
Uso: py refazer_pagina3.py [pasta_do_projeto]
"""
import json
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_pagina3 as m3
import pbir_visuais as pv

RAIZ = sys.argv[1] if len(sys.argv) > 1 else r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
SM = os.path.join(RAIZ, "Painel-IQVIA.SemanticModel", "definition")
RP = os.path.join(RAIZ, "Painel-IQVIA.Report")
pv.iniciar(RP)
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

# ------------------------------------------------------------------ modelo: medidas novas
caminho = os.path.join(SM, "tables", "Medidas.tmdl")
t = open(caminho, encoding="utf-8").read()
if "'Pareto cor MP'" in t:
    print("Medidas da pagina 3 ja estao no modelo: nao repito")
else:
    marca = "\n\tpartition Medidas"
    assert marca in t, "particao da tabela Medidas nao encontrada"
    bloco = ""
    for nome, expr, fmt, pasta in m3.M3:
        bloco += f"\n\tmeasure '{nome}' = {expr}\n" + (f"\t\tformatString: {fmt}\n" if fmt else "") + f"\t\tdisplayFolder: {pasta}\n"
    t = t.replace(marca, bloco + marca, 1)
    open(caminho, "w", encoding="utf-8", newline="\n").write(t)

# ------------------------------------------------------------------ localiza as paginas
pages = os.path.join(RP, "definition", "pages")
ids = {}
for nome in os.listdir(pages):
    pj = os.path.join(pages, nome, "page.json")
    if os.path.isfile(pj):
        ids[json.load(open(pj, encoding="utf-8"))["displayName"]] = nome
pid1 = ids["1. Visão geral (wireframe)"]
pid = ids["3. Produtos e oportunidades"]
shutil.rmtree(os.path.join(pages, pid))

DP, FM, PR = "vw_gold_dim_periodo", "vw_gold_vendas_mensal", "vw_gold_dim_produto"
# os 8 filtros (iguais aos da pagina 1) e o grupo de sincronizacao de cada um
FILTROS8 = [(FM, "DS_REDE", "Rede", "F_Rede"), (PR, "CATEGORIA", "Categoria", "F_Categoria"),
            (FM, "DS_BANDEIRA", "Loja ou bandeira", "F_Bandeira"), (PR, "DS_MARCA", "Marca", "F_Marca"),
            (PR, "DS_LABORATORIO", "Laboratório", "F_Laboratorio"), (PR, "DS_PRODUTO_LONGO", "Produto", "F_Produto"),
            (PR, "FL_MARCA_EXCLUSIVA", "Marca exclusiva", "F_MarcaExclusiva"), (FM, "DS_REGIAO", "Região", "F_Regiao")]

# ------------------------------------------------------------------ cabecalho e filtros
z = 0
pv.texto(pid, 40, 10, 760, 70, "3. Produtos e oportunidades", 26, z := z + 1000, True)
pv.segmentador(pid, 820, 10, 200, 70, DP, "DS_YTD", "Acumulado do ano", z := z + 1000, unico=True, sync="YTD")
pv.segmentador(pid, 1040, 10, 200, 70, DP, "DS_MES_ANO", "Mês", z := z + 1000, unico=True, padrao="Set/26", sync="Mes")
pv.segmentador(pid, 1260, 10, 200, 70, DP, "DS_MAT", "12 meses móveis", z := z + 1000, unico=True, sync="MAT")
pv.segmentador(pid, 1480, 10, 200, 70, "Tab_Medidas", "Tipo", "Valor", z := z + 1000, unico=True, sync="Valor")
pv.container(pid, 1700, 10, 180, 70, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
    {"textRuns": [{"value": "←  Página 1", "textStyle": {"fontSize": "14pt", "fontWeight": "bold"}}]}]}}]}},
    z := z + 1000, fundo=("#FFFFFF", "#D9D9D9"), link=pid1)
for i, (tab, col, nome, grupo) in enumerate(FILTROS8):
    pv.segmentador(pid, 40 + i * 232, 90, 225, 65, tab, col, nome, z := z + 1000, sync=grupo)

# ------------------------------------------------------------------ tres cartoes
kpis = [("Produtos MP com venda", "Produtos da marca própria com venda"),
        ("Lojas", "Lojas da rede com venda"),
        ("Oportunidades abertas", "Oportunidades abertas (produto da marca própria x rede)")]
for i, (medida, titulo) in enumerate(kpis):
    x = 40 + i * 620
    pv.fundo_bloco(pid, x, 165, 600, 115, z := z + 1000)
    pv.cartao_bloco(pid, x, 165, 600, 115, medida, titulo, z := z + 1000, fonte=30, casas=0)

# ------------------------------------------------------------------ Pareto 80/20 (esquerda)
# Pareto = colunas ORDENADAS do maior para o menor + linha do % acumulado. Mostra os 400 maiores produtos (os 80% fecham perto do 280o);
# colunas azul escuro ate os 80% acumulados e cinza-azulado depois; sem nomes no eixo (o nome aparece ao passar o mouse).
N_PARETO = 400
cor_pareto = {"solid": {"color": {"expr": pv.campo_medida("Pareto cor MP")}}}
curinga = {"data": [{"dataViewWildcard": {"matchingOption": 1}}]}
pv.container(pid, 40, 295, 910, 640, {"visualType": "lineClusteredColumnComboChart", "query": {
    "queryState": {
        "Category": {"projections": [pv.p_coluna(PR, "DS_PRODUTO_LONGO", True, "Produto")]},
        "Y": {"projections": [pv.p_medida("Marca Própria")]},
        "Y2": {"projections": [pv.p_medida("Pareto % acumulado MP")]}},
    "sortDefinition": pv.ordenar_por("Marca Própria")},
    "objects": {"dataPoint": [{"properties": {"fill": cor_pareto}, "selector": curinga},
                              {"properties": {"fill": pv.cor("#B5281C")}, "selector": {"metadata": "Medidas.Pareto % acumulado MP"}}],
                "categoryAxis": [{"properties": {"show": pv.lit("false")}}],
                "legend": [{"properties": {"show": pv.lit("false")}}]}},
    z := z + 1000, f"Pareto 80/20 da marca própria: {N_PARETO} maiores produtos (linha = % acumulado; passe o mouse para ver o produto)",
    filtros=pv.filtro_topn(PR, "DS_PRODUTO_LONGO", "Marca Própria", N_PARETO))
pv.fundo_bloco(pid, 40, 945, 910, 60, z := z + 1000)
pv.cartao_bloco(pid, 48, 945, 894, 60, "Pareto resumo MP", None, z := z + 1000, fonte=15)
pv.texto(pid, 40, 1015, 910, 50, "Colunas azul escuro: produtos dentro dos 80% acumulados do faturamento da marca própria; cinza: acima de 80%. A linha vermelha é o "
         "percentual acumulado. O gráfico mostra os 400 maiores produtos; o resumo acima considera todos.", 11, z := z + 1000)

# ------------------------------------------------------------------ matriz produto x rede (direita)
def cor_expr(medida):
    return {"solid": {"color": {"expr": pv.campo_medida(medida)}}}


# 30 maiores produtos da marca propria (filtro N primeiros), sem CONCORRENTES e sem rede em branco
filtro_matriz = pv.filtro_topn(PR, "DS_PRODUTO_LONGO", "Marca Própria", 30)
filtro_matriz["filters"].append({
    "name": pv.secrets.token_hex(10), "field": pv.campo_coluna(FM, "DS_REDE"), "type": "Categorical",
    "filter": {"Version": 2, "From": [{"Name": "v", "Entity": FM, "Type": 0}], "Where": [
        {"Condition": {"Not": {"Expression": {"In": {"Expressions": [
            {"Column": {"Expression": {"SourceRef": {"Source": "v"}}, "Property": "DS_REDE"}}],
            "Values": [[{"Literal": {"Value": "'CONCORRENTES'"}}]]}}}}},
        {"Condition": {"Not": {"Expression": {"Comparison": {"ComparisonKind": 0,
            "Left": {"Column": {"Expression": {"SourceRef": {"Source": "v"}}, "Property": "DS_REDE"}},
            "Right": {"Literal": {"Value": "null"}}}}}}}]}})
seletor_valor = {"data": [{"dataViewWildcard": {"matchingOption": 1}}], "metadata": "Medidas.Vende MP na matriz"}
pv.container(pid, 970, 295, 910, 715, {"visualType": "pivotTable", "query": {"queryState": {
    "Rows": {"projections": [pv.p_coluna(PR, "DS_PRODUTO_LONGO", True, "Produto")]},
    "Columns": {"projections": [pv.p_coluna(FM, "DS_REDE", True, "Rede")]},
    "Values": {"projections": [pv.p_medida("Vende MP na matriz")]}}},
    "objects": {"values": [{"properties": {"backColor": cor_expr("Vende cor MP"), "fontColor": cor_expr("Vende cor texto MP")},
                            "selector": seletor_valor}],
                "subTotals": [{"properties": {"rowSubtotals": pv.lit("false"), "columnSubtotals": pv.lit("false")}}]}},
    z := z + 1000, "Oportunidades: produto x rede (1 = a rede vende, 0 = oportunidade)", filtros=filtro_matriz)
pv.texto(pid, 970, 1015, 910, 50, "Azul escuro (1): a rede vende o produto no período. Azul claro (0): oportunidade, a rede ainda não vende. "
         "Mostra os 30 maiores produtos da marca própria e as redes da Assifarma (sem Concorrentes).", 11, z := z + 1000)

pv.escrever_pagina(pid, "3. Produtos e oportunidades")

# ------------------------------------------------------------------ pagina 1: liga os 8 filtros ao mesmo grupo de sincronizacao
grupo_por_coluna = {col: grupo for _, col, _, grupo in FILTROS8}
vis1 = os.path.join(pages, pid1, "visuals")
ligados = 0
for nome in os.listdir(vis1):
    arq = os.path.join(vis1, nome, "visual.json")
    j = json.load(open(arq, encoding="utf-8"))
    v = j.get("visual", {})
    if v.get("visualType") != "slicer":
        continue
    if "syncGroup" in v:
        ligados += 1 if v["syncGroup"]["groupName"] in grupo_por_coluna.values() else 0
        continue
    col = v["query"]["queryState"]["Values"]["projections"][0]["field"]["Column"]["Property"]
    if col in grupo_por_coluna:
        v["syncGroup"] = {"groupName": grupo_por_coluna[col], "fieldChanges": True, "filterChanges": True}
        pv.gravar_json(arq, j)
        ligados += 1
assert ligados == 8, f"esperava ligar 8 filtros na pagina 1, liguei {ligados}"
print("Pagina 3 refeita:", pid, "| medidas novas:", len(m3.M3), "| filtros da pagina 1 ligados:", ligados)
