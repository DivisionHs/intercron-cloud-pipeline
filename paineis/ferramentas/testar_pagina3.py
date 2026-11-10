"""Testa as medidas de cor da pagina 3 no modelo publicado (DEFINE no proprio query). Periodo: setembro/2026 (202609)."""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp
import medidas_pagina3 as m3
import medidas_wireframe as mw
from dax import rodar

define = ("DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n  TABLE Tab_Comparativo = " + mw.TAB_COMPARATIVO
          + "\n  TABLE Tab_Faixas = " + m3.TAB_FAIXAS + "\n")
for nome, expr, fmt, pasta in mp.M + mw.W + m3.M3:
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"

P = "vw_gold_dim_produto"
F = "vw_gold_vendas_mensal"
D = "vw_gold_dim_periodo"
SET = f"{D}[ID_PERIODO] = 202609"
consultas = [
    ("Pareto por faixas de 5%: % do total, acumulado e cor (soma dos % deve dar 100%)",
     f"EVALUATE CALCULATETABLE(ADDCOLUMNS(VALUES(Tab_Faixas[Faixa]), \"pct\", [Faixa MP % do total], \"acum\", [Faixa MP % acumulado], \"cor\", [Faixa MP cor]), {SET}) ORDER BY [Faixa]"),
    ("Dicas do Pareto (3 primeiras faixas)",
     f"EVALUATE CALCULATETABLE(TOPN(3, ADDCOLUMNS(VALUES(Tab_Faixas[Faixa]), \"produtos\", [Dica faixa produtos], \"rs\", [Dica faixa faturamento]), [Faixa], ASC), {SET}) ORDER BY [Faixa]"),
    ("Dica da celula da matriz (2 produtos x 3 redes)",
     f"EVALUATE SUMMARIZECOLUMNS({P}[DS_PRODUTO_LONGO], {F}[DS_REDE], TOPN(2, FILTER(VALUES({P}[DS_PRODUTO_LONGO]), [Marca Própria] > 0), [Marca Própria], DESC), TOPN(3, FILTER(VALUES({F}[DS_REDE]), {F}[DS_REDE] <> \"CONCORRENTES\" && NOT ISBLANK({F}[DS_REDE])), {F}[DS_REDE], ASC), FILTER(VALUES({D}[ID_PERIODO]), {D}[ID_PERIODO] = 202609), \"dica\", [Dica célula matriz]) ORDER BY [DS_PRODUTO_LONGO], [DS_REDE]"),
    ("Soma dos % das 20 faixas", f"EVALUATE CALCULATETABLE(ROW(\"soma\", SUMX(VALUES(Tab_Faixas[Faixa]), [Faixa MP % do total])), {SET})"),
    ("Pareto: 30 maiores produtos MP, acumulado e cor (destacados = escuro)",
     f"EVALUATE CALCULATETABLE(TOPN(30, ADDCOLUMNS(VALUES({P}[DS_PRODUTO_LONGO]), \"mp\", [Marca Própria], \"rk\", [Ranking Produto MP], \"acum\", [Pareto % acumulado MP], \"cor\", [Pareto cor MP]), [mp], DESC), {SET}) ORDER BY [rk]"),
    ("Quantos dos 30 estao destacados (acum antes < 80%)",
     f"EVALUATE CALCULATETABLE(ROW(\"escuros\", COUNTROWS(FILTER(ADDCOLUMNS(TOPN(30, VALUES({P}[DS_PRODUTO_LONGO]), [Marca Própria], DESC), \"c\", [Pareto cor MP]), [c] = \"{m3.ESCURO}\"))), {SET})"),
    ("Matriz (contexto real, 3 maiores produtos x redes reais): vende, fundo e texto",
     f"EVALUATE SUMMARIZECOLUMNS({P}[DS_PRODUTO_LONGO], {F}[DS_REDE], TOPN(3, FILTER(VALUES({P}[DS_PRODUTO_LONGO]), [Marca Própria] > 0), [Marca Própria], DESC), FILTER(VALUES({F}[DS_REDE]), {F}[DS_REDE] <> \"CONCORRENTES\" && NOT ISBLANK({F}[DS_REDE])), FILTER(VALUES({D}[ID_PERIODO]), {D}[ID_PERIODO] = 202609), \"vende\", [Vende MP na matriz], \"fundo\", [Vende cor MP], \"texto\", [Vende cor texto MP]) ORDER BY [DS_PRODUTO_LONGO], [DS_REDE]"),
    ("Total da matriz (sem escopo): deve vir em branco",
     f"EVALUATE CALCULATETABLE(ROW(\"vende_total\", [Vende MP na matriz], \"cor_total\", [Vende cor MP]), {SET})"),
    ("Contagem de produtos MP com venda, lojas e oportunidades (sem filtro de rede)",
     f"EVALUATE CALCULATETABLE(ROW(\"prod_mp\", [Produtos MP com venda], \"lojas\", [Lojas], \"oport\", [Oportunidades abertas]), {SET})"),
]
for titulo, q in consultas:
    t0 = time.time()
    rows, err = rodar(define + q, 40)
    print(f"--- {titulo}  ({time.time() - t0:.1f} s)")
    if rows is None:
        print("ERRO:", str(err)[:900])
        continue
    for r in rows:
        print("  " + " | ".join(f"{k.split('[')[-1].rstrip(']')}={round(v, 4) if isinstance(v, float) else v}" for k, v in r.items()))
