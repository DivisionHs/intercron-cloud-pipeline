"""
Refaz a pagina '1. Visao geral (wireframe)' no layout do wireframe v0 (um cartao por bloco, com setas e cores, R$ nos valores,
canto inferior direito com oportunidades por rede) e acrescenta as medidas de setas, cores e oportunidades por rede.
Uso: py corrigir_pagina1.py [pasta_do_projeto]
"""
import json
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_setas as ms
import pbir_visuais as pv

RAIZ = sys.argv[1] if len(sys.argv) > 1 else r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
SM = os.path.join(RAIZ, "Painel-IQVIA.SemanticModel", "definition")
RP = os.path.join(RAIZ, "Painel-IQVIA.Report")
pv.iniciar(RP)
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

# ------------------------------------------------------------------ modelo
caminho = os.path.join(SM, "tables", "Medidas.tmdl")
t = open(caminho, encoding="utf-8").read()
assert "Oportunidades por rede" not in t, "as medidas de setas ja foram acrescentadas"
import re
padrao = re.compile(r"\t\tformatString: #,0\.00\n(\t\tdisplayFolder: 2 Valor selecionado\n(?:\t\tlineageTag: [^\n]+\n)?)")
t, n = padrao.subn(lambda m: m.group(1) + f"\t\tformatStringDefinition = {ms.FORMATO_DINAMICO}\n", t)
assert n == 3, f"esperava 3 medidas de valor selecionado, achei {n}"
marca = "\n\tpartition Medidas"
assert marca in t
bloco = ""
for nome, expr, fmt, pasta in ms.S:
    bloco += f"\n\tmeasure '{nome}' = {expr}\n" + (f"\t\tformatString: {fmt}\n" if fmt else "") + f"\t\tdisplayFolder: {pasta}\n"
t = t.replace(marca, bloco + marca, 1)
open(caminho, "w", encoding="utf-8", newline="\n").write(t)

# ------------------------------------------------------------------ pagina 1
pages = os.path.join(RP, "definition", "pages")
ids = {}
for nome in os.listdir(pages):
    pj = os.path.join(pages, nome, "page.json")
    if os.path.isfile(pj):
        ids[json.load(open(pj, encoding="utf-8"))["displayName"]] = nome
pid = ids["1. Visão geral (wireframe)"]
pid3 = ids["3. Produtos e oportunidades"]
shutil.rmtree(os.path.join(pages, pid))

DP, FM, PR = "vw_gold_dim_periodo", "vw_gold_vendas_mensal", "vw_gold_dim_produto"
z = 0
pv.texto(pid, 40, 10, 760, 70, "1. Visão geral", 26, z := z + 1000, True)
s1 = pv.segmentador(pid, 820, 10, 200, 70, DP, "DS_YTD", "Acumulado do ano", z := z + 1000, unico=True, sync="YTD")
s2 = pv.segmentador(pid, 1040, 10, 200, 70, DP, "DS_MES_ANO", "Mês", z := z + 1000, unico=True, padrao="Set/26", sync="Mes")
s3 = pv.segmentador(pid, 1260, 10, 200, 70, DP, "DS_MAT", "12 meses móveis", z := z + 1000, unico=True, sync="MAT")
pv.segmentador(pid, 1480, 10, 200, 70, "Tab_Medidas", "Tipo", "Valor", z := z + 1000, unico=True, sync="Valor")
filtros8 = [(FM, "DS_REDE", "Rede"), (PR, "CATEGORIA", "Categoria"), (FM, "DS_BANDEIRA", "Loja ou bandeira"),
            (PR, "DS_MARCA", "Marca"), (PR, "DS_LABORATORIO", "Laboratório"), (PR, "DS_PRODUTO_LONGO", "Produto"),
            (PR, "FL_MARCA_EXCLUSIVA", "Marca exclusiva"), (FM, "DS_REGIAO", "Região")]
for i, (tab, col, nome) in enumerate(filtros8):
    pv.segmentador(pid, 40 + i * 232, 90, 225, 65, tab, col, nome, z := z + 1000)

# cinco blocos: um cartao cada (titulo, valor grande e duas linhas de variacao com seta e cor)
blocos = [("Mercado total", "Mercado"), ("Rede Assifarma", "Rede Assifarma"), ("Marca própria", "Marca Própria"),
          ("Share MP na rede", "% Share MP"), ("Rede no mercado", "% Share Assifarma")]
for i, (titulo, m) in enumerate(blocos):
    x = 40 + i * 372
    pv.fundo_bloco(pid, x, 165, 360, 190, z := z + 1000)
    pv.cartao_bloco(pid, x, 165, 360, 112, m, titulo, z := z + 1000, fonte=30)
    pv.cartao_seta(pid, x + 8, 282, 344, 34, f"{m} Seta Mês", f"{m} Cor Mês", z := z + 1000)
    pv.cartao_seta(pid, x + 8, 318, 344, 34, f"{m} Seta Ano", f"{m} Cor Ano", z := z + 1000)

l1 = pv.linha(pid, 40, 372, 600, 300, ["Rede Assifarma", "Rede Assifarma Ano Ant"], "Evolução mensal: Rede Assifarma (linha 2 = ano anterior)", z := z + 1000)
l2 = pv.linha(pid, 660, 372, 600, 300, ["Marca Própria", "Marca Própria Ano Ant"], "Evolução mensal: Marca própria (linha 2 = ano anterior)", z := z + 1000)
pv.barra(pid, 1280, 372, 600, 300, FM, "DS_REDE", "Participação por rede", "Participação por rede (dentro da Rede Assifarma)", z := z + 1000)

# linha de baixo: indice contra o mercado (esquerda) e oportunidades por rede (direita)
pv.barra(pid, 40, 688, 900, 322, "Tab_Comparativo", "Item", ["Base 100", "Índice atual (ano anterior = 100)"],
         "Rede e marca própria contra o mercado (índice: mesmo período do ano anterior = 100)", z := z + 1000, vertical=True)
pv.fundo_bloco(pid, 960, 688, 300, 322, z := z + 1000)
pv.cartao_bloco(pid, 960, 688, 300, 150, "Oportunidades abertas", "Oportunidades abertas", z := z + 1000, fonte=36)
pv.texto(pid, 968, 842, 284, 100, "Combinações de produto da marca própria e rede em que a rede ainda não vende o produto.", 12, z := z + 1000)
botao = pv.container(pid, 968, 950, 284, 52, {"visualType": "textbox", "objects": {"general": [{"properties": {"paragraphs": [
    {"textRuns": [{"value": "Abrir página 3: Produtos e oportunidades  →", "textStyle": {"fontSize": "12pt", "fontWeight": "bold"}}]}]}}]}},
    z := z + 1000, link=pid3)
pv.barra(pid, 1280, 688, 600, 322, FM, "DS_REDE", "Oportunidades por rede", "Oportunidades por rede (produtos da marca própria que a rede não vende)", z := z + 1000)
pv.texto(pid, 40, 1025, 1840, 40, "Os gráficos de evolução ignoram os seletores de período (mostram os 25 meses do modelo). "
         "Use um seletor de período por vez: acumulado do ano, mês ou 12 meses móveis.", 11, z := z + 1000)

ints = [(s, g) for s in (s1, s2, s3) for g in (l1, l2)]
pv.escrever_pagina(pid, "1. Visão geral (wireframe)", ints)
print("Pagina 1 refeita:", pid, "| medidas novas:", len(ms.S), "| link para a pagina 3:", pid3)
