"""Funcoes para escrever paginas e visuais em PBIR (formato de pastas do relatorio). Cada funcao devolve o nome do visual."""
import json
import os
import secrets

SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/item/report/definition"
RP = None  # pasta ...Report


def iniciar(pasta_relatorio):
    global RP
    RP = pasta_relatorio


def gravar_json(caminho, obj):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


def lit(v):
    return {"expr": {"Literal": {"Value": v}}}


def campo_medida(nome):
    return {"Measure": {"Expression": {"SourceRef": {"Entity": "Medidas"}}, "Property": nome}}


def campo_coluna(tabela, col):
    return {"Column": {"Expression": {"SourceRef": {"Entity": tabela}}, "Property": col}}


def proj(campo, tabela, nome, ativo=False, rotulo=None):
    p = {"field": campo, "queryRef": f"{tabela}.{nome}", "nativeQueryRef": nome}
    if ativo:
        p["active"] = True
    if rotulo:
        p["displayName"] = rotulo
    return p


def p_medida(nome):
    return proj(campo_medida(nome), "Medidas", nome)


def p_coluna(tabela, col, ativo=False, rotulo=None):
    return proj(campo_coluna(tabela, col), tabela, col, ativo, rotulo)


def filtro_ranking(medida, maximo):
    """Filtro do visual: so aparecem as linhas em que a medida (ranking) e menor ou igual a 'maximo'."""
    return {"filters": [{"name": secrets.token_hex(10), "field": campo_medida(medida), "type": "Advanced",
                         "filter": {"Version": 2, "From": [{"Name": "m", "Entity": "Medidas", "Type": 0}],
                                    "Where": [{"Condition": {"Comparison": {
                                        "ComparisonKind": 4,
                                        "Left": {"Measure": {"Expression": {"SourceRef": {"Source": "m"}}, "Property": medida}},
                                        "Right": {"Literal": {"Value": f"{maximo}L"}}}}}]}}]}


def filtro_topn(tabela, coluna, medida, n):
    """Filtro 'N primeiros' do Power BI (tipo TopN, com subconsulta): fica so com os n valores da coluna de maior medida.
    Formato copiado de relatorios reais do workspace."""
    ref = lambda src: {"Column": {"Expression": {"SourceRef": {"Source": src}}, "Property": coluna}}
    return {"filters": [{"name": secrets.token_hex(10), "field": campo_coluna(tabela, coluna), "type": "TopN", "filter": {
        "Version": 2,
        "From": [{"Name": "subquery", "Expression": {"Subquery": {"Query": {
            "Version": 2,
            "From": [{"Name": "f", "Entity": tabela, "Type": 0}, {"Name": "m", "Entity": "Medidas", "Type": 0}],
            "Select": [dict(ref("f"), Name="field")],
            "OrderBy": [{"Direction": 2, "Expression": {"Measure": {"Expression": {"SourceRef": {"Source": "m"}}, "Property": medida}}}],
            "Top": n}}}, "Type": 2},
            {"Name": "f", "Entity": tabela, "Type": 0}],
        "Where": [{"Condition": {"In": {"Expressions": [ref("f")], "Table": {"SourceRef": {"Source": "subquery"}}}}}]}}]}


def ordenar_por(medida, direcao="Descending"):
    """Ordenacao do visual por uma medida (vai em query.sortDefinition)."""
    return {"sort": [{"field": campo_medida(medida), "direction": direcao}]}


def cor(hexa):
    return {"solid": {"color": lit(f"'{hexa}'")}}


def container(pagina, x, y, w, h, visual, z, titulo=None, sync=None, filtros=None, transparente=False, fundo=None, link=None):
    nome = secrets.token_hex(10)
    v = {"$schema": f"{SCHEMA}/visualContainer/2.13.0/schema.json", "name": nome,
         "position": {"x": x, "y": y, "z": z, "height": h, "width": w, "tabOrder": z}, "visual": visual}
    voc = {}
    if titulo:
        voc["title"] = [{"properties": {"show": lit("true"), "text": lit(f"'{titulo}'")}}]
        voc["subTitle"] = [{"properties": {"show": lit("false")}}]
    if transparente:
        voc["background"] = [{"properties": {"show": lit("false")}}]
        voc["border"] = [{"properties": {"show": lit("false")}}]
    if fundo:  # (cor do fundo, cor da borda)
        voc["background"] = [{"properties": {"show": lit("true"), "color": cor(fundo[0]), "transparency": lit("0D")}}]
        voc["border"] = [{"properties": {"show": lit("true"), "color": cor(fundo[1]), "radius": lit("8D")}}]
    if link:  # navegacao para outra pagina
        voc["visualLink"] = [{"properties": {"show": lit("true"), "type": lit("'PageNavigation'"), "navigationSection": lit(f"'{link}'")}}]
    if voc:
        v["visual"]["visualContainerObjects"] = voc
    if sync:
        v["visual"]["syncGroup"] = {"groupName": sync, "fieldChanges": True, "filterChanges": True}
    v["visual"]["drillFilterOtherVisuals"] = True
    if filtros:
        v["filterConfig"] = filtros
    gravar_json(os.path.join(RP, "definition", "pages", pagina, "visuals", nome, "visual.json"), v)
    return nome


def cartao(pagina, x, y, w, h, medida, titulo, z, grande=False):
    obj = {"labels": [{"properties": {"fontSize": lit("32D" if grande else "20D"), "labelDisplayUnits": lit("0D"),
                                      "labelPrecision": lit("2D")}}],
           "categoryLabels": [{"properties": {"show": lit("false")}}]}
    return container(pagina, x, y, w, h, {"visualType": "card", "query": {"queryState": {"Values": {"projections": [
        p_medida(medida)]}}}, "objects": obj}, z, titulo)


def cartao_bloco(pagina, x, y, w, h, medida, titulo, z, fonte=28, transparente=True, casas=2):
    """Valor principal do bloco (titulo no topo, numero grande), sem fundo proprio. 'casas' = casas decimais do numero (0 para contagens)."""
    obj = {"labels": [{"properties": {"fontSize": lit(f"{fonte}D"), "labelDisplayUnits": lit("0D"), "labelPrecision": lit(f"{casas}D")}}],
           "categoryLabels": [{"properties": {"show": lit("false")}}]}
    return container(pagina, x, y, w, h, {"visualType": "card", "query": {"queryState": {"Values": {"projections": [
        p_medida(medida)]}}}, "objects": obj}, z, titulo, transparente=transparente)


def cartao_seta(pagina, x, y, w, h, medida_texto, medida_cor, z, fonte=14):
    """Linha de variacao: texto com seta (medida de texto) e cor vinda de outra medida (verde, vermelho ou cinza)."""
    cor_campo = {"solid": {"color": {"expr": campo_medida(medida_cor)}}}
    obj = {"labels": [{"properties": {"fontSize": lit(f"{fonte}D"), "color": cor_campo}}],
           "categoryLabels": [{"properties": {"show": lit("false")}}]}
    return container(pagina, x, y, w, h, {"visualType": "card", "query": {"queryState": {"Values": {"projections": [
        p_medida(medida_texto)]}}}, "objects": obj}, z, transparente=True)


def fundo_bloco(pagina, x, y, w, h, z):
    """Retangulo branco com borda por tras de um bloco (faz varios cartoes parecerem um so)."""
    return container(pagina, x, y, w, h, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
        {"textRuns": [{"value": " "}]}]}}]}}, z, fundo=("#FFFFFF", "#D9D9D9"))


def segmentador(pagina, x, y, w, h, tabela, coluna, titulo, z, unico=False, padrao=None, sync=None):
    objs = {"data": [{"properties": {"mode": lit("'Dropdown'")}}], "header": [{"properties": {"show": lit("false")}}]}
    if unico:
        objs["selection"] = [{"properties": {"singleSelect": lit("true")}}]
    if padrao:
        objs["general"] = [{"properties": {"filter": {"filter": {"Version": 2, "From": [{"Name": "v", "Entity": tabela, "Type": 0}],
            "Where": [{"Condition": {"In": {"Expressions": [{"Column": {"Expression": {"SourceRef": {"Source": "v"}},
                                                                        "Property": coluna}}],
                                            "Values": [[{"Literal": {"Value": f"'{padrao}'"}}]]}}}]}}}}]
    return container(pagina, x, y, w, h, {"visualType": "slicer", "query": {"queryState": {"Values": {"projections": [
        p_coluna(tabela, coluna, True)]}}}, "objects": objs}, z, titulo, sync)


def texto(pagina, x, y, w, h, conteudo, tamanho, z, negrito=False):
    estilo = {"fontSize": f"{tamanho}pt"}
    if negrito:
        estilo["fontWeight"] = "bold"
    return container(pagina, x, y, w, h, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
        {"textRuns": [{"value": conteudo, "textStyle": estilo}]}]}}]}}, z)


def linha(pagina, x, y, w, h, medidas, titulo, z):
    return container(pagina, x, y, w, h, {"visualType": "lineChart", "query": {"queryState": {
        "Category": {"projections": [p_coluna("vw_gold_dim_periodo", "DT_PERIODO", True)]},
        "Y": {"projections": [p_medida(m) for m in medidas]}}}}, z, titulo)


def barra(pagina, x, y, w, h, tabela, coluna, medida, titulo, z, filtros=None, vertical=False):
    tipo = "clusteredColumnChart" if vertical else "clusteredBarChart"
    return container(pagina, x, y, w, h, {"visualType": tipo, "query": {"queryState": {
        "Category": {"projections": [p_coluna(tabela, coluna, True)]},
        "Y": {"projections": [p_medida(m) for m in (medida if isinstance(medida, list) else [medida])]}}}},
        z, titulo, filtros=filtros)


def tabela(pagina, x, y, w, h, colunas, medidas, titulo, z, filtros=None):
    projs = [p_coluna(t, c) for t, c in colunas] + [p_medida(m) for m in medidas]
    return container(pagina, x, y, w, h, {"visualType": "tableEx", "query": {"queryState": {"Values": {"projections": projs}}}},
                     z, titulo, filtros=filtros)


def matriz(pagina, x, y, w, h, linhas, colunas, medida, titulo, z, filtros=None):
    return container(pagina, x, y, w, h, {"visualType": "pivotTable", "query": {"queryState": {
        "Rows": {"projections": [p_coluna(t, c, True) for t, c in linhas]},
        "Columns": {"projections": [p_coluna(t, c, True) for t, c in colunas]},
        "Values": {"projections": [p_medida(medida)]}}}}, z, titulo, filtros=filtros)


def combo(pagina, x, y, w, h, tabela_cat, col_cat, medida_colunas, medida_linha, titulo, z, filtros=None):
    return container(pagina, x, y, w, h, {"visualType": "lineClusteredColumnComboChart", "query": {"queryState": {
        "Category": {"projections": [p_coluna(tabela_cat, col_cat, True)]},
        "Y": {"projections": [p_medida(medida_colunas)]},
        "Y2": {"projections": [p_medida(medida_linha)]}}}}, z, titulo, filtros=filtros)


def pagina(nome_exibicao, interacoes=None):
    """Cria a pasta da pagina e devolve o identificador. 'interacoes' e preenchido depois por escrever_pagina."""
    pid = secrets.token_hex(10)
    return pid


def escrever_pagina(pid, nome_exibicao, interacoes=None):
    p = {"$schema": f"{SCHEMA}/page/2.1.0/schema.json", "name": pid, "displayName": nome_exibicao,
         "displayOption": "FitToPage", "height": 1080, "width": 1920}
    if interacoes:
        p["visualInteractions"] = [{"source": s, "target": t, "type": "NoFilter"} for s, t in interacoes]
    gravar_json(os.path.join(RP, "definition", "pages", pid, "page.json"), p)
