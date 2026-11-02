"""
compilar_redes_semana.py

Objetivo : juntar os arquivos semanais das redes (uma planilha por rede, .xlsx ou
           .xlsb) em uma lista unica, com a origem de cada linha, e gerar um
           resumo por arquivo para conferencia.
Entrada  : pasta com os arquivos (argumento 1). Padrao: C:\\Users\\davih\\Downloads\\Redes
Saida    : pasta ao lado, <pasta>_compilado, com COMPILADO_REDES.xlsx
           (abas COMPILADO e RESUMO).
Rodar    : py -3.12 -I compilar_redes_semana.py [pasta]
Formato  : o modelo semanal tem cabecalho com "MES :" e "DATA :" e a tabela com
           DESCRICAO, EAN, VENDA ( R$), VOLUME ( UNID). O arquivo da INDIANA vem sem
           cabecalho (DESCRICAO, EAN, Venda, Venda Un). O codigo acha a linha de
           titulos procurando a coluna EAN.
Totais   : linhas "Total" (ou sem descricao e sem EAN, com valor) e rodapes de filtro nao
           entram no COMPILADO: vao para a aba TOTAIS_DOS_ARQUIVOS, para conferir a
           soma das linhas contra o total que o proprio arquivo traz.
Aviso    : nao altera os arquivos de origem. Le so a aba que tem a coluna EAN.
"""
import glob
import os
import sys

import openpyxl
from pyxlsb import open_workbook

PASTA = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\davih\Downloads\Redes"


def linhas_xlsx(caminho):
    wb = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
    for ws in wb.worksheets:
        yield ws.title, [list(r) for r in ws.iter_rows(values_only=True)]


def linhas_xlsb(caminho):
    with open_workbook(caminho) as wb:
        for nome in wb.sheets:
            with wb.get_sheet(nome) as sh:
                yield nome, [[c.v for c in r] for r in sh.rows()]


def achar_cabecalho(linhas):
    """Devolve (indice da linha de titulos, colunas) ou None."""
    for i, r in enumerate(linhas):
        textos = [str(x).strip().upper() if x is not None else "" for x in r]
        if "EAN" in textos:
            col = {"ean": textos.index("EAN")}
            for j, t in enumerate(textos):
                if t.startswith("DESCRI"):
                    col["desc"] = j
                elif t.startswith("VOLUME") or t in ("VENDA UN", "VENDA UN."):
                    col["vol"] = j
                elif t.startswith("VENDA"):
                    col["venda"] = j
            if {"desc", "venda", "vol"} <= set(col):
                return i, col
    return None


def valor_cabecalho(linhas, rotulo):
    """Texto ao lado do rotulo (ex.: 'MES :' ou 'DATA :') nas primeiras 15 linhas."""
    for r in linhas[:15]:
        for j, x in enumerate(r):
            if x is not None and str(x).strip().upper().replace("\u00ca", "E").startswith(rotulo):
                for y in r[j + 1:]:
                    if y not in (None, ""):
                        return str(y).strip()
    return None


def para_ean(x):
    if x in (None, ""):
        return None
    try:
        return str(int(float(x)))
    except (TypeError, ValueError):
        return str(x).strip()


def numero(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


def ler_arquivo(caminho):
    nome = os.path.basename(caminho)
    leitor = linhas_xlsx if caminho.lower().endswith(".xlsx") else linhas_xlsb
    for aba, linhas in leitor(caminho):
        achado = achar_cabecalho(linhas)
        if not achado:
            continue
        i0, col = achado
        mes = valor_cabecalho(linhas, "MES")
        data = valor_cabecalho(linhas, "DATA")
        dados = []
        totais = []
        for k, r in enumerate(linhas[i0 + 1:], start=i0 + 2):
            desc = r[col["desc"]] if len(r) > col["desc"] else None
            ean = para_ean(r[col["ean"]]) if len(r) > col["ean"] else None
            venda = numero(r[col["venda"]]) if len(r) > col["venda"] else None
            vol = numero(r[col["vol"]]) if len(r) > col["vol"] else None
            if desc in (None, "") and ean is None and venda is None and vol is None:
                continue
            texto = str(desc).strip() if desc else None
            eh_total = (
                (texto is not None and texto.upper() == "TOTAL")
                or (texto is None and ean is None and venda is not None)
                or (texto is not None and texto.upper().startswith("FILTROS APLICADOS"))
            )
            if eh_total:
                totais.append((nome, aba, k, (texto or "")[:200], venda, vol))
            else:
                dados.append((nome, aba, k, mes, data, texto, ean, venda, vol))
        return dados, totais
    return [], []


def main():
    arquivos = sorted(glob.glob(os.path.join(PASTA, "*.xlsx")) + glob.glob(os.path.join(PASTA, "*.xlsb")))
    todas = []
    totais_arq = []
    for a in arquivos:
        dados, totais = ler_arquivo(a)
        print(f"{os.path.basename(a)}: {len(dados)} linhas, {len(totais)} linha(s) de total ou rodape fora do compilado")
        todas.extend(dados)
        totais_arq.extend(totais)

    saida_dir = PASTA.rstrip("\\/") + "_compilado"
    os.makedirs(saida_dir, exist_ok=True)

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "COMPILADO"
    ws.append(["ARQUIVO", "ABA", "LINHA_ORIGEM", "MES_NO_CABECALHO", "DATA_NO_CABECALHO",
               "DESCRICAO", "EAN", "VENDA_RS", "VOLUME_UNID"])
    for d in todas:
        ws.append(list(d))
    n = len(todas) + 1
    for c, larg in zip("ABCDEFGHI", (30, 24, 13, 18, 18, 48, 16, 14, 14)):
        ws.column_dimensions[c].width = larg
    ws.freeze_panes = "A2"
    for row in ws.iter_rows(min_row=2, min_col=8, max_col=9):
        row[0].number_format = "#,##0.00"
        row[1].number_format = "#,##0"

    rs = wb.create_sheet("RESUMO")
    rs.append(["ARQUIVO", "MES_NO_CABECALHO", "DATA_NO_CABECALHO", "LINHAS", "VENDA_RS", "VOLUME_UNID",
               "LINHAS_SEM_EAN", "LINHAS_SEM_VENDA"])
    nomes = []
    for d in todas:
        if d[0] not in nomes:
            nomes.append(d[0])
    for i, nome in enumerate(nomes, start=2):
        ref = next(d for d in todas if d[0] == nome)
        rs.append([
            nome, ref[3], ref[4],
            f'=COUNTIFS(COMPILADO!$A$2:$A${n},A{i})',
            f'=SUMIFS(COMPILADO!$H$2:$H${n},COMPILADO!$A$2:$A${n},A{i})',
            f'=SUMIFS(COMPILADO!$I$2:$I${n},COMPILADO!$A$2:$A${n},A{i})',
            f'=COUNTIFS(COMPILADO!$A$2:$A${n},A{i},COMPILADO!$G$2:$G${n},"")',
            f'=COUNTIFS(COMPILADO!$A$2:$A${n},A{i},COMPILADO!$H$2:$H${n},"")',
        ])
    ult = len(nomes) + 1
    rs.append(["TOTAL", None, None, f"=SUM(D2:D{ult})", f"=SUM(E2:E{ult})", f"=SUM(F2:F{ult})",
               f"=SUM(G2:G{ult})", f"=SUM(H2:H{ult})"])
    for c, larg in zip("ABCDEFGH", (30, 18, 20, 10, 16, 16, 16, 16)):
        rs.column_dimensions[c].width = larg
    for row in rs.iter_rows(min_row=2, min_col=5, max_col=6):
        row[0].number_format = "#,##0.00"
        row[1].number_format = "#,##0"
    rs.freeze_panes = "A2"

    ts = wb.create_sheet("TOTAIS_DOS_ARQUIVOS")
    ts.append(["ARQUIVO", "ABA", "LINHA_ORIGEM", "TEXTO", "VENDA_RS", "VOLUME_UNID"])
    for t in totais_arq:
        ts.append(list(t))
    for c, larg in zip("ABCDEF", (30, 24, 13, 60, 16, 16)):
        ts.column_dimensions[c].width = larg

    destino = os.path.join(saida_dir, "COMPILADO_REDES.xlsx")
    wb.save(destino)
    print("salvo em", destino)


if __name__ == "__main__":
    main()
