"""Testa as medidas do grafico de crescimento no modelo publicado: mes (set/26) e acumulado do ano."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp, medidas_wireframe as mw, medidas_crescimento as mc
from dax import rodar
define = "DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n  TABLE Tab_Comparativo = " + mw.TAB_COMPARATIVO + "\n"
for nome, expr, fmt, pasta in mp.M + mw.W + mc.C:
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"
D = "vw_gold_dim_periodo"
for titulo, filtro in [("Mes set/26 (esperado +6,83% / +10,80% / +11,00%)", f"{D}[ID_PERIODO] = 202609"),
                       ("Acumulado do ano 09/26 (esperado +10,07% / +14,13% / +18,13%)", f"{D}[DS_YTD] = \"YTD 09/26\"")]:
    rows, err = rodar(define + f"EVALUATE CALCULATETABLE(ADDCOLUMNS(VALUES(Tab_Comparativo[Item]), \"cresc\", [Crescimento vs ano anterior], \"cor\", [Crescimento cor]), {filtro}) ORDER BY [Item]", 10)
    print("---", titulo)
    if rows is None: print("ERRO:", str(err)[:900]); continue
    for r in rows: print("  " + " | ".join(f"{k.split('[')[-1].rstrip(']')}={round(v, 4) if isinstance(v, float) else v}" for k, v in r.items()))
rows, err = rodar(define + f"EVALUATE CALCULATETABLE(ADDCOLUMNS(VALUES(Tab_Comparativo[Item]), \"atual\", [Dica valor período], \"anterior\", [Dica valor ano anterior]), {D}[ID_PERIODO] = 202609) ORDER BY [Item]", 10)
print("--- Dicas do grafico (set/26)")
if rows is None: print("ERRO:", str(err)[:900])
else:
    for r in rows: print("  " + " | ".join(f"{k.split('[')[-1].rstrip(']')}={v}" for k, v in r.items()))
