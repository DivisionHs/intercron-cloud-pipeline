"""
Acrescenta ao projeto PBIP existente (sem regerar nada): medidas do wireframe, tabela Tab_Comparativo e as paginas
1 a 5 do wireframe v0. Mantem 'Visão geral' e 'Evolução mensal' como estao.
Uso: py adicionar_paginas_wireframe.py [pasta_do_projeto]
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_wireframe as mw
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
assert "'Participação por rede'" not in t, "as medidas do wireframe ja foram acrescentadas"
marca = "\n\tpartition Medidas"
assert marca in t, "particao da tabela Medidas nao encontrada"
bloco = ""
for nome, expr, fmt, pasta in mw.W:
    bloco += f"\n\tmeasure '{nome}' = {expr}\n\t\tformatString: {fmt}\n\t\tdisplayFolder: {pasta}\n"
t = t.replace(marca, bloco + marca, 1)
open(caminho, "w", encoding="utf-8", newline="\n").write(t)

open(os.path.join(SM, "tables", "Tab_Comparativo.tmdl"), "w", encoding="utf-8", newline="\n").write(
    "table Tab_Comparativo\n\n"
    "\tcolumn Item\n\t\tdataType: string\n\t\tsummarizeBy: none\n\t\tsortByColumn: Ordem\n\t\tsourceColumn: [Item]\n\n"
    "\tcolumn Ordem\n\t\tdataType: int64\n\t\tformatString: 0\n\t\tsummarizeBy: none\n\t\tsourceColumn: [Ordem]\n\n"
    f"\tpartition Tab_Comparativo = calculated\n\t\tmode: import\n\t\tsource = {mw.TAB_COMPARATIVO}\n")
mt = os.path.join(SM, "model.tmdl")
m = open(mt, encoding="utf-8").read()
if "ref table Tab_Comparativo" not in m:
    m = m.replace("ref table Tab_Medidas\n", "ref table Tab_Medidas\nref table Tab_Comparativo\n", 1)
    m = m.replace('"Tab_Medidas"', '"Tab_Medidas","Tab_Comparativo"', 1) if '"Tab_Medidas"' in m else m
    open(mt, "w", encoding="utf-8", newline="\n").write(m)

# ------------------------------------------------------------------ paginas
DP, FM, PR, GE, LJ = "vw_gold_dim_periodo", "vw_gold_vendas_mensal", "vw_gold_dim_produto", "vw_gold_dim_geografia", "vw_gold_vendas_loja_mensal"
ids = {}


def cabecalho(pid, titulo, z0=0):
    """Titulo e os 4 controles de periodo/valor (sincronizados entre as paginas novas). Devolve (z, nomes dos seletores de periodo)."""
    z = z0
    pv.texto(pid, 40, 10, 760, 70, titulo, 26, z := z + 1000, True)
    s1 = pv.segmentador(pid, 820, 10, 200, 70, DP, "DS_YTD", "Acumulado do ano", z := z + 1000, unico=True, sync="YTD")
    s2 = pv.segmentador(pid, 1040, 10, 200, 70, DP, "DS_MES_ANO", "Mês", z := z + 1000, unico=True, padrao="Set/26", sync="Mes")
    s3 = pv.segmentador(pid, 1260, 10, 200, 70, DP, "DS_MAT", "12 meses móveis", z := z + 1000, unico=True, sync="MAT")
    pv.segmentador(pid, 1480, 10, 200, 70, "Tab_Medidas", "Tipo", "Valor", z := z + 1000, unico=True, sync="Valor")
    return z, [s1, s2, s3]


# ---- 1. Visao geral (wireframe)
pid = pv.pagina("")
ids["p1"] = (pid, "1. Visão geral (wireframe)")
z, per = cabecalho(pid, "1. Visão geral")
filtros8 = [(FM, "DS_REDE", "Rede"), (PR, "CATEGORIA", "Categoria"), (FM, "DS_BANDEIRA", "Loja ou bandeira"),
            (PR, "DS_MARCA", "Marca"), (PR, "DS_LABORATORIO", "Laboratório"), (PR, "DS_PRODUTO_LONGO", "Produto"),
            (PR, "FL_MARCA_EXCLUSIVA", "Marca exclusiva"), (FM, "DS_REGIAO", "Região")]
for i, (tab, col, nome) in enumerate(filtros8):
    pv.segmentador(pid, 40 + i * 232, 90, 225, 65, tab, col, nome, z := z + 1000)
blocos = [("Mercado total", "Mercado", "Mercado % Var Mês Ant", "Mercado % Var Ano Ant", "vs mês anterior", "vs ano anterior"),
          ("Rede Assifarma", "Rede Assifarma", "Rede Assifarma % Var Mês Ant", "Rede Assifarma % Var Ano Ant", "vs mês anterior", "vs ano anterior"),
          ("Marca própria", "Marca Própria", "Marca Própria % Var Mês Ant", "Marca Própria % Var Ano Ant", "vs mês anterior", "vs ano anterior"),
          ("Share MP na rede", "% Share MP", "% Share MP Dif p.p. Mês Ant", "% Share MP Dif p.p. Ano Ant", "p.p. vs mês anterior", "p.p. vs ano anterior"),
          ("Rede no mercado", "% Share Assifarma", "% Share Assifarma Dif p.p. Mês Ant", "% Share Assifarma Dif p.p. Ano Ant", "p.p. vs mês anterior", "p.p. vs ano anterior")]
for i, (tit, m, mm, ma, t1, t2) in enumerate(blocos):
    x = 40 + i * 372
    pv.cartao(pid, x, 165, 360, 115, m, tit, z := z + 1000, True)
    pv.cartao(pid, x, 290, 174, 80, mm, t1, z := z + 1000)
    pv.cartao(pid, x + 186, 290, 174, 80, ma, t2, z := z + 1000)
l1 = pv.linha(pid, 40, 385, 600, 300, ["Rede Assifarma", "Rede Assifarma Ano Ant"], "Evolução mensal: Rede Assifarma (linha 2 = ano anterior)", z := z + 1000)
l2 = pv.linha(pid, 660, 385, 600, 300, ["Marca Própria", "Marca Própria Ano Ant"], "Evolução mensal: Marca própria (linha 2 = ano anterior)", z := z + 1000)
pv.barra(pid, 1280, 385, 600, 300, FM, "DS_REDE", "Participação por rede", "Participação por rede (dentro da Rede Assifarma)", z := z + 1000)
pv.barra(pid, 40, 700, 900, 310, "Tab_Comparativo", "Item", ["Base 100", "Índice atual (ano anterior = 100)"],
         "Rede e marca própria contra o mercado (índice: mesmo período do ano anterior = 100)", z := z + 1000, vertical=True)
pv.cartao(pid, 960, 700, 420, 150, "Oportunidades abertas", "Oportunidades por rede", z := z + 1000, True)
pv.texto(pid, 960, 860, 920, 70, "Produtos da marca própria que a rede ainda não vende. Detalhe na página 3: Produtos e oportunidades.", 12, z := z + 1000)
pv.texto(pid, 40, 1025, 1840, 40, "Os gráficos de evolução ignoram os seletores de período (mostram os 25 meses do modelo). "
         "Use um seletor de período por vez: acumulado do ano, mês ou 12 meses móveis.", 11, z := z + 1000)
ints = [(s, g) for s in per for g in (l1, l2)]
ids["p1_int"] = ints

# ---- 2. Mercado
pid2 = pv.pagina("")
ids["p2"] = (pid2, "2. Mercado")
z, _ = cabecalho(pid2, "2. Mercado")
pv.tabela(pid2, 40, 100, 900, 460, [(PR, "CATEGORIA")], ["Mercado", "Mercado % Var Ano Ant", "Rede Assifarma", "% Share Assifarma"],
          "Categorias e crescimento", z := z + 1000)
pv.barra(pid2, 960, 100, 920, 460, PR, "DS_LABORATORIO", "Mercado", "Laboratórios: 15 maiores do mercado", z := z + 1000,
         filtros=pv.filtro_ranking("Ranking Laboratório", 15))
pv.tabela(pid2, 40, 580, 900, 440, [(PR, "DS_LABORATORIO"), (PR, "DS_MARCA")], ["Mercado", "Mercado % Var Ano Ant", "Ranking Laboratório"],
          "Laboratórios e marcas (50 maiores laboratórios)", z := z + 1000, filtros=pv.filtro_ranking("Ranking Laboratório", 50))
pv.barra(pid2, 960, 580, 920, 440, PR, "CATEGORIA", "% Share Assifarma", "Share da rede por categoria (15 maiores categorias)", z := z + 1000,
         filtros=pv.filtro_ranking("Ranking Categoria", 15))

# ---- 3. Produtos e oportunidades
pid3 = pv.pagina("")
ids["p3"] = (pid3, "3. Produtos e oportunidades")
z, _ = cabecalho(pid3, "3. Produtos e oportunidades")
pv.cartao(pid3, 40, 100, 600, 130, "Produtos MP com venda", "Produtos da marca própria com venda", z := z + 1000, True)
pv.cartao(pid3, 660, 100, 600, 130, "Lojas", "Lojas da rede com venda", z := z + 1000, True)
pv.cartao(pid3, 1280, 100, 600, 130, "Oportunidades abertas", "Oportunidades abertas (produto MP x rede)", z := z + 1000, True)
pv.combo(pid3, 40, 250, 930, 770, PR, "DS_PRODUTO_LONGO", "Marca Própria", "Pareto % acumulado MP",
         "Pareto 80/20: 30 maiores produtos da marca própria (linha = % acumulado)", z := z + 1000,
         filtros=pv.filtro_ranking("Ranking Produto MP", 30))
pv.matriz(pid3, 990, 250, 890, 770, [(PR, "DS_PRODUTO_LONGO")], [(FM, "DS_REDE")], "Vende o produto MP (1 = sim)",
          "Oportunidades: produto x rede (1 = a rede vende, 0 = oportunidade)", z := z + 1000,
          filtros=pv.filtro_ranking("Ranking Produto MP", 30))

# ---- 4. Redes e marca exclusiva
pid4 = pv.pagina("")
ids["p4"] = (pid4, "4. Redes e marca exclusiva")
z, _ = cabecalho(pid4, "4. Redes e marca exclusiva")
pv.barra(pid4, 40, 100, 900, 440, FM, "DS_REDE", "Participação por rede", "Participação por rede", z := z + 1000)
pv.barra(pid4, 960, 100, 920, 440, PR, "DS_LABORATORIO", "Mercado ME", "Top marcas exclusivas (10 maiores)", z := z + 1000,
         filtros=pv.filtro_ranking("Ranking ME", 10))
pv.tabela(pid4, 40, 560, 900, 460, [(PR, "FORNECEDOR_MARCA_EXCLUSIVA")], ["Mercado ME", "Mercado ME % Var Ano Ant"],
          "Fornecedores de marca exclusiva", z := z + 1000)
pv.matriz(pid4, 960, 560, 920, 460, [(DP, "CD_ANO")], [(DP, "DS_SEMESTRE")], "Marca Própria",
          "Comparativo de semestre: marca própria", z := z + 1000)

# ---- 5. Lojas
pid5 = pv.pagina("")
ids["p5"] = (pid5, "5. Lojas")
z, _ = cabecalho(pid5, "5. Lojas")
pv.cartao(pid5, 40, 100, 600, 130, "Lojas", "Lojas da rede com venda", z := z + 1000, True)
pv.cartao(pid5, 660, 100, 600, 130, "Venda Lojas (R$)", "Venda das lojas", z := z + 1000, True)
pv.cartao(pid5, 1280, 100, 600, 130, "Venda por Loja (R$)", "Venda por loja", z := z + 1000, True)
pv.tabela(pid5, 40, 250, 1100, 770, [(GE, "DS_REGIAO"), (GE, "DS_ESTADO")], ["Lojas", "Venda Lojas (R$)", "Venda por Loja (R$)"],
          "Leitura por região e estado", z := z + 1000)
pv.texto(pid5, 1160, 250, 720, 300, "Ainda não é possível mostrar: top lojas por bandeira e SKU em lojas sem venda. "
         "O modelo só tem o código da loja; falta a dimensão de lojas (vw_gold_dim_pdv) para nome, bandeira e rede da loja.", 14, z := z + 1000)

# ------------------------------------------------------------------ registra as paginas
for chave in ("p1", "p2", "p3", "p4", "p5"):
    pid_, nome_ = ids[chave]
    pv.escrever_pagina(pid_, nome_, ids["p1_int"] if chave == "p1" else None)
pj = os.path.join(RP, "definition", "pages", "pages.json")
d = json.load(open(pj, encoding="utf-8"))
d["pageOrder"] += [ids[k][0] for k in ("p1", "p2", "p3", "p4", "p5")]
pv.gravar_json(pj, d)
print("Paginas acrescentadas; ordem:", len(d["pageOrder"]), "| medidas novas:", len(mw.W))
