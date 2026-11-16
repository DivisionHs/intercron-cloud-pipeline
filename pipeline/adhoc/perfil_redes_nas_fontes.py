"""
Perfil dos nomes de rede nas planilhas que abastecem os 5 paineis do retainer (etapa 3, dimensao de rede).
So le uma coluna de cada tabela/aba e conta os valores distintos. Nao altera nada e nao guarda mais nada alem do nome e da contagem.

Saida: um CSV (fonte, tabela, coluna, valor, linhas) e um resumo no terminal com a lista de nomes normalizados por fonte.
Uso:  py perfil_redes_nas_fontes.py <pasta_de_saida> [rotulo1,rotulo2]   (sem rotulos, le todas as fontes; o CSV leva o nome dos rotulos)

Como acha a tabela: procura primeiro uma tabela do Excel com esse nome (xl/tables), depois uma aba com esse nome.
"""
import csv
import os
import re
import sys
import unicodedata
import zipfile
from collections import Counter
from xml.etree import ElementTree as ET

import openpyxl
from openpyxl.utils import range_boundaries

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = r"C:\Users\davih\OneDrive - Intercron"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
      "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
# (rotulo, caminho relativo, nome da tabela ou aba, coluna com o nome da rede)
FONTES = [
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "ft_VENDA_REDES", "REDE"),
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "ft_VENDA_REDES", "BANDEIRA"),
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "VENDA 2024", "REDE"),
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "ft_META_SEMANAL", "REDE"),
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "ft_META_SEMANAL", "Bandeira"),
    ("BASE_CAMPANHAS", r"BI Intercron\Bases Compartilhadas\BASE_CAMPANHAS.xlsx", "ft_LOJAS", "REDE"),
    ("LOGOS", r"BI Galloro\POWER BI INTERCRON\Tabelas Dimensao\LOGOS\LOGOS.xlsx", "Tabela1", "BANDEIRA"),
    ("Metas_redes", r"BI Galloro\POWER BI INTERCRON\Tabelas Fato\Metas_redes.xlsx", "ft_MetaShare", "Rede"),
    ("d_Bandeiras", r"BI Intercron\Bases Compartilhadas\d_Bandeiras.xlsx", "d_Bandeiras", "Bandeira"),
    ("VENDA_MP_PROJETOS", r"BI Intercron\Projetos\VENDA_MP_PROJETOS.xlsx", "ft_QTDE_LOJAS", "REDE"),
    ("VENDA_MP_PROJETOS", r"BI Intercron\Projetos\VENDA_MP_PROJETOS.xlsx", "ft_MP", "BANDEIRA"),
    ("LANCAMENTOS_RESUMO", r"BI Intercron\Projetos\LANÇAMENTOS  2025 - ATUALIZADA.xlsx", "RESUMO", "REDES"),
    ("LANCAMENTOS_RESUMO", r"BI Intercron\Projetos\LANÇAMENTOS  2025 - ATUALIZADA.xlsx", "RESUMO", "BANDEIRA"),
    ("bd_SuperDiaD", r"BI Intercron\Super Dia D\bd_SuperDiaD.xlsx", "bd_SuperDiaD", "Nome da Rede"),
    ("bd_Parcial", r"BI Intercron\Super Dia D\bd_Parcial_SuperDiaD.xlsx", "bd_Parcial", "Rede"),
]


def normaliza(txt):
    """Maiuscula, sem acento, espacos colapsados. Serve so para comparar nomes entre fontes."""
    t = unicodedata.normalize("NFKD", str(txt)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", t).strip().upper()


def localiza(caminho, nome):
    """Devolve (aba, intervalo ou None) para uma tabela do Excel ou aba chamada 'nome'."""
    z = zipfile.ZipFile(caminho)
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rel = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    alvo_por_id = {r.get("Id"): r.get("Target") for r in rel}
    aba_por_arquivo = {}
    for s in wb.find("m:sheets", NS):
        rid = s.get("{%s}id" % NS["r"])
        arq = alvo_por_id[rid].lstrip("/")
        aba_por_arquivo[arq if arq.startswith("xl/") else "xl/" + arq] = s.get("name")
    for n in z.namelist():
        if n.startswith("xl/tables/table") and n.endswith(".xml"):
            t = ET.fromstring(z.read(n))
            if t.get("name") == nome or t.get("displayName") == nome:
                # descobre a aba que contem a tabela pelo arquivo de relacoes da aba
                for arq, aba in aba_por_arquivo.items():
                    relp = arq.replace("worksheets/", "worksheets/_rels/") + ".rels"
                    if relp in z.namelist() and ("/" + os.path.basename(n)).encode() in z.read(relp):
                        return aba, t.get("ref")
    nomes = [s.get("name") for s in wb.find("m:sheets", NS)]
    if nome in nomes:
        return nome, None
    return None, None


def conta(caminho, nome, coluna):
    """Conta os valores da coluna 'coluna' na tabela/aba 'nome'. Devolve (Counter, total_de_linhas) ou (None, motivo)."""
    aba, ref = localiza(caminho, nome)
    if not aba:
        return None, "tabela/aba nao encontrada"
    wb = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
    ws = wb[aba]
    if ref:
        c1, l1, c2, l2 = range_boundaries(ref)
    else:
        c1, l1, c2, l2 = 1, 1, ws.max_column or 1, ws.max_row or 1
    cab = None
    cont = Counter()
    total = 0
    for i, linha in enumerate(ws.iter_rows(min_row=l1, max_row=l2, min_col=c1, max_col=c2, values_only=True)):
        if cab is None:
            cab = [str(v).strip() if v is not None else "" for v in linha]
            alvo = [k for k, v in enumerate(cab) if v.upper() == coluna.upper()]
            if not alvo:
                wb.close()
                return None, "coluna '%s' nao encontrada (cabecalho: %s)" % (coluna, [c for c in cab if c][:12])
            k = alvo[0]
            continue
        total += 1
        v = linha[k]
        cont[v if v is not None else "(vazio)"] += 1
    wb.close()
    return cont, total


def main():
    saida = sys.argv[1] if len(sys.argv) > 1 else "."
    filtro = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
    sufixo = "_" + sys.argv[2].replace(",", "_") if filtro else ""
    os.makedirs(saida, exist_ok=True)
    linhas = []
    resumo = {}
    for rotulo, rel, tabela, coluna in FONTES:
        if filtro and rotulo not in filtro:
            continue
        caminho = os.path.join(RAIZ, rel)
        print("lendo", rotulo, tabela, coluna, flush=True)
        if not os.path.exists(caminho):
            print("  arquivo nao existe:", caminho)
            continue
        cont, total = conta(caminho, tabela, coluna)
        if cont is None:
            print("  AVISO:", total)
            continue
        print("  %d linhas, %d valores distintos" % (total, len(cont)))
        for valor, n in cont.most_common():
            linhas.append((rotulo, tabela, coluna, valor, n))
        resumo[(rotulo, tabela, coluna)] = cont
    with open(os.path.join(saida, "perfil_redes_nas_fontes%s.csv" % sufixo), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["fonte", "tabela", "coluna", "valor", "linhas"])
        w.writerows(linhas)
    print("CSV gravado em", saida)


if __name__ == "__main__":
    main()
