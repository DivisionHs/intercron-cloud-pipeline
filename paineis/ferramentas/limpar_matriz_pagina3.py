"""
Limpa a matriz da pagina 3 NO LUGAR (sem refazer a pagina, preserva os ajustes do Davi):
  1) coluna calculada 'Produto curto' em vw_gold_dim_produto (regra em nomes_curtos.py);
  2) as medidas da celula passam a olhar o 'Produto curto' (ISINSCOPE) e a medida de celula usa formato ';;;' (sem o numero 1/0);
  3) a matriz usa 'Produto curto' nas linhas; dica de ferramenta ganha o nome completo; titulo e rodape sem '(1)/(0)'.
Desktop FECHADO ao rodar.  Uso: py limpar_matriz_pagina3.py
"""
import json
import os
import sys
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nomes_curtos as nc
import pbir_visuais as pv

RAIZ = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
SM = os.path.join(RAIZ, "Painel-IQVIA.SemanticModel", "definition", "tables")
RP = os.path.join(RAIZ, "Painel-IQVIA.Report")
pv.iniciar(RP)
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

# 1) coluna calculada
arq = os.path.join(SM, "vw_gold_dim_produto.tmdl")
t = open(arq, encoding="utf-8").read()
if "column 'Produto curto'" not in t:
    marca = "\tpartition vw_gold_dim_produto = m"
    assert t.count(marca) == 1
    col = (f"\tcolumn 'Produto curto' = {nc.expr_curto()}\n\t\tdataType: string\n\t\tlineageTag: {uuid.uuid4()}\n\t\tsummarizeBy: none\n\n")
    t = t.replace(marca, col + marca)
    open(arq, "w", encoding="utf-8", newline="\n").write(t)
    print("Coluna 'Produto curto' criada")

# 2) medidas da celula
arq = os.path.join(SM, "Medidas.tmdl")
t = open(arq, encoding="utf-8").read()
antigo = "ISINSCOPE(vw_gold_dim_produto[DS_PRODUTO_LONGO])"
novo = "ISINSCOPE(vw_gold_dim_produto[Produto curto])"
linhas = t.split("\n")
for i, l in enumerate(linhas):
    if l.startswith("\tmeasure 'Vende MP na matriz'") or l.startswith("\tmeasure 'Dica célula matriz'"):
        linhas[i] = l.replace(antigo, novo)
        if "Vende MP na matriz" in l:
            assert linhas[i + 1].strip().startswith("formatString:"), linhas[i + 1]
            linhas[i + 1] = "\t\tformatString: ;;;"
open(arq, "w", encoding="utf-8", newline="\n").write("\n".join(linhas))
print("Medidas da celula atualizadas:", "\n".join(linhas).count(novo), "ocorrencias (esperado 2)")

# 3) visuais da pagina 3
pages = os.path.join(RP, "definition", "pages")
pid = [n for n in os.listdir(pages) if os.path.isfile(os.path.join(pages, n, "page.json"))
       and json.load(open(os.path.join(pages, n, "page.json"), encoding="utf-8"))["displayName"] == "3. Produtos e oportunidades"][0]
vis = os.path.join(pages, pid, "visuals")
for n in os.listdir(vis):
    f = os.path.join(vis, n, "visual.json")
    j = json.load(open(f, encoding="utf-8"))
    v = j["visual"]
    if v["visualType"] == "pivotTable":
        v["query"]["queryState"]["Rows"]["projections"] = [pv.p_coluna("vw_gold_dim_produto", "Produto curto", True, "Produto")]
        for cw in v["objects"]["columnWidth"]:
            if cw.get("selector", {}).get("metadata") == "vw_gold_dim_produto.DS_PRODUTO_LONGO":
                cw["selector"]["metadata"] = "vw_gold_dim_produto.Produto curto"
                cw["properties"]["value"] = pv.lit("260D")
        v["query"]["queryState"]["Tooltips"]["projections"].insert(0, pv.p_coluna("vw_gold_dim_produto", "DS_PRODUTO_LONGO", False, "Produto completo"))
        titulo = v["visualContainerObjects"]["title"][0]["properties"]["text"]["expr"]["Literal"]
        titulo["Value"] = "'Oportunidades: 20 maiores produtos da marca própria x rede (azul escuro: a rede vende; azul claro: oportunidade)'"
        pv.gravar_json(f, j)
        print("Matriz atualizada:", n)
    elif v["visualType"] == "textbox":
        s = json.dumps(j, ensure_ascii=False)
        if "Azul escuro (1)" in s:
            s = s.replace("Azul escuro (1):", "Azul escuro:").replace("Azul claro (0):", "Azul claro:")
            pv.gravar_json(f, json.loads(s))
            print("Rodape da matriz atualizado:", n)
