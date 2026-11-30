"""
Gera o projeto PBIP "unificado" (Desempenho das Redes + Campanha de Vendas em um so arquivo, uma analise por
pagina, visuais nativos): modelo semantico em TMDL e relatorio em PBIR. Nao toca nos .pbix de producao.

Fontes (somente leitura, arquivos .xlsx):
  - BASE_REDES_CAMPANHAS.xlsx (dimensoes, meta mensal, meta de share): pasta Base-Nova-Build do vault
  - fato_venda_semanal_ponte.xlsx (venda atual, regra antiga de semana): pasta fora do Drive
Os caminhos ficam em dois parametros do modelo (PastaBase e PastaVenda), editaveis no Power BI Desktop.

Saida: C:\\intercron-cloud-pipeline\\paineis\\unificado-redes-campanha
Uso: python gerar_pbip_unificado.py
"""
import json
import os
import shutil
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pbir_visuais as pv

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = r"C:\intercron-cloud-pipeline\paineis\unificado-redes-campanha"
NOME = "UNIFICADO_REDES_CAMPANHA"
SM = os.path.join(RAIZ, f"{NOME}.SemanticModel")
RP = os.path.join(RAIZ, f"{NOME}.Report")
MOLDE = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia\Painel-IQVIA.Report"
PASTA_BASE = r"C:\Users\davih\Meu Drive\Mind\01-Projetos\Intercron\Base-Nova-Build" + "\\"
PASTA_VENDA = r"C:\Users\davih\Intercron-Base-Nova" + "\\"

T, I, D, N, DT = "text", "int", "double", "date", "datetime"  # tipos logicos


def novo():
    return str(uuid.uuid4())


def gravar(caminho, texto):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)


def gravar_json(caminho, obj):
    gravar(caminho, json.dumps(obj, ensure_ascii=False, indent=2) + "\n")


# ------------------------------------------------------------------ definicao das tabelas
# (nome, arquivo, aba, [(coluna, tipo)])
BASE = "BASE_REDES_CAMPANHAS.xlsx"
VENDA = "fato_venda_semanal_ponte.xlsx"
TABELAS = [
    ("dim_rede", "PastaBase", BASE, "dim_rede",
     [("codigo_rede", T), ("rede", T), ("situacao_no_painel", T), ("id_legado_d_bandeiras", I), ("logo_url", T),
      ("qtd_bandeiras", I), ("lojas_ativas_dim_loja", I)]),
    ("dim_bandeira", "PastaBase", BASE, "dim_bandeira",
     [("id_bandeira", I), ("codigo_bandeira", T), ("codigo_rede", T), ("bandeira", T), ("situacao_no_painel", T),
      ("nome_na_venda", T), ("nome_na_meta", T), ("nome_no_cadastro_lojas", T), ("logo_url", T),
      ("lojas_ativas_dim_loja", I), ("observacao", T)]),
    ("dim_loja", "PastaBase", BASE, "dim_loja",
     [("cnpj", T), ("codigo_bandeira", T), ("codigo_rede", T), ("nome_fantasia", T), ("tipo_unidade", T),
      ("situacao_final", T), ("conta_como_loja", T), ("situacao_receita", T), ("data_situacao_receita", N),
      ("motivo_situacao_receita", T), ("cnae_principal", T), ("cnae_descricao", T), ("data_inicio_atividade", N),
      ("endereco", T), ("bairro", T), ("cidade", T), ("uf", T), ("id_pdv_assifarma", T), ("ds_pdv_assifarma", T),
      ("situacao_planilha_thiago", T), ("tipo_planilha_thiago", T), ("no_cadastro_bd_lojas", T),
      ("na_lista_assifarma", T), ("na_planilha_thiago", T), ("nas_pendencias", T), ("so_na_receita", T),
      ("cnpj_valido", T), ("alerta", T)]),
    ("dim_produto_categoria", "PastaBase", BASE, "dim_produto_categoria",
     [("ean", T), ("categoria", T), ("alerta", T)]),
    ("dim_campanha", "PastaBase", BASE, "dim_campanha",
     [("id_campanha", T), ("nome", T), ("rotulo", T), ("tipo", T), ("inicio", N), ("fim", N), ("meses", I),
      ("fonte_dos_meses", T), ("alerta", T)]),
    ("ref_meta_share", "PastaBase", BASE, "ref_meta_share",
     [("codigo_rede", T), ("meta_share", D), ("ano_referencia", T), ("origem", T), ("alerta", T)]),
    ("fato_meta_mensal", "PastaBase", BASE, "fato_meta_mensal",
     [("codigo_rede", T), ("ano_mes", N), ("meta_rs", D), ("meta_assifarma_rs", D), ("nivel_origem", T), ("origem", T)]),
    ("fato_venda_ponte", "PastaVenda", VENDA, "fato_venda_ponte",
     [("linha_origem", I), ("ano_mes", N), ("semana_do_mes", I), ("codigo_bandeira", T), ("codigo_rede", T),
      ("ean", T), ("descricao", T), ("venda_rs", D), ("volume_unid", D), ("id_campanha", T),
      ("em_campanha_vendas", T), ("copia_exata", T), ("alerta", T)]),
]
# colunas somaveis (o resto resume como "nenhum")
SOMA = {"venda_rs", "volume_unid", "meta_rs", "meta_assifarma_rs"}
FORMATO = {I: "0", D: "#,0.00", N: "Short Date", DT: "Short Date"}
TIPO_TMDL = {T: "string", I: "int64", D: "double", N: "dateTime", DT: "dateTime"}
TIPO_M = {T: "type text", I: "Int64.Type", D: "type number", N: "type date", DT: "type datetime"}


def tmdl_tabela(nome, parametro, arquivo, aba, colunas):
    L = [f"table {nome}", f"\tlineageTag: {novo()}", ""]
    for col, tipo in colunas:
        L += [f"\tcolumn {col}", f"\t\tdataType: {TIPO_TMDL[tipo]}"]
        if tipo in FORMATO:
            L.append(f"\t\tformatString: {FORMATO[tipo]}")
        L += [f"\t\tlineageTag: {novo()}",
              f"\t\tsummarizeBy: {'sum' if col in SOMA else 'none'}",
              f"\t\tsourceColumn: {col}", "", "\t\tannotation SummarizationSetBy = Automatic"]
        if tipo == N:
            L += ["", "\t\tannotation UnderlyingDateTimeDataType = Date"]
        L.append("")
    tipos = ", ".join(f'{{"{c}", {TIPO_M[t]}}}' for c, t in colunas)
    L += [f"\tpartition {nome} = m", "\t\tmode: import", "\t\tsource =", "\t\t\t\tlet",
          f'\t\t\t\t    Fonte = Excel.Workbook(File.Contents({parametro} & "{arquivo}"), null, true),',
          f'\t\t\t\t    Aba = Fonte{{[Item="{aba}", Kind="Sheet"]}}[Data],',
          "\t\t\t\t    Cabecalho = Table.PromoteHeaders(Aba, [PromoteAllScalars = true]),",
          f"\t\t\t\t    Tipos = Table.TransformColumnTypes(Cabecalho, {{{tipos}}}, \"en-US\")",
          "\t\t\t\tin", "\t\t\t\t    Tipos", "", "\tannotation PBI_ResultType = Table", ""]
    return "\n".join(L)


def tmdl_calendario():
    cols = [("ano_mes", DT, "mmm/yy", "ano_mes", None), ("ano", I, "0", "ano", None),
            ("mes", I, "0", "mes", None), ("mes_nome", T, None, "mes_nome", "mes"),
            ("ano_mes_rotulo", T, None, "ano_mes_rotulo", "ano_mes")]
    L = ["table dim_calendario", f"\tlineageTag: {novo()}", ""]
    for nome, tipo, fmt, src, ordem in cols:
        L += [f"\tcolumn {nome}", f"\t\tdataType: {TIPO_TMDL[tipo]}"]
        if fmt:
            L.append(f"\t\tformatString: {fmt}")
        L += [f"\t\tlineageTag: {novo()}", f"\t\tsummarizeBy: none"]
        if ordem:
            L.append(f"\t\tsortByColumn: {ordem}")
        L += [f"\t\tsourceColumn: [{src}]", "", "\t\tannotation SummarizationSetBy = Automatic"]
        if nome == "ano_mes":
            L += ["", "\t\tannotation UnderlyingDateTimeDataType = Date"]
        L.append("")
    L += ["\tpartition dim_calendario = calculated", "\t\tmode: import", "\t\tsource =",
          "\t\t\t\tADDCOLUMNS(",
          '\t\t\t\t    SELECTCOLUMNS(GENERATESERIES(0, 47, 1), "ano_mes", EDATE(DATE(2023, 1, 1), [Value])),',
          '\t\t\t\t    "ano", YEAR([ano_mes]),',
          '\t\t\t\t    "mes", MONTH([ano_mes]),',
          '\t\t\t\t    "mes_nome", FORMAT([ano_mes], "mmm"),',
          '\t\t\t\t    "ano_mes_rotulo", FORMAT([ano_mes], "yyyy-mm")',
          "\t\t\t\t)", ""]
    return "\n".join(L)


# ------------------------------------------------------------------ medidas
# (nome, DAX, formato, pasta)
MEDIDAS = [
    ("Venda R$", "SUM(fato_venda_ponte[venda_rs])", "#,0.00", "1 Venda"),
    ("Venda R$ sem cópias", 'CALCULATE(SUM(fato_venda_ponte[venda_rs]), fato_venda_ponte[copia_exata] = "NAO")', "#,0.00", "1 Venda"),
    ("Volume (un)", "SUM(fato_venda_ponte[volume_unid])", "#,0", "1 Venda"),
    ("Linhas de venda", "COUNTROWS(fato_venda_ponte)", "#,0", "1 Venda"),
    ("Venda R$ ano anterior",
     "CALCULATE([Venda R$], REMOVEFILTERS(dim_calendario), "
     'TREATAS(SELECTCOLUMNS(VALUES(dim_calendario[ano_mes]), "ano_mes", EDATE([ano_mes], -12)), dim_calendario[ano_mes]))',
     "#,0.00", "2 Comparativo"),
    ("Último mês com venda", "CALCULATE(MAX(fato_venda_ponte[ano_mes]), REMOVEFILTERS())", "mmm/yy", "2 Comparativo"),
    ("Venda R$ (meses fechados)",
     "VAR ultimo = [Último mês com venda] RETURN SUMX(VALUES(dim_calendario[ano_mes]), IF(dim_calendario[ano_mes] < ultimo, [Venda R$]))",
     "#,0.00", "2 Comparativo"),
    ("Venda R$ comparável (ano atual)",
     "VAR ultimo = [Último mês com venda] RETURN SUMX(VALUES(dim_calendario[ano_mes]), VAR ant = [Venda R$ ano anterior] VAR cur = [Venda R$] "
     "RETURN IF(dim_calendario[ano_mes] < ultimo && NOT ISBLANK(cur) && NOT ISBLANK(ant) && ant <> 0, cur))",
     "#,0.00", "2 Comparativo"),
    ("Venda R$ ano anterior (meses comparáveis)",
     "VAR ultimo = [Último mês com venda] RETURN SUMX(VALUES(dim_calendario[ano_mes]), VAR ant = [Venda R$ ano anterior] VAR cur = [Venda R$] "
     "RETURN IF(dim_calendario[ano_mes] < ultimo && NOT ISBLANK(cur) && NOT ISBLANK(ant) && ant <> 0, ant))",
     "#,0.00", "2 Comparativo"),
    ("Venda % Var Ano Ant",
     "DIVIDE([Venda R$ comparável (ano atual)] - [Venda R$ ano anterior (meses comparáveis)], [Venda R$ ano anterior (meses comparáveis)])",
     "0.0%", "2 Comparativo"),
    ("Meta R$", "SUM(fato_meta_mensal[meta_rs])", "#,0.00", "3 Meta"),
    ("Meta R$ (meses fechados)",
     "VAR ultimo = [Último mês com venda] RETURN SUMX(VALUES(dim_calendario[ano_mes]), IF(dim_calendario[ano_mes] < ultimo && NOT ISBLANK([Venda R$]), [Meta R$]))",
     "#,0.00", "3 Meta"),
    ("% Atingimento da meta", "DIVIDE([Venda R$ (meses fechados)], [Meta R$ (meses fechados)])", "0.0%", "3 Meta"),
    ("Meta de share", "AVERAGE(ref_meta_share[meta_share])", "0.0%", "3 Meta"),
    ("Lojas ativas", 'CALCULATE(COUNTROWS(dim_loja), dim_loja[situacao_final] = "ATIVA")', "#,0", "4 Lojas"),
    ("Meses fechados com venda",
     "VAR ultimo = [Último mês com venda] RETURN SUMX(VALUES(dim_calendario[ano_mes]), IF(dim_calendario[ano_mes] < ultimo && NOT ISBLANK([Venda R$]), 1))",
     "0", "4 Lojas"),
    ("Venda R$ por loja ativa por mês",
     "DIVIDE([Venda R$ (meses fechados)], [Meses fechados com venda] * [Lojas ativas])", "#,0.00", "4 Lojas"),
    ("Venda em campanha R$", 'CALCULATE([Venda R$], fato_venda_ponte[em_campanha_vendas] = "SIM")', "#,0.00", "5 Campanha"),
    ("% Venda em campanha", "DIVIDE([Venda em campanha R$], [Venda R$])", "0.0%", "5 Campanha"),
]


def tmdl_medidas():
    L = ["table Medidas", f"\tlineageTag: {novo()}", ""]
    for nome, expr, fmt, pasta in MEDIDAS:
        L += [f"\tmeasure '{nome}' = {expr}", f"\t\tformatString: {fmt}", f"\t\tdisplayFolder: {pasta}",
              f"\t\tlineageTag: {novo()}", ""]
    L += ["\tcolumn Value", "\t\tdataType: int64", "\t\tisHidden", f"\t\tlineageTag: {novo()}", "\t\tsummarizeBy: sum",
          "\t\tsourceColumn: [Value]", "", "\t\tannotation SummarizationSetBy = Automatic", "",
          "\tpartition Medidas = calculated", "\t\tmode: import", "\t\tsource = {0}", ""]
    return "\n".join(L)


RELACOES = [
    ("dim_bandeira.codigo_rede", "dim_rede.codigo_rede"),
    ("dim_loja.codigo_bandeira", "dim_bandeira.codigo_bandeira"),
    ("fato_venda_ponte.codigo_bandeira", "dim_bandeira.codigo_bandeira"),
    ("fato_venda_ponte.ean", "dim_produto_categoria.ean"),
    ("fato_venda_ponte.id_campanha", "dim_campanha.id_campanha"),
    ("fato_venda_ponte.ano_mes", "dim_calendario.ano_mes"),
    ("fato_meta_mensal.codigo_rede", "dim_rede.codigo_rede"),
    ("fato_meta_mensal.ano_mes", "dim_calendario.ano_mes"),
    ("ref_meta_share.codigo_rede", "dim_rede.codigo_rede"),
]


def plataforma(tipo, nome):
    return {"$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
            "metadata": {"type": tipo, "displayName": nome}, "config": {"version": "2.0", "logicalId": novo()}}


def modelo():
    nomes = [t[0] for t in TABELAS] + ["dim_calendario", "Medidas"]
    gravar_json(os.path.join(SM, ".platform"), plataforma("SemanticModel", "Unificado Redes e Campanha"))
    gravar_json(os.path.join(SM, "definition.pbism"), {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json",
        "version": "4.2", "settings": {}})
    d = os.path.join(SM, "definition")
    gravar(os.path.join(d, "database.tmdl"), "database\n\tcompatibilityLevel: 1606\n")
    gravar(os.path.join(d, "cultures", "pt-BR.tmdl"), "cultureInfo pt-BR\n")
    ordem = json.dumps(nomes)
    refs = "\n".join(f"ref table {n}" for n in nomes)
    gravar(os.path.join(d, "model.tmdl"),
           "model Model\n\tculture: pt-BR\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: pt-BR\n"
           "\tvalueFilterBehavior: independent\n\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\n"
           "annotation __PBI_TimeIntelligenceEnabled = 0\n\n"
           f"annotation PBI_QueryOrder = {ordem}\n\nannotation PBI_ProTooling = [\"DevMode\"]\n\n"
           f"ref expression PastaBase\nref expression PastaVenda\n\n{refs}\n\nref cultureInfo pt-BR\n")
    gravar(os.path.join(d, "expressions.tmdl"),
           f'expression PastaBase = "{PASTA_BASE}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]\n'
           f"\tlineageTag: {novo()}\n\n\tannotation PBI_ResultType = Text\n\n"
           f'expression PastaVenda = "{PASTA_VENDA}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]\n'
           f"\tlineageTag: {novo()}\n\n\tannotation PBI_ResultType = Text\n")
    for nome, param, arq, aba, cols in TABELAS:
        gravar(os.path.join(d, "tables", f"{nome}.tmdl"), tmdl_tabela(nome, param, arq, aba, cols))
    gravar(os.path.join(d, "tables", "dim_calendario.tmdl"), tmdl_calendario())
    gravar(os.path.join(d, "tables", "Medidas.tmdl"), tmdl_medidas())
    gravar(os.path.join(d, "relationships.tmdl"), "\n".join(
        f"relationship {novo()}\n\tfromColumn: {a}\n\ttoColumn: {b}\n" for a, b in RELACOES))


# ------------------------------------------------------------------ relatorio
NAV = [("Desempenho das Redes", "redes"), ("Campanha de Vendas", "campanha"), ("Lojas", "lojas")]
X0 = 300  # area de conteudo comeca depois da navegacao lateral
COR_NAV = ("#12305A", "#12305A")


def barra_ord(pagina, x, y, w, h, tabela, coluna, medida, titulo, z):
    """Barras horizontais ordenadas da maior para a menor medida."""
    return pv.container(pagina, x, y, w, h, {"visualType": "clusteredBarChart", "query": {"queryState": {
        "Category": {"projections": [pv.p_coluna(tabela, coluna, True)]},
        "Y": {"projections": [pv.p_medida(medida)]}}, "sortDefinition": pv.ordenar_por(medida)}}, z, titulo)


def botao_nav(pagina, y, rotulo, destino, z, ativo):
    """Caixa com o nome da pagina (azul escuro na pagina atual) e, por cima, um botao transparente que navega."""
    cor_texto = "#FFFFFF" if ativo else "#12305A"
    fundo = ("#12305A", "#12305A") if ativo else ("#E8EDF5", "#C9D3E3")
    pv.container(pagina, 20, y, 250, 70, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
        {"textRuns": [{"value": rotulo, "textStyle": {"fontSize": "14pt", "fontWeight": "bold", "color": cor_texto}}],
         "horizontalTextAlignment": "center"}]}}]}}, z, fundo=fundo)
    objs = {"icon": [{"properties": {"shapeType": pv.lit("'blank'")}, "selector": {"id": "default"}},
                     {"properties": {"show": pv.lit("false")}}],
            "fill": [{"properties": {"show": pv.lit("false")}}]}
    return pv.container(pagina, 20, y, 250, 70, {"visualType": "actionButton", "objects": objs}, z + 1, link=destino)


def moldura(pagina, ids, titulo, ativa, z):
    """Faixa lateral com o titulo e os botoes de navegacao entre as paginas."""
    pv.container(pagina, 0, 0, 290, 1080, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
        {"textRuns": [{"value": " "}]}]}}]}}, z, fundo=("#F4F6FA", "#F4F6FA"))
    pv.texto(pagina, 20, 20, 260, 90, "Redes e Campanha", 18, z + 1, True)
    y = 130
    for i, (rotulo, chave) in enumerate(NAV):
        botao_nav(pagina, y, rotulo, ids[chave], z + 2 + 2 * i, chave == ativa)
        y += 85
    pv.texto(pagina, X0, 15, 1500, 70, titulo, 28, z + 10, True)
    return z + 20


def rodape(pagina, z, texto):
    pv.texto(pagina, X0, 1030, 1600, 40, texto, 11, z)


def relatorio():
    os.makedirs(os.path.join(RP, "definition"), exist_ok=True)
    shutil.copytree(os.path.join(MOLDE, "StaticResources"), os.path.join(RP, "StaticResources"))
    shutil.copy(os.path.join(MOLDE, "definition", "version.json"), os.path.join(RP, "definition", "version.json"))
    rep = json.load(open(os.path.join(MOLDE, "definition", "report.json"), encoding="utf-8"))
    rep.pop("publicCustomVisuals", None)
    gravar_json(os.path.join(RP, "definition", "report.json"), rep)
    gravar_json(os.path.join(RP, ".platform"), plataforma("Report", "Unificado Redes e Campanha"))
    gravar_json(os.path.join(RP, "definition.pbir"), {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
        "version": "4.0", "datasetReference": {"byPath": {"path": f"../{NOME}.SemanticModel"}}})
    pv.iniciar(RP)
    ids = {chave: pv.pagina(rotulo) for rotulo, chave in NAV}

    # ---- pagina 1: Desempenho das Redes
    p = ids["redes"]
    z = moldura(p, ids, "Desempenho das Redes", "redes", 1000)
    pv.segmentador(p, X0, 100, 300, 70, "dim_calendario", "ano", "Ano", z := z + 100, sync="Ano")
    pv.segmentador(p, X0 + 320, 100, 300, 70, "dim_calendario", "ano_mes_rotulo", "Mês", z := z + 100, sync="Mes")
    pv.segmentador(p, X0 + 640, 100, 360, 70, "dim_rede", "rede", "Rede", z := z + 100, sync="Rede")
    cards = [("Venda R$", "Venda (R$)"), ("Meta R$ (meses fechados)", "Meta dos meses fechados com venda (R$)"), ("% Atingimento da meta", "Atingimento da meta (meses fechados)"),
             ("Venda R$ ano anterior (meses comparáveis)", "Venda do ano anterior nos mesmos meses fechados (R$)"), ("Venda % Var Ano Ant", "Variação contra o ano anterior (meses fechados)"),
             ("Lojas ativas", "Lojas ativas")]
    for i, (m, t) in enumerate(cards):
        x = X0 + (i % 3) * 535
        y = 190 + (i // 3) * 150
        pv.cartao(p, x, y, 515, 135, m, t, z := z + 100, grande=True)
    barra_ord(p, X0, 505, 780, 500, "dim_rede", "rede", "Venda R$", "Venda por rede", z := z + 100)
    pv.container(p, X0 + 800, 505, 810, 500, {"visualType": "lineChart", "query": {"queryState": {
        "Category": {"projections": [pv.p_coluna("dim_calendario", "ano_mes_rotulo", True)]},
        "Y": {"projections": [pv.p_medida("Venda R$"), pv.p_medida("Meta R$")]}}}}, z := z + 100, "Venda e meta por mês")
    rodape(p, z := z + 100, "Venda atual em ponte (regra antiga de semana, jan/2025 a nov/2026). Meta mensal: 2026 é a soma das semanas. O último mês com venda (nov/2026, semanas 1 e 2) é parcial: fica fora do atingimento, da variação e da média por loja. Cópias exatas ainda somadas.")
    pv.escrever_pagina(p, "Desempenho das Redes")

    # ---- pagina 2: Campanha de Vendas
    p = ids["campanha"]
    z = moldura(p, ids, "Campanha de Vendas", "campanha", 1000)
    pv.segmentador(p, X0, 100, 300, 70, "dim_calendario", "ano", "Ano", z := z + 100, sync="Ano")
    pv.segmentador(p, X0 + 320, 100, 300, 70, "dim_calendario", "ano_mes_rotulo", "Mês", z := z + 100, sync="Mes")
    pv.segmentador(p, X0 + 640, 100, 360, 70, "dim_rede", "rede", "Rede", z := z + 100, sync="Rede")
    pv.segmentador(p, X0 + 1020, 100, 400, 70, "dim_campanha", "rotulo", "Campanha", z := z + 100)
    for i, (m, t) in enumerate([("Venda em campanha R$", "Venda em campanha (R$)"), ("% Venda em campanha", "Venda em campanha sobre o total"),
                                ("Venda R$", "Venda total (R$)")]):
        pv.cartao(p, X0 + i * 535, 190, 515, 135, m, t, z := z + 100, grande=True)
    barra_ord(p, X0, 345, 780, 660, "dim_campanha", "rotulo", "Venda R$", "Venda por campanha", z := z + 100)
    pv.container(p, X0 + 800, 345, 810, 320, {"visualType": "clusteredColumnChart", "query": {"queryState": {
        "Category": {"projections": [pv.p_coluna("fato_venda_ponte", "semana_do_mes", True)]},
        "Y": {"projections": [pv.p_medida("Venda R$")]}}}}, z := z + 100, "Venda por semana do mês (regra antiga, 1 a 4)")
    pv.tabela(p, X0 + 800, 685, 810, 320, [("dim_rede", "rede")], ["Venda R$", "Venda em campanha R$", "% Venda em campanha"],
              "Venda por rede", z := z + 100)
    rodape(p, z := z + 100, "Campanha pela marcação da venda atual. A 20ª campanha não tem meta; datas das campanhas derivadas dos meses marcados, a confirmar.")
    pv.escrever_pagina(p, "Campanha de Vendas")

    # ---- pagina 3: Lojas
    p = ids["lojas"]
    z = moldura(p, ids, "Lojas", "lojas", 1000)
    pv.segmentador(p, X0, 100, 360, 70, "dim_rede", "rede", "Rede", z := z + 100, sync="Rede")
    for i, (m, t) in enumerate([("Lojas ativas", "Lojas ativas (regra Receita + planilha do Thiago)"),
                                ("Venda R$ por loja ativa por mês", "Venda média por loja ativa por mês, meses fechados (R$)")]):
        pv.cartao(p, X0 + i * 535, 190, 515, 135, m, t, z := z + 100, grande=True)
    barra_ord(p, X0, 345, 780, 660, "dim_bandeira", "bandeira", "Lojas ativas", "Lojas ativas por bandeira", z := z + 100)
    pv.tabela(p, X0 + 800, 345, 810, 660, [("dim_bandeira", "bandeira"), ("dim_bandeira", "situacao_no_painel")],
              ["Lojas ativas", "Venda R$", "Venda R$ por loja ativa por mês"], "Bandeiras: lojas e venda", z := z + 100)
    rodape(p, z := z + 100, "Loja ativa = ATIVA na Receita com CNAE de varejo; FSP e Nelfarma pela planilha do Thiago. A venda atual não traz CNPJ: a venda por loja é a média mensal da bandeira, dividida pelas lojas ativas de hoje.")
    pv.escrever_pagina(p, "Lojas")

    gravar_json(os.path.join(RP, "definition", "pages", "pages.json"), {
        "$schema": f"{pv.SCHEMA}/pagesMetadata/1.1.0/schema.json", "pageOrder": [ids[c] for _, c in NAV],
        "activePageName": ids["redes"]})


def main():
    if os.path.isdir(RAIZ):
        shutil.rmtree(RAIZ)
    modelo()
    relatorio()
    gravar_json(os.path.join(RAIZ, f"{NOME}.pbip"), {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
        "version": "1.0", "artifacts": [{"report": {"path": f"{NOME}.Report"}}], "settings": {"enableAutoRecovery": True}})
    gravar(os.path.join(RAIZ, ".gitignore"), "**/.pbi/localSettings.json\n**/.pbi/cache.abf\n")
    print("Projeto gerado em", RAIZ)
    print("Tabelas:", len(TABELAS) + 2, "| medidas:", len(MEDIDAS), "| relacionamentos:", len(RELACOES), "| paginas: 3")


if __name__ == "__main__":
    main()
