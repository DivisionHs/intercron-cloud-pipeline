"""Testa as medidas do wireframe no modelo publicado (DEFINE no proprio query). Periodo: setembro/2026 (202609)."""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp
import medidas_wireframe as mw
from dax import rodar

define = ("DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n  TABLE Tab_Comparativo = " + mw.TAB_COMPARATIVO + "\n")
for nome, expr, fmt, pasta in mp.M + mw.W:
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"

P = "vw_gold_dim_produto"
F = "vw_gold_vendas_mensal"
D = "vw_gold_dim_periodo"
SET = f"{D}[ID_PERIODO] = 202609"
consultas = [
    ("Participacao por rede (soma deve dar 100%)",
     f"EVALUATE CALCULATETABLE(ADDCOLUMNS(FILTER(VALUES({F}[DS_REDE]), NOT ISBLANK({F}[DS_REDE])), \"p\", [Participação por rede], \"rs\", [Rede Assifarma], \"var_mes\", [Rede Assifarma % Var Mês Ant]), {SET}) ORDER BY [p] DESC"),
    ("Soma das participacoes", f"EVALUATE CALCULATETABLE(ROW(\"soma\", SUMX(VALUES({F}[DS_REDE]), [Participação por rede])), {SET})"),
    ("Indice (esperado 106,83 / 110,80 / 111,00)",
     f"EVALUATE CALCULATETABLE(ADDCOLUMNS(VALUES(Tab_Comparativo[Item]), \"base\", [Base 100], \"indice\", [Índice atual (ano anterior = 100)]), {SET})"),
    ("Produtos MP com venda e lojas", f"EVALUATE CALCULATETABLE(ROW(\"prod_mp\", [Produtos MP com venda], \"lojas\", [Lojas]), {SET})"),
    ("Oportunidades abertas (202609)", f"EVALUATE CALCULATETABLE(ROW(\"oport\", [Oportunidades abertas]), {SET})"),
    ("Top 5 laboratorios (mercado) com variacao e ranking",
     f"EVALUATE CALCULATETABLE(TOPN(5, ADDCOLUMNS(VALUES({P}[DS_LABORATORIO]), \"mercado\", [Mercado], \"var_ano\", [Mercado % Var Ano Ant], \"rk\", [Ranking Laboratório]), [mercado], DESC), {SET})"),
    ("Top 5 marcas exclusivas", f"EVALUATE CALCULATETABLE(TOPN(5, ADDCOLUMNS(VALUES({P}[DS_LABORATORIO]), \"me\", [Mercado ME], \"var\", [Mercado ME % Var Ano Ant], \"rk\", [Ranking ME]), [me], DESC), {SET})"),
    ("Pareto: 5 maiores produtos MP",
     f"EVALUATE CALCULATETABLE(TOPN(5, ADDCOLUMNS(VALUES({P}[DS_PRODUTO_LONGO]), \"mp\", [Marca Própria], \"rk\", [Ranking Produto MP], \"acum\", [Pareto % acumulado MP]), [mp], DESC), {SET})"),
    ("Venda de lojas por regiao",
     f"EVALUATE CALCULATETABLE(ADDCOLUMNS(VALUES(vw_gold_dim_geografia[DS_REGIAO]), \"lojas\", [Lojas], \"venda\", [Venda Lojas (R$)], \"por_loja\", [Venda por Loja (R$)]), {SET})"),
    ("Acumulado do ano (YTD 09/26): mercado e variacao (esperado +10,07%, rede +14,13%, MP +18,13% em R$ contra 2025)",
     f"EVALUATE CALCULATETABLE(ROW(\"mercado\", [Mercado], \"v_merc\", [Mercado % Var Ano Ant], \"v_rede\", [Rede Assifarma % Var Ano Ant], \"v_mp\", [Marca Própria % Var Ano Ant]), {D}[DS_YTD] = \"YTD 09/26\")"),
]
for titulo, q in consultas:
    t0 = time.time()
    rows, err = rodar(define + q, 20)
    print(f"--- {titulo}  ({time.time() - t0:.1f} s)")
    if rows is None:
        print("ERRO:", str(err)[:700])
        continue
    for r in rows:
        print("  " + " | ".join(f"{k.split('[')[-1].rstrip(']')}={round(v, 4) if isinstance(v, float) else v}" for k, v in r.items()))
