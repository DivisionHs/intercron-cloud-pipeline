"""
Gera a DEMONSTRACAO da nova base do Campanha de Vendas: arquivos semanais das redes com DADOS FICTICIOS (nomes de rede reais,
produtos e EAN de teste), 10 semanas fechadas, com alguns erros e faltas plantados para mostrar a conferencia.
Nada aqui e dado real de cliente.  Uso: py gerar_demo_redes.py <pasta_demo>
Saida: <pasta_demo>/Entrada/<REDE>/<REDE>_AAAA-MM-DD.xlsx  e  <pasta_demo>/dim_redes.csv (codigo do arquivo, nome oficial, bandeira)
"""
import csv
import datetime as dt
import os
import random
import sys

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

sys.stdout.reconfigure(encoding="utf-8")
DEMO = sys.argv[1]
COL = ["Descrição", "EAN", "Venda (R$)", "Volume (unid)"]
NOMES = ["VITAMINA C 1G", "SORO FISIOLOGICO 500ML", "FRALDA M PACOTE", "CAPSULA MAGNESIO 60", "PAPEL HIGIENICO 12", "COLAGENO SACHE",
         "PROTETOR DIARIO 120", "CREME HIDRATANTE 200G", "ANALGESICO 20 CPR", "SHAMPOO 300ML"]
# (codigo no nome do arquivo, nome oficial da rede, bandeira, porte relativo)
REDES = [("DROGAL", "DROGAL", "DROGAL", 1.6), ("INDIANA", "INDIANA", "INDIANA", 1.4), ("FARMACIAS_SAO_PAULO", "FARMACIAS SAO PAULO", "FARMACIAS SAO PAULO", 1.2),
         ("DROGAFARMA", "DROGAFARMA", "DROGAFARMA", 1.1), ("DROGA_LIDER", "DROGA LIDER", "DROGA LIDER", 0.9), ("DROGARIA_MODERNA", "DROGARIA MODERNA", "DROGARIA MODERNA", 0.9),
         ("MINAS_BRASIL", "MINAS BRASIL", "MINAS BRASIL", 0.8), ("REDEPHARMA_DROGAVISTA", "REDEPHARMA (DROGAVISTA)", "REDEPHARMA", 0.8),
         ("VALE_VERDE", "VALE VERDE", "VALE VERDE", 0.7), ("DROGARIA_CRISTINA", "DROGARIA CRISTINA", "DROGARIA CRISTINA", 0.6),
         ("REDEPHARMA_NELFARMA", "REDEPHARMA (NELFARMA)", "REDEPHARMA", 0.5)]
PRIMEIRO_DOMINGO = dt.date(2026, 8, 30)
N_SEMANAS = 10
DOMINGOS = [PRIMEIRO_DOMINGO + dt.timedelta(days=7 * i) for i in range(N_SEMANAS)]   # 30/08 a 01/11
random.seed(2026)


def ean(i):
    base = "789" + f"{i:09d}"
    soma = sum(int(c) * (1 if k % 2 == 0 else 3) for k, c in enumerate(base))
    return base + str((10 - soma % 10) % 10)


CATALOGO = [(f"{NOMES[i % len(NOMES)]} #{i + 1}", ean(i + 1), round(random.uniform(6, 110), 2)) for i in range(60)]


def linhas_da_semana(rede_idx, semana_idx, porte, fator=1.0):
    rnd = random.Random(rede_idx * 1000 + semana_idx)
    produtos = random.Random(rede_idx).sample(CATALOGO, rnd_n(rede_idx))
    sazonal = 1 + 0.12 * ((semana_idx % 4) - 1.5) / 1.5          # leve variacao entre semanas
    out = []
    base = random.Random(rede_idx + 77)
    for nome, e, preco in produtos:
        un_base = base.uniform(5, 90)                              # volume tipico do produto nesta rede (fixo)
        if rnd.random() < 0.05:                                    # produto que nao vendeu na semana
            continue
        un = max(1, int(un_base * porte * sazonal * rnd.uniform(0.9, 1.1) * fator))
        out.append([nome, e, round(un * preco, 2), un])
    return out


def rnd_n(rede_idx):
    return 36 + (rede_idx * 5) % 20                                 # 36 a 55 produtos por rede


def salvar(pasta, nome, linhas, cab=COL, aba="MODELO"):
    os.makedirs(pasta, exist_ok=True)
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = aba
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


# ---- ocorrencias plantadas: (codigo, domingo) -> acao
FALTA = {("MINAS_BRASIL", dt.date(2026, 10, 18)), ("FARMACIAS_SAO_PAULO", dt.date(2026, 10, 25))}   # a FSP mandou com a data errada (28/10)
if __name__ == "__main__":
    n_arq = 0
    for r_idx, (cod, nome_of, bandeira, porte) in enumerate(REDES):
        for s_idx, dom in enumerate(DOMINGOS):
            if (cod, dom) in FALTA:
                continue
            linhas = linhas_da_semana(r_idx, s_idx, porte, fator=3.2 if (cod == "DROGAL" and dom == dt.date(2026, 11, 1)) else 1.0)
            cab, aba, nome_arq = COL, "MODELO", f"{cod}_{dom:%Y-%m-%d}.xlsx"
            if cod == "DROGAFARMA" and dom == dt.date(2026, 11, 1):                       # total de rede e EAN 0
                linhas[4][1] = "0"
                linhas.append(["TOTAL DA REDE", "", round(sum(x[2] for x in linhas), 2), sum(x[3] for x in linhas)])
            if cod == "VALE_VERDE" and dom == dt.date(2026, 10, 25):                      # aba errada
                aba = "Planilha1"
            if cod == "INDIANA" and dom == dt.date(2026, 10, 11):                         # coluna extra
                cab = COL + ["Observação"]
                linhas = [x + ["x"] for x in linhas]
            if cod == "INDIANA" and dom == dt.date(2026, 10, 25):                         # devolucao (negativo)
                linhas[6][2], linhas[6][3] = -abs(linhas[6][2]), -abs(linhas[6][3])
            if cod == "DROGARIA_MODERNA" and dom == dt.date(2026, 11, 1):                 # EAN em branco
                for k in (3, 9, 14):
                    linhas[k][1] = ""
            salvar(os.path.join(DEMO, "Entrada", cod), nome_arq, linhas, cab, aba)
            n_arq += 1
    # FSP: arquivo da semana de 25/10 enviado com a data de quarta (28/10)
    r_idx = [i for i, r in enumerate(REDES) if r[0] == "FARMACIAS_SAO_PAULO"][0]
    salvar(os.path.join(DEMO, "Entrada", "FARMACIAS_SAO_PAULO"), "FARMACIAS_SAO_PAULO_2026-10-28.xlsx",
           linhas_da_semana(r_idx, DOMINGOS.index(dt.date(2026, 10, 25)), REDES[r_idx][3]))
    n_arq += 1
    with open(os.path.join(DEMO, "dim_redes.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["Código do arquivo", "Rede", "Bandeira"])
        for cod, nome_of, bandeira, _ in REDES:
            w.writerow([cod, nome_of, bandeira])
    print(f"{n_arq} arquivos em {os.path.join(DEMO, 'Entrada')} | {len(REDES)} redes | {N_SEMANAS} semanas ({DOMINGOS[0]:%d/%m} a {DOMINGOS[-1]:%d/%m})")
