"""
ranking_fornecedor_campanhas.py
Objetivo : ranking de crescimento por fornecedor (laboratorio do IQVIA) usando a
           venda das redes da base de campanhas (jan a ago/2026 x jan a ago/2025).
Entradas : ean_campanhas_jan_ago.csv (venda por EAN, gerado da BASE_CAMPANHAS) e
           ean_laboratorio_iqvia.csv (export do SQL cruzar_ean_campanhas_com_iqvia.sql),
           as duas na pasta 01-Projetos/Intercron do vault.
Saida    : ranking_fornecedor_campanhas.csv na mesma pasta, e resumo na tela.
Rodar    : py -3.12 -I ranking_fornecedor_campanhas.py [laboratorio|corporacao|marca]
"""
import csv
import sys
from collections import defaultdict

PASTA = r"C:\Users\davih\Meu Drive\Mind\01-Projetos\Intercron"
CAMPO = {"laboratorio": "DS_LABORATORIO", "corporacao": "DS_CORPORACAO", "marca": "DS_MARCA"}
nivel = sys.argv[1] if len(sys.argv) > 1 else "laboratorio"
coluna = CAMPO[nivel]


def abrir(nome):
    with open(f"{PASTA}\\{nome}", encoding="utf-8-sig", newline="") as f:
        amostra = f.read(2048)
        f.seek(0)
        sep = ";" if amostra.count(";") > amostra.count(",") else ","
        return list(csv.DictReader(f, delimiter=sep))


def numero(x):
    return float(str(x).replace(",", ".")) if x not in (None, "") else 0.0


vendas = {r["EAN"].lstrip("0"): r for r in abrir("ean_campanhas_jan_ago.csv")}
iqvia = defaultdict(set)
for r in abrir("ean_laboratorio_iqvia.csv"):
    iqvia[r["EAN"].strip().lstrip("0")].add((r.get(coluna) or "SEM CADASTRO").strip())

p25 = defaultdict(float)
p26 = defaultdict(float)
sem_match = [0.0, 0.0]
ambiguos = 0
for ean, r in vendas.items():
    v25, v26 = numero(r["VENDA_JAN_AGO_2025"]), numero(r["VENDA_JAN_AGO_2026"])
    nomes = iqvia.get(ean)
    if not nomes:
        sem_match[0] += v25
        sem_match[1] += v26
        continue
    if len(nomes) > 1:
        ambiguos += 1
    nome = sorted(nomes)[0]
    p25[nome] += v25
    p26[nome] += v26

linhas = []
for nome in set(p25) | set(p26):
    d = p26[nome] - p25[nome]
    pct = (p26[nome] / p25[nome] - 1) * 100 if p25[nome] else None
    linhas.append((nome, p25[nome], p26[nome], d, pct))
linhas.sort(key=lambda x: x[3], reverse=True)

with open(f"{PASTA}\\ranking_fornecedor_campanhas.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow([nivel.upper(), "VENDA_JAN_AGO_2025", "VENDA_JAN_AGO_2026", "CRESCIMENTO_RS", "CRESCIMENTO_PCT"])
    for n, a, b, d, pct in linhas:
        w.writerow([n, round(a, 2), round(b, 2), round(d, 2), "" if pct is None else round(pct, 1)])

tot25 = sum(numero(r["VENDA_JAN_AGO_2025"]) for r in vendas.values())
tot26 = sum(numero(r["VENDA_JAN_AGO_2026"]) for r in vendas.values())
print(f"EANs na base: {len(vendas)} | com cadastro no IQVIA: {len(vendas) - sum(1 for e in vendas if e not in iqvia)}")
print(f"Venda sem cadastro no IQVIA: {sem_match[0]/max(tot25,1)*100:.1f}% (2025) e {sem_match[1]/max(tot26,1)*100:.1f}% (2026)")
print(f"EANs com mais de um {nivel} no IQVIA (usado o primeiro em ordem alfabetica): {ambiguos}")
print("TOP 15 por crescimento em R$:")
for i, (n, a, b, d, pct) in enumerate(linhas[:15], 1):
    print(i, n, round(a), round(b), round(d), "novo" if pct is None else f"{pct:.1f}%")
