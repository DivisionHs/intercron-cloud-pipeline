"""Testa as medidas de setas, cores e oportunidades por rede (setembro/2026)."""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp
import medidas_wireframe as mw
import medidas_setas as ms
from dax import rodar

define = "DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n  TABLE Tab_Comparativo = " + mw.TAB_COMPARATIVO + "\n"
for nome, expr, fmt, pasta in mp.M + mw.W + ms.S:
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"
F, D = mp.F, mp.D
SET = f"{D}[ID_PERIODO] = 202609"
cols = ", ".join(f'"{n}", [{n}]' for n, *_ in ms.S if n != "Oportunidades por rede")
qs = [
    ("Setas e cores (mes 202609)", f"EVALUATE CALCULATETABLE(ROW({cols}), {SET})"),
    ("Oportunidades por rede (a soma deve dar 5402)",
     f"EVALUATE CALCULATETABLE(ADDCOLUMNS(FILTER(VALUES({F}[DS_REDE]), NOT ISBLANK({F}[DS_REDE])), \"oport\", [Oportunidades por rede]), {SET}) ORDER BY [oport] DESC"),
]
for t, q in qs:
    t0 = time.time()
    rows, err = rodar(define + q, 30)
    print(f"--- {t} ({time.time() - t0:.1f} s)")
    if rows is None:
        print("ERRO:", str(err)[:600])
        continue
    if "Setas" in t:
        for k, v in rows[0].items():
            print("  ", k.strip("[]"), "=", v)
    else:
        tot = 0
        for r in rows:
            v = r["[oport]"]
            tot += v or 0
            print("  ", r[f"{F}[DS_REDE]"], "=", v)
        print("   SOMA =", tot)
