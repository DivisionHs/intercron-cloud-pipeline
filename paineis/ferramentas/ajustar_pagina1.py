"""
Ajustes pontuais da pagina '1. Visao geral (wireframe)', editando os arquivos no lugar (sem regerar a pagina):
 1) cartoes de variacao dos 5 blocos na geometria que o Davi acertou a mao no Desktop (04/11, 21h30): "vs mes anterior" y=260,1 h=50,5; "vs ano anterior" y=310,5 h=45,3; cartao principal h=107;
 2) grafico 'Participacao por rede' sem a barra '(Em branco)' (filtro: rede diferente de vazio);
 3) caixa do titulo sem borda;
 4) os 8 filtros com altura 72 (o rotulo 'Marca' ficava cortado).
Uso: py ajustar_pagina1.py [pasta_do_projeto]   (Power BI Desktop FECHADO)
"""
import glob
import io
import json
import os
import secrets
import sys

RAIZ = sys.argv[1] if len(sys.argv) > 1 else r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"
PAG = os.path.join(RAIZ, "Painel-IQVIA.Report", "definition", "pages")
sys.stdout.reconfigure(encoding="utf-8")

# localiza a pagina pelo nome
pagina = None
for p in os.listdir(PAG):
    pj = os.path.join(PAG, p, "page.json")
    if os.path.isfile(pj) and json.load(io.open(pj, encoding="utf-8"))["displayName"] == "1. Visão geral (wireframe)":
        pagina = os.path.join(PAG, p)
assert pagina, "pagina nao encontrada"

MEDIDAS_PRINCIPAIS = {"Mercado", "Rede Assifarma", "Marca Própria", "% Share MP", "% Share Assifarma"}
contagem = {"seta": 0, "principal": 0, "slicer": 0, "titulo": 0, "participacao": 0}


def gravar(caminho, d):
    io.open(caminho, "w", encoding="utf-8", newline="\n").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")


for f in glob.glob(os.path.join(pagina, "visuals", "*", "visual.json")):
    d = json.load(io.open(f, encoding="utf-8"))
    v, pos = d["visual"], d["position"]
    nomes = [pr["nativeQueryRef"] for dados in v.get("query", {}).get("queryState", {}).values() for pr in dados.get("projections", [])]
    primeiro = nomes[0] if nomes else ""
    mudou = False
    if v["visualType"] == "card" and primeiro.endswith(" Seta Mês"):
        pos["y"], pos["height"] = 260.1, 50.5
        contagem["seta"] += 1
        mudou = True
    elif v["visualType"] == "card" and primeiro.endswith(" Seta Ano"):
        pos["y"], pos["height"] = 310.5, 45.3
        contagem["seta"] += 1
        mudou = True
    elif v["visualType"] == "card" and primeiro in MEDIDAS_PRINCIPAIS and pos["y"] == 165:
        pos["height"] = 107
        contagem["principal"] += 1
        mudou = True
    elif v["visualType"] == "slicer" and pos["y"] == 90:
        pos["height"] = 72
        contagem["slicer"] += 1
        mudou = True
    elif v["visualType"] == "textbox" and pos["y"] == 10 and pos["x"] == 40:
        voc = v.setdefault("visualContainerObjects", {})
        voc["background"] = [{"properties": {"show": {"expr": {"Literal": {"Value": "false"}}}}}]
        voc["border"] = [{"properties": {"show": {"expr": {"Literal": {"Value": "false"}}}}}]
        contagem["titulo"] += 1
        mudou = True
    elif v["visualType"] == "clusteredBarChart" and "Participação por rede" in nomes:
        col = {"Column": {"Expression": {"SourceRef": {"Entity": "vw_gold_vendas_mensal"}}, "Property": "DS_REDE"}}
        d["filterConfig"] = {"filters": [{"name": secrets.token_hex(10), "field": col, "type": "Categorical", "filter": {
            "Version": 2, "From": [{"Name": "v", "Entity": "vw_gold_vendas_mensal", "Type": 0}],
            "Where": [{"Condition": {"Not": {"Expression": {"In": {"Expressions": [
                {"Column": {"Expression": {"SourceRef": {"Source": "v"}}, "Property": "DS_REDE"}}], "Values": [[{"Literal": {"Value": "null"}}]]}}}}}]}}]}
        contagem["participacao"] += 1
        mudou = True
    if mudou:
        gravar(f, d)
print("alterados:", contagem)
assert contagem == {"seta": 10, "principal": 5, "slicer": 8, "titulo": 1, "participacao": 1}, "contagem inesperada"
