"""Testa a tabela Dim_Semana (calendario de domingo a sabado) por DAX no modelo publicado (DEFINE TABLE, nada e gravado no modelo).
Le a definicao de Campanha-de-Vendas-Base-Nova/Dim_Semana.dax do vault."""
import os
import re
import sys

sys.path.insert(0, r"C:\intercron-cloud-pipeline\paineis\ferramentas")
from dax import rodar

ARQ = r"C:\Users\davih\Meu Drive\Mind\01-Projetos\Intercron\Campanha-de-Vendas-Base-Nova\Dim_Semana.dax"
txt = "\n".join(re.sub(r"\s*(//|--).*$", "", l) for l in open(ARQ, encoding="utf-8").read().splitlines())
expr = txt.split("Dim_Semana =", 1)[1].strip()
define = "DEFINE\n  TABLE Dim_Semana = " + expr + "\n"

consultas = [
    ("Semanas de 18/10/2026 a 10/01/2027 (cruzamentos de mes e de ano)",
     "EVALUATE FILTER(Dim_Semana, [Domingo] >= DATE(2026,10,18) && [Domingo] <= DATE(2027,1,10)) ORDER BY [Domingo]"),
    ("Semanas por mes (esperado 4 ou 5) e total por ano (52 ou 53), 2025 a 2027",
     "EVALUATE SUMMARIZE(Dim_Semana, [Ano], [Mês nº], \"semanas\", COUNTROWS(Dim_Semana)) ORDER BY [Ano], [Mês nº]"),
    ("Total de semanas por ano", "EVALUATE SUMMARIZE(Dim_Semana, [Ano], \"semanas\", COUNTROWS(Dim_Semana), \"ultima\", MAX([Semana do ano])) ORDER BY [Ano]"),
    ("Integridade: domingo sempre domingo, sabado sempre sabado, sem buracos, sem repetir semana",
     "EVALUATE ROW(\"linhas\", COUNTROWS(Dim_Semana), \"fora_domingo\", COUNTROWS(FILTER(Dim_Semana, WEEKDAY([Domingo],1) <> 1)), "
     "\"fora_sabado\", COUNTROWS(FILTER(Dim_Semana, WEEKDAY([Sábado],1) <> 7)), "
     "\"buracos\", COUNTROWS(Dim_Semana) - (INT((MAX(Dim_Semana[Domingo]) - MIN(Dim_Semana[Domingo]))/7) + 1), "
     "\"rotulos_repetidos\", COUNTROWS(Dim_Semana) - COUNTROWS(DISTINCT(SELECTCOLUMNS(Dim_Semana, \"s\", [Semana]))))"),
    ("Mesma semana do ano anterior (364 dias antes) deve cair em domingo: 08/11/2026",
     "EVALUATE ROW(\"domingo_atual\", DATE(2026,11,8), \"ano_anterior\", DATE(2026,11,8) - 364, \"dia_da_semana\", WEEKDAY(DATE(2026,11,8) - 364, 1))"),
]
for titulo, q in consultas:
    rows, err = rodar(define + q, 200)
    print("---", titulo)
    if rows is None:
        print("ERRO:", str(err)[:900]); continue
    for r in rows:
        print("  " + " | ".join(f"{k.split('[')[-1].rstrip(']')}={str(v)[:10] if 'T00:' in str(v) else v}" for k, v in r.items()))
