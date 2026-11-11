"""Gera arquivos de EXEMPLO (dados fictícios) para mostrar o padrão e a conferência: uma pasta de entrada com redes de exemplo.
Nada aqui é dado real de cliente. Uso: py gerar_exemplos_redes.py <pasta_destino>"""
import os
import random
import sys

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

sys.stdout.reconfigure(encoding="utf-8")
DESTINO = sys.argv[1]
COL = ["Descrição", "EAN", "Venda (R$)", "Volume (unid)"]
random.seed(11)
NOMES = ["VITAMINA C 1G", "SORO FISIOLOGICO 500ML", "FRALDA M PACOTE", "CAPSULA MAGNESIO 60", "PAPEL HIGIENICO 12", "COLAGENO SACHE",
         "PROTETOR DIARIO 120", "CREME HIDRATANTE 200G", "ANALGESICO 20 CPR", "SHAMPOO 300ML"]


def ean(i):
    base = "789" + f"{i:09d}"
    soma = sum(int(c) * (1 if k % 2 == 0 else 3) for k, c in enumerate(base))
    return base + str((10 - soma % 10) % 10)


def produtos(n, escala):
    out = []
    for i in range(n):
        v = round(random.uniform(20, 900) * escala, 2)
        out.append([f"{NOMES[i % len(NOMES)]} #{i + 1}", ean(i + 1), v, random.randint(1, 60)])
    return out


def salvar(pasta, nome, linhas, cab=COL, abas=("MODELO",)):
    os.makedirs(pasta, exist_ok=True)
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = abas[0]
    ws.append(cab)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="1F3A5F")
        c.alignment = Alignment(horizontal="center")
    for r in linhas:
        ws.append(r)
    for row in ws.iter_rows(min_row=2, min_col=2, max_col=2):
        for c in row:
            c.number_format = "@"
    for col, w in zip("ABCD", [48, 16, 14, 14]):
        ws.column_dimensions[col].width = w
    wb.save(os.path.join(pasta, nome))
    print("gerado:", os.path.join(os.path.basename(pasta), nome))


E = os.path.join(DESTINO, "Entrada")
# 1) REDEEXEMPLOA: duas semanas corretas (18/10 e 01/11); a de 25/10 falta de proposito
a1 = produtos(40, 1.0)
a2 = produtos(40, 1.1)
salvar(os.path.join(E, "REDEEXEMPLOA"), "REDEEXEMPLOA_2026-10-18.xlsx", a1)
salvar(os.path.join(E, "REDEEXEMPLOA"), "REDEEXEMPLOA_2026-11-01.xlsx", a2)   # falta a semana de 25/10: a conferencia avisa
# 2) REDEEXEMPLOB: erros tipicos: linha de total, EAN 0, texto em venda, volume vazio, produto repetido, EAN curto
b = produtos(30, 1.0)
b[3][1] = "0"
b[7][2] = "R$ 1.250,00"
b[11][3] = None
b[15][1] = "78900"
b.append(b[20][:])
b.append(["TOTAL DA REDE", "", round(sum(x[2] for x in b[:30] if isinstance(x[2], float)), 2), 999])
salvar(os.path.join(E, "REDEEXEMPLOB"), "REDEEXEMPLOB_2026-11-01.xlsx", b)
# 3) REDEEXEMPLOC: data do nome que nao e domingo; semana de venda 3x maior (coerencia)
salvar(os.path.join(E, "REDEEXEMPLOC"), "REDEEXEMPLOC_2026-10-28.xlsx", produtos(25, 1.0))
c1 = produtos(25, 1.0)
salvar(os.path.join(E, "REDEEXEMPLOC"), "REDEEXEMPLOC_2026-10-25.xlsx", c1)
salvar(os.path.join(E, "REDEEXEMPLOC"), "REDEEXEMPLOC_2026-11-01.xlsx", produtos(25, 4.0))
# 4) REDEEXEMPLOD: colunas fora do modelo (coluna extra e titulo trocado) e aba errada
salvar(os.path.join(E, "REDEEXEMPLOD"), "REDEEXEMPLOD_2026-11-01.xlsx", [r + ["x"] for r in produtos(10, 1)], cab=COL + ["Observação"])
salvar(os.path.join(E, "REDEEXEMPLOD"), "REDEEXEMPLOD_2026-10-25.xlsx", produtos(10, 1), abas=("Planilha1",))
