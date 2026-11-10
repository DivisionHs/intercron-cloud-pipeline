"""
Restaura a pagina 3 como o Desktop a salvou (ajustes manuais do Davi: larguras das colunas da matriz, rotulos da linha do Pareto desligados,
rodapes redimensionados, filtro padrao do seletor de valor) e acrescenta SO as dicas de ferramenta, sem refazer a pagina.
Desktop FECHADO ao rodar.  Uso: py restaurar_pagina3_e_acrescentar_dicas.py [revisao_git_com_os_ajustes]
Motivo: refazer_pagina3.py apaga e recria a pagina; so serve para o primeiro desenho. Depois que o Davi ajusta no Desktop, a pagina
passa a ser dele e qualquer mudanca nossa deve ser feita no lugar (editando o JSON existente).
"""
import json
import os
import subprocess
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pbir_visuais as pv

REV = sys.argv[1] if len(sys.argv) > 1 else "297ed12"
GIT = r"C:\intercron-cloud-pipeline"
PAGINA_REL = "paineis/painel-iqvia/Painel-IQVIA.Report/definition/pages/ad6c00f129584d650dbe"
RP = os.path.join(GIT, "paineis", "painel-iqvia", "Painel-IQVIA.Report")
pv.iniciar(RP)
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

pasta = os.path.join(GIT, *PAGINA_REL.split("/"))
shutil.rmtree(pasta)
subprocess.run(["git", "checkout", REV, "--", PAGINA_REL], cwd=GIT, check=True)
print("Pagina 3 restaurada de", REV)

vis = os.path.join(pasta, "visuals")
por_tipo = {}
for n in os.listdir(vis):
    j = json.load(open(os.path.join(vis, n, "visual.json"), encoding="utf-8"))
    por_tipo.setdefault(j["visual"]["visualType"], []).append((n, j))
assert len(por_tipo["lineClusteredColumnComboChart"]) == 1 and len(por_tipo["pivotTable"]) == 1

# Pareto: dicas com a quantidade de produtos e o R$ da faixa
n, j = por_tipo["lineClusteredColumnComboChart"][0]
j["visual"]["query"]["queryState"]["Tooltips"] = {"projections": [
    pv.proj(pv.campo_medida("Dica faixa produtos"), "Medidas", "Dica faixa produtos", False, "Produtos"),
    pv.proj(pv.campo_medida("Dica faixa faturamento"), "Medidas", "Dica faixa faturamento", False, "Faturamento da faixa")]}
pv.gravar_json(os.path.join(vis, n, "visual.json"), j)

# Matriz: dica com o R$ da celula (o Davi tinha desligado a dica padrao; liga de novo com o campo proprio)
n, j = por_tipo["pivotTable"][0]
j["visual"]["query"]["queryState"]["Tooltips"] = {"projections": [
    pv.proj(pv.campo_medida("Dica célula matriz"), "Medidas", "Dica célula matriz", False, "Faturamento do produto na rede")]}
j["visual"].setdefault("visualContainerObjects", {})["visualTooltip"] = [{"properties": {"show": pv.lit("true")}}]
pv.gravar_json(os.path.join(vis, n, "visual.json"), j)

# linha "como ler" sob o titulo (so se ainda nao existir)
FRASE = "Passe o mouse sobre uma coluna do Pareto ou sobre uma célula da matriz para ver os valores."
if not any(FRASE in open(os.path.join(vis, n, "visual.json"), encoding="utf-8").read() for n in os.listdir(vis)):
    pv.texto(os.path.basename(pasta), 40, 56, 760, 28, FRASE, 12, 60000)
    print("Linha 'como ler' criada")
print("Dicas acrescentadas ao Pareto e a matriz; ajustes manuais mantidos.")
