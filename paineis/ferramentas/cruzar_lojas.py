"""Confere se o ID_PDV do IQVIA liga com a dim_loja da base nova do Campanha de Vendas (coluna id_pdv_assifarma). So leitura."""
import sys
import json

SP = r"C:\Users\davih\AppData\Local\Temp\claude\3a10cbcdf65ad112\cce75fb9-edd5-4910-af58-bb119872a044\scratchpad"
sys.path.insert(0, SP + r"\pylib")
sys.path.insert(0, r"C:\intercron-cloud-pipeline\paineis\ferramentas")
import openpyxl
import medidas_painel as mp
import medidas_wireframe as mw
from dax import rodar

# 1) IQVIA: ID_PDV com venda no acumulado 2026 e em 2025
define = ("DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n  TABLE Tab_Comparativo = " + mw.TAB_COMPARATIVO + "\n")
for nome, expr, fmt, pasta in mp.M + mw.W:
    if "Produto curto" in expr or "matriz" in nome.lower():
        continue
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"
q = define + """EVALUATE
VAR p26 = FILTER(ALL(vw_gold_dim_periodo[ID_PERIODO]), vw_gold_dim_periodo[ID_PERIODO] >= 202601 && vw_gold_dim_periodo[ID_PERIODO] <= 202609)
VAR p25 = FILTER(ALL(vw_gold_dim_periodo[ID_PERIODO]), vw_gold_dim_periodo[ID_PERIODO] >= 202501 && vw_gold_dim_periodo[ID_PERIODO] <= 202509)
RETURN FILTER(ADDCOLUMNS(VALUES(vw_gold_vendas_loja_mensal[ID_PDV]), "v26", CALCULATE([Venda Lojas (R$)], p26), "v25", CALCULATE([Venda Lojas (R$)], p25)), [v26] > 0 || [v25] > 0)
"""
rows, err = rodar(q, 5000)
if rows is None:
    print("ERRO IQVIA:", str(err)[:500]); sys.exit(1)
iq = {}
for r in rows:
    k = str(int(r["vw_gold_vendas_loja_mensal[ID_PDV]"]))
    iq[k] = (r.get("[v26]") or 0, r.get("[v25]") or 0)
print("IQVIA: lojas com venda em 2026 ou 2025:", len(iq), "| com venda em 2026:", sum(1 for v in iq.values() if v[0] > 0))

# 2) base nova: dim_loja
wb = openpyxl.load_workbook(r"G:\Meu Drive\Mind\01-Projetos\Intercron\Base-Nova-Build\BASE_REDES_CAMPANHAS.xlsx", read_only=True, data_only=True)
print("abas:", wb.sheetnames)
ws = wb["dim_loja"]
linhas = list(ws.iter_rows(values_only=True))
cab = [str(c) for c in linhas[0]]
print("colunas da dim_loja:", cab)
ip = cab.index("id_pdv_assifarma")
ir = cab.index("id_rede") if "id_rede" in cab else None
ic = cab.index("cnpj")
dl = {}
for l in linhas[1:]:
    v = l[ip]
    if v in (None, ""):
        continue
    try:
        k = str(int(float(str(v).strip())))
    except Exception:
        k = str(v).strip()
    dl.setdefault(k, []).append((l[ic], l[ir] if ir is not None else None))
print("dim_loja: linhas", len(linhas) - 1, "| com id_pdv_assifarma:", sum(len(v) for v in dl.values()), "| ids unicos:", len(dl), "| ids repetidos:", sum(1 for v in dl.values() if len(v) > 1))

# 3) cruzamento
com26 = {k: v for k, v in iq.items() if v[0] > 0}
achou = [k for k in com26 if k in dl]
nao = [k for k in com26 if k not in dl]
tot26 = sum(v[0] for v in com26.values())
print(f"Lojas IQVIA com venda em 2026: {len(com26)} | ligam com a dim_loja por id_pdv_assifarma: {len(achou)} ({len(achou)/len(com26)*100:.1f}%)")
print(f"Venda 2026 das ligadas: R$ {sum(com26[k][0] for k in achou)/1e6:,.1f} Mi de R$ {tot26/1e6:,.1f} Mi ({sum(com26[k][0] for k in achou)/tot26*100:.1f}%)")
print(f"Sem ligacao: {len(nao)} lojas, R$ {sum(com26[k][0] for k in nao)/1e6:,.1f} Mi")
top_nao = sorted(nao, key=lambda k: -com26[k][0])[:5]
print("5 maiores sem ligacao (codigo, R$ Mi 2026):", [(k, round(com26[k][0]/1e6, 1)) for k in top_nao])
so_dl = [k for k in dl if k not in iq]
print("Na dim_loja com id_pdv e SEM venda no IQVIA (2025 ou 2026):", len(so_dl))
print("Exemplo de ids IQVIA:", list(iq)[:5], "| exemplo de ids dim_loja:", list(dl)[:5])
