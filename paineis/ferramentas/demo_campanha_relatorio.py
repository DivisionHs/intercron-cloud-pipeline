"""
Gera o RELATORIO (PBIR) do painel de demonstracao da nova base do Campanha de Vendas (dados ficticios) e os arquivos do projeto PBIP.
Paginas: 0 Como funciona | 1 Vendas da semana | 2 Quem enviou | 3 Validacao (Thiago) | 4 Conferencia (Davi).
Rode depois de demo_campanha_modelo.py.  Uso: py demo_campanha_relatorio.py
"""
import json
import os
import shutil
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pbir_visuais as pv

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = r"C:\intercron-cloud-pipeline\paineis\demo-campanha"
RP = os.path.join(RAIZ, "Demo-Campanha.Report")
IQVIA_RP = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia\Painel-IQVIA.Report"
NAVY = "#1F3A5F"
CURINGA = {"data": [{"dataViewWildcard": {"matchingOption": 1}}]}


def gravar(caminho, texto):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)


# ---------------------------------------------------------------- esqueleto do projeto
if os.path.isdir(RP):
    shutil.rmtree(RP)
shutil.copytree(os.path.join(IQVIA_RP, "StaticResources"), os.path.join(RP, "StaticResources"))
os.makedirs(os.path.join(RP, "definition", "pages"))
for arq in ("version.json", "report.json"):
    shutil.copy(os.path.join(IQVIA_RP, "definition", arq), os.path.join(RP, "definition", arq))
pv.gravar_json(os.path.join(RP, ".platform"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
    "metadata": {"type": "Report", "displayName": "Demo Campanha de Vendas"}, "config": {"version": "2.0", "logicalId": str(uuid.uuid4())}})
pv.gravar_json(os.path.join(RP, "definition.pbir"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
    "version": "4.0", "datasetReference": {"byPath": {"path": "../Demo-Campanha.SemanticModel"}}})
pv.gravar_json(os.path.join(RAIZ, "Demo-Campanha.pbip"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
    "version": "1.0", "artifacts": [{"report": {"path": "Demo-Campanha.Report"}}], "settings": {"enableAutoRecovery": True}})
gravar(os.path.join(RAIZ, ".gitignore"), "**/.pbi/localSettings.json\n**/.pbi/cache.abf\n")
pv.iniciar(RP)


def cor_expr(medida):
    return {"solid": {"color": {"expr": pv.campo_medida(medida)}}}


def formato_celulas(consulta, fundo, texto):
    """Cor de fundo e de texto vindas de medidas (mesmo formato que funcionou na pagina 3 do painel IQVIA)."""
    return {"backColor": cor_expr(fundo), "fontColor": cor_expr(texto)}


def cabecalho(pid, titulo, subtitulo, z):
    pv.texto(pid, 40, 20, 1500, 60, titulo, 28, z, True)
    pv.texto(pid, 40, 78, 1700, 34, subtitulo, 13, z + 1)


def semana_slicer(pid, z):
    return pv.segmentador(pid, 1480, 20, 400, 70, "Dim_Semana", "Semana", "Semana", z, unico=True, padrao="S45/2026")


def cartao(pid, x, y, w, h, medida, titulo, z, casas=0, fonte=28):
    pv.fundo_bloco(pid, x, y, w, h, z)
    return pv.cartao_bloco(pid, x, y, w, h, medida, titulo, z + 1, fonte=fonte, casas=casas)


paginas = []

# ================================================================ 0. Como funciona
pid = pv.pagina("0. Como funciona")
cabecalho(pid, "Campanha de Vendas: do arquivo da rede ao painel", "Demonstração com dados fictícios (nomes de rede reais, produtos e EAN de teste). A semana vai de domingo a sábado.", 1000)
passos = [("1. A rede envia", "Salva o arquivo REDE_AAAA-MM-DD.xlsx (data do domingo da semana) na pasta Entrada da rede.", "Pasta: Entrada"),
          ("2. O Thiago valida", "O script gera o relatório: Aprovado, Atenção ou Reprovado, com a linha de cada problema. O que está bom vai para Aprovados.", "Relatório: Validação (Thiago)"),
          ("3. O Davi confere", "Confere o painel contra o relatório: a venda tem de ser igual, rede a rede, e nenhuma semana pode faltar.", "Páginas: Quem enviou e Conferência"),
          ("4. O painel", "Lê só a pasta Aprovados. O calendário de domingo a sábado e a lista oficial de redes são os mesmos para todos os painéis.", "Página: Vendas da semana")]
for i, (t, d, onde) in enumerate(passos):
    x = 40 + i * 465
    pv.fundo_bloco(pid, x, 150, 440, 520, 2000 + i * 10)
    pv.texto(pid, x + 25, 175, 390, 50, t, 24, 2001 + i * 10, True)
    pv.texto(pid, x + 25, 250, 390, 260, d, 16, 2002 + i * 10)
    pv.texto(pid, x + 25, 590, 390, 60, onde, 14, 2003 + i * 10, True)
pv.texto(pid, 40, 700, 1840, 80, "Nesta demonstração: 11 redes, 10 semanas fechadas (30/08 a 01/11/2026). Quatro arquivos foram reprovados e duas semanas não chegaram, de propósito, para mostrar como o processo reage.", 16, 3000)
pv.texto(pid, 40, 790, 1840, 60, "Pastas usadas: Demo\\Entrada, Demo\\Aprovados e Demo\\Relatorio. Para apontar o painel para outra pasta, altere o parâmetro PastaDemo.", 14, 3010)
paginas.append((pid, "0. Como funciona", None))

# ================================================================ 1. Vendas da semana
pid = pv.pagina("1. Vendas da semana")
cabecalho(pid, "Vendas da semana", "Escolha a semana no filtro. O gráfico por semana mostra todas as semanas e não é afetado pelo filtro.", 1000)
sl = semana_slicer(pid, 1100)
pv.texto(pid, 40, 120, 600, 30, "Semana:", 12, 1200)
pv.cartao_bloco(pid, 120, 112, 800, 40, "Rótulo semana selecionada", None, 1210, fonte=14, casas=0)
cartao(pid, 40, 170, 430, 150, "Vendas R$", "Vendas da semana (R$)", 2000, casas=2, fonte=26)
pv.cartao_seta(pid, 55, 275, 400, 36, "Variação texto", "Variação cor", 2020, fonte=13)
cartao(pid, 490, 170, 430, 150, "Volume (unid)", "Volume (unidades)", 2100, casas=0)
cartao(pid, 940, 170, 430, 150, "Produtos vendidos", "Produtos diferentes vendidos", 2200, casas=0)
cartao(pid, 1390, 170, 490, 150, "Entrega texto", "Redes com arquivo aprovado na semana", 2300, casas=0, fonte=26)
barra_id = pv.container(pid, 40, 340, 900, 700, {"visualType": "clusteredBarChart", "query": {"queryState": {
    "Category": {"projections": [pv.p_coluna("dim_Redes", "Rede", True)]},
    "Y": {"projections": [pv.p_medida("Vendas R$")]}},
    "sortDefinition": pv.ordenar_por("Vendas R$")}, "objects": {"labels": [{"properties": {"show": pv.lit("true"), "fontSize": pv.lit("10D")}}]}},
    3000, "Vendas por rede na semana (R$)")
linha_id = pv.container(pid, 960, 340, 920, 330, {"visualType": "lineChart", "query": {"queryState": {
    "Category": {"projections": [pv.p_coluna("Dim_Semana", "Semana", True)]}, "Y": {"projections": [pv.p_medida("Vendas R$")]}}},
    "objects": {"legend": [{"properties": {"show": pv.lit("false")}}]}}, 3100, "Vendas por semana (todas as semanas, R$)")
filtro_top = pv.filtro_topn("ft_VENDA_REDES", "Produto", "Vendas R$", 10)
pv.container(pid, 960, 690, 920, 350, {"visualType": "tableEx", "query": {"queryState": {"Values": {"projections": [
    pv.p_coluna("ft_VENDA_REDES", "Produto"), pv.p_coluna("ft_VENDA_REDES", "EAN"), pv.p_medida("Vendas R$"), pv.p_medida("Volume (unid)")]}},
    "sortDefinition": pv.ordenar_por("Vendas R$")}}, 3200, "10 maiores produtos da semana", filtros=filtro_top)
paginas.append((pid, "1. Vendas da semana", [(sl, linha_id)]))

# ================================================================ 2. Quem enviou
pid = pv.pagina("2. Quem enviou")
cabecalho(pid, "Quem enviou, semana a semana", "Cada quadrado é um arquivo esperado: uma rede em uma semana de domingo a sábado.", 1000)
pv.container(pid, 40, 130, 1260, 800, {"visualType": "pivotTable", "query": {"queryState": {
    "Rows": {"projections": [pv.p_coluna("dim_Redes", "Rede", True)]},
    "Columns": {"projections": [pv.p_coluna("Dim_Semana", "Semana", True)]},
    "Values": {"projections": [pv.p_medida("Status da entrega")]}}},
    "objects": {"values": [{"properties": {"fontSize": pv.lit("9D")}}, {"properties": formato_celulas("", "Status cor fundo", "Status cor texto"),
                                                                       "selector": {"data": CURINGA["data"], "metadata": "Medidas.Status da entrega"}}],
                "subTotals": [{"properties": {"rowSubtotals": pv.lit("false"), "columnSubtotals": pv.lit("false")}}],
                "columnHeaders": [{"properties": {"fontSize": pv.lit("10D")}}], "rowHeaders": [{"properties": {"fontSize": pv.lit("11D")}}]}},
    2000, "Situação do arquivo por rede e semana")
cartao(pid, 1330, 130, 550, 140, "Redes com arquivo aprovado", "Arquivos aprovados (rede x semana)", 3000, casas=0)
cartao(pid, 1330, 290, 550, 140, "Entregas reprovadas", "Reprovados, aguardando reenvio", 3100, casas=0)
cartao(pid, 1330, 450, 550, 140, "Entregas não enviadas", "Não enviados", 3200, casas=0)
pv.texto(pid, 1330, 620, 550, 300, "Aprovado: validado e no painel. Reprovado: o arquivo está na pasta Entrada, esperando a rede corrigir e reenviar. Não enviado: nenhum arquivo da semana chegou.", 14, 3300)
paginas.append((pid, "2. Quem enviou", None))

# ================================================================ 3. Validacao (Thiago)
pid = pv.pagina("3. Validação (Thiago)")
cabecalho(pid, "Validação dos arquivos (Thiago)", "Relatório gerado pelo script de conferência. Erro impede a entrada no painel; aviso pede atenção.", 1000)
cartao(pid, 40, 120, 600, 130, "Arquivos aprovados", "Aprovados", 2000, casas=0)
cartao(pid, 660, 120, 600, 130, "Arquivos com atenção", "Com atenção (só avisos)", 2100, casas=0)
cartao(pid, 1280, 120, 600, 130, "Arquivos reprovados", "Reprovados (voltam para a rede)", 2200, casas=0)
pv.container(pid, 40, 270, 1840, 400, {"visualType": "tableEx", "query": {"queryState": {"Values": {"projections": [
    pv.p_coluna("Validacao_Resumo", "Código", rotulo="Rede"), pv.p_coluna("Validacao_Resumo", "Arquivo"), pv.p_coluna("Validacao_Resumo", "Domingo"),
    pv.p_coluna("Validacao_Resumo", "Linhas"), pv.p_coluna("Validacao_Resumo", "Situação"), pv.p_coluna("Validacao_Resumo", "Erros"),
    pv.p_coluna("Validacao_Resumo", "Avisos")]}}, "sortDefinition": {"sort": [{"field": pv.campo_coluna("Validacao_Resumo", "Domingo"), "direction": "Descending"}]}},
    "objects": {"values": [{"properties": formato_celulas("", "Situação cor fundo", "Situação cor texto"),
                            "selector": {"data": CURINGA["data"], "metadata": "Validacao_Resumo.Situação"}}]}}, 3000, "Arquivos validados")
pv.container(pid, 40, 690, 1840, 350, {"visualType": "tableEx", "query": {"queryState": {"Values": {"projections": [
    pv.p_coluna("Validacao_Detalhe", "Código", rotulo="Rede"), pv.p_coluna("Validacao_Detalhe", "Arquivo"), pv.p_coluna("Validacao_Detalhe", "Gravidade"),
    pv.p_coluna("Validacao_Detalhe", "Assunto"), pv.p_coluna("Validacao_Detalhe", "Detalhe")]}}}}, 3100, "O que o relatório encontrou")
paginas.append((pid, "3. Validação (Thiago)", None))

# ================================================================ 4. Conferencia (Davi)
pid = pv.pagina("4. Conferência (Davi)")
cabecalho(pid, "Conferência do painel contra o relatório (Davi)", "A venda do painel tem de ser igual à soma dos arquivos aprovados no relatório, rede a rede. Diferença diferente de zero pede investigação.", 1000)
sl4 = semana_slicer(pid, 1100)
cartao(pid, 40, 130, 600, 140, "Vendas R$", "Venda no painel (R$)", 2000, casas=2, fonte=26)
cartao(pid, 660, 130, 600, 140, "Venda conferida (relatório)", "Soma dos aprovados no relatório (R$)", 2100, casas=2, fonte=26)
cartao(pid, 1280, 130, 600, 140, "Diferença painel x relatório", "Diferença (R$)", 2200, casas=2, fonte=26)
pv.container(pid, 40, 290, 1840, 750, {"visualType": "tableEx", "query": {"queryState": {"Values": {"projections": [
    pv.p_coluna("dim_Redes", "Rede", True), pv.p_medida("Vendas R$"), pv.p_medida("Venda conferida (relatório)"),
    pv.p_medida("Diferença painel x relatório"), pv.p_medida("Conferência texto")]}}},
    "objects": {"values": [{"properties": formato_celulas("", "Conferência cor fundo", "Conferência cor texto"),
                            "selector": {"data": CURINGA["data"], "metadata": "Medidas.Conferência texto"}}]}}, 3000, "Conferência por rede na semana")
paginas.append((pid, "4. Conferência (Davi)", None))

for pid, nome, inter in paginas:
    pv.escrever_pagina(pid, nome, inter)
pv.gravar_json(os.path.join(RP, "definition", "pages", "pages.json"), {
    "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json",
    "pageOrder": [p[0] for p in paginas], "activePageName": paginas[0][0]})
print("Relatorio gerado:", len(paginas), "paginas em", RP)
