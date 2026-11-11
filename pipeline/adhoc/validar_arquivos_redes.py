"""
Conferencia dos arquivos semanais das redes (Campanha de Vendas). Le a pasta de ENTRADA, confere cada arquivo e gera um relatorio.
Nao move nem altera nenhum arquivo: so le e informa.

Estrutura esperada:  <entrada>/<REDE>/<REDE>_AAAA-MM-DD.xlsx   (a data e o DOMINGO que abre a semana)
Uso:  py validar_arquivos_redes.py <pasta_entrada> [<pasta_do_relatorio>]

Situacao de cada arquivo:  APROVADO (nada a apontar) | ATENCAO (so avisos) | REPROVADO (ha erro que impede entrar no painel).
O que confere: nome e data (domingo), aba MODELO, colunas, EAN, numeros, linha de total, repeticoes, coerencia com a semana anterior
da mesma rede e semanas faltando entre o primeiro e o ultimo arquivo da rede.
"""
import datetime as dt
import os
import re
import sys

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

sys.stdout.reconfigure(encoding="utf-8")
COLUNAS = ["Descrição", "EAN", "Venda (R$)", "Volume (unid)"]
PADRAO_NOME = re.compile(r"^(?P<rede>.+)_(?P<data>\d{4}-\d{2}-\d{2})\.xlsx$", re.I)
LIMITE_VARIACAO = 0.60          # aviso se a venda da semana varia mais que 60% contra a semana anterior da mesma rede
MAX_EXEMPLOS = 5                # quantas linhas citar por problema


def numero(v):
    """Devolve float, ou None se nao for numero (texto como 'R$ 100' conta como texto)."""
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v)
    return None


def conferir_arquivo(caminho, rede_pasta, hoje):
    """Devolve (lista_de_problemas, total_venda, linhas). Cada problema: (gravidade, assunto, detalhe)."""
    pb = []
    nome = os.path.basename(caminho)
    m = PADRAO_NOME.match(nome)
    domingo = None
    if not m:
        pb.append(("ERRO", "Nome do arquivo", "Fora do padrão REDE_AAAA-MM-DD.xlsx"))
    else:
        if m.group("rede").upper() != rede_pasta.upper():
            pb.append(("ERRO", "Nome do arquivo", f"A rede do nome ({m.group('rede')}) é diferente da pasta ({rede_pasta})"))
        try:
            domingo = dt.date.fromisoformat(m.group("data"))
            if domingo.weekday() != 6:
                pb.append(("ERRO", "Data do arquivo", f"{domingo:%d/%m/%Y} não é domingo (cai em {['segunda','terça','quarta','quinta','sexta','sábado','domingo'][domingo.weekday()]}). Use o domingo que abre a semana"))
            elif domingo + dt.timedelta(days=6) >= hoje:
                pb.append(("AVISO", "Semana ainda aberta", f"A semana termina em {domingo + dt.timedelta(days=6):%d/%m/%Y}; o arquivo só deve vir depois do sábado"))
        except ValueError:
            pb.append(("ERRO", "Data do arquivo", "Data inválida no nome"))
    try:
        wb = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
    except Exception as e:  # arquivo corrompido, protegido por senha, etc.
        pb.append(("ERRO", "Abrir o arquivo", f"Não foi possível abrir: {e}"))
        return pb, None, 0, domingo
    if "MODELO" not in wb.sheetnames:
        pb.append(("ERRO", "Aba MODELO", f"Não existe a aba MODELO (abas: {', '.join(wb.sheetnames)})"))
        return pb, None, 0, domingo
    linhas = list(wb["MODELO"].iter_rows(values_only=True))
    cab = [str(c).strip() if c is not None else "" for c in (linhas[0] if linhas else [])]
    while cab and cab[-1] == "":
        cab.pop()
    if cab[:4] != COLUNAS:
        pb.append(("ERRO", "Colunas", f"Esperado {COLUNAS}; encontrado {cab or 'nada na primeira linha'}"))
        return pb, None, 0, domingo
    if len(cab) > 4:
        pb.append(("ERRO", "Colunas", f"Colunas extras: {cab[4:]}"))
    dados = [(i, r) for i, r in enumerate(linhas[1:], 2) if any(c not in (None, "") for c in r[:4])]
    if not dados:
        pb.append(("ERRO", "Conteúdo", "Nenhuma linha de dados"))
        return pb, 0.0, 0, domingo
    ex = {"ean_zero": [], "ean_vazio": [], "ean_tam": [], "venda_txt": [], "vol_txt": [], "total": [], "neg": [], "dup": []}
    total_venda, vistos = 0.0, {}
    for i, r in dados:
        desc, ean, venda, vol = (list(r) + [None] * 4)[:4]
        e = "" if ean is None else str(ean).strip()
        if e.endswith(".0"):
            e = e[:-2]
        if e == "":
            ex["ean_vazio"].append(i)
        elif set(e) == {"0"}:
            ex["ean_zero"].append(i)
        elif not e.isdigit() or len(e) != 13:
            ex["ean_tam"].append(i)
        v, q = numero(venda), numero(vol)
        if v is None:
            ex["venda_txt"].append(i)
        else:
            total_venda += v
            if v < 0:
                ex["neg"].append(i)
        if q is None:
            ex["vol_txt"].append(i)
        if desc is not None and re.search(r"\btotal\b", str(desc), re.I):
            ex["total"].append(i)
        chave = (e, str(desc or "").strip().upper())
        if e not in ("", "0") and chave in vistos:
            ex["dup"].append(i)
        vistos.setdefault(chave, i)

    def cita(lst):
        return ", ".join(map(str, lst[:MAX_EXEMPLOS])) + (f" e mais {len(lst) - MAX_EXEMPLOS}" if len(lst) > MAX_EXEMPLOS else "")
    if ex["total"]:
        pb.append(("ERRO", "Linha de total", f"Descrição com 'total' nas linhas {cita(ex['total'])}: o arquivo não deve ter linha de total"))
    if ex["ean_zero"]:
        pb.append(("ERRO", "EAN 0", f"{len(ex['ean_zero'])} linhas com EAN 0 (linhas {cita(ex['ean_zero'])}): venda sem produto"))
    if ex["venda_txt"]:
        pb.append(("ERRO", "Venda não numérica", f"{len(ex['venda_txt'])} linhas com texto ou vazio em Venda (linhas {cita(ex['venda_txt'])})"))
    if ex["vol_txt"]:
        pb.append(("ERRO", "Volume não numérico", f"{len(ex['vol_txt'])} linhas com texto ou vazio em Volume (linhas {cita(ex['vol_txt'])})"))
    if ex["ean_vazio"]:
        pb.append(("AVISO", "EAN em branco", f"{len(ex['ean_vazio'])} linhas sem EAN (linhas {cita(ex['ean_vazio'])})"))
    if ex["ean_tam"]:
        pb.append(("AVISO", "EAN fora de 13 dígitos", f"{len(ex['ean_tam'])} linhas (linhas {cita(ex['ean_tam'])})"))
    if ex["neg"]:
        pb.append(("AVISO", "Valores negativos", f"{len(ex['neg'])} linhas negativas (devoluções?) nas linhas {cita(ex['neg'])}"))
    if ex["dup"]:
        pb.append(("AVISO", "Produto repetido", f"{len(ex['dup'])} linhas repetem EAN e descrição de outra linha (linhas {cita(ex['dup'])})"))
    return pb, total_venda, len(dados), domingo


def main():
    entrada = sys.argv[1]
    saida = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.abspath(entrada))
    hoje = dt.date.today()
    resumo, detalhe, por_rede = [], [], {}
    for rede in sorted(d for d in os.listdir(entrada) if os.path.isdir(os.path.join(entrada, d))):
        for nome in sorted(os.listdir(os.path.join(entrada, rede))):
            if not nome.lower().endswith(".xlsx") or nome.startswith("~$"):
                continue
            pb, total, n, domingo = conferir_arquivo(os.path.join(entrada, rede, nome), rede, hoje)
            por_rede.setdefault(rede, {})[domingo] = (nome, total)
            resumo.append([rede, nome, domingo, n, total, pb])
    # coerencia com a semana anterior e semanas faltando (por rede)
    for r in resumo:
        rede, nome, domingo, n, total, pb = r
        if domingo and total:
            ant = por_rede[rede].get(domingo - dt.timedelta(days=7))
            if ant and ant[1]:
                var = total / ant[1] - 1
                if abs(var) > LIMITE_VARIACAO:
                    pb.append(("AVISO", "Coerência", f"Venda {var:+.0%} contra a semana anterior ({ant[0]}): confira se o arquivo é desta rede e desta semana"))
    for rede, semanas in por_rede.items():
        datas = sorted(d for d in semanas if d)
        if len(datas) >= 2:
            d = datas[0]
            while d <= datas[-1]:
                if d not in semanas:
                    resumo.append([rede, "(sem arquivo)", d, 0, None, [("AVISO", "Semana faltando", f"Não há arquivo da semana de {d:%d/%m/%Y} a {d + dt.timedelta(days=6):%d/%m/%Y}")]])
                d += dt.timedelta(days=7)
    resumo.sort(key=lambda r: (r[0], r[2] or dt.date.min))
    wb = openpyxl.Workbook()
    ws, wd = wb.active, wb.create_sheet("DETALHE")
    ws.title = "RESUMO"
    cores = {"APROVADO": "C6EFCE", "ATENÇÃO": "FFEB9C", "REPROVADO": "FFC7CE"}
    ws.append(["Rede", "Arquivo", "Semana (domingo)", "Linhas", "Venda total (R$)", "Situação", "Erros", "Avisos"])
    wd.append(["Rede", "Arquivo", "Gravidade", "Assunto", "Detalhe"])
    cont = {"APROVADO": 0, "ATENÇÃO": 0, "REPROVADO": 0}
    for rede, nome, domingo, n, total, pb in resumo:
        erros = sum(1 for p in pb if p[0] == "ERRO")
        avisos = len(pb) - erros
        sit = "REPROVADO" if erros else ("ATENÇÃO" if avisos else "APROVADO")
        cont[sit] += 1
        ws.append([rede, nome, domingo, n, total, sit, erros, avisos])
        ws.cell(row=ws.max_row, column=6).fill = PatternFill("solid", fgColor=cores[sit])
        ws.cell(row=ws.max_row, column=3).number_format = "dd/mm/yyyy"
        ws.cell(row=ws.max_row, column=5).number_format = "#,##0.00"
        for g, a, d in pb:
            wd.append([rede, nome, g, a, d])
            wd.cell(row=wd.max_row, column=3).fill = PatternFill("solid", fgColor="FFC7CE" if g == "ERRO" else "FFEB9C")
        print(f"{sit:<10} {rede} / {nome}" + ("" if not pb else "\n" + "\n".join(f"     [{g}] {a}: {d}" for g, a, d in pb)))
    for planilha, larg in ((ws, [18, 36, 16, 9, 18, 13, 8, 8]), (wd, [18, 36, 11, 26, 110])):
        for i, w in enumerate(larg):
            planilha.column_dimensions[chr(65 + i)].width = w
        for c in planilha[1]:
            c.font = Font(bold=True, color="FFFFFF")
            c.fill = PatternFill("solid", fgColor="1F3A5F")
            c.alignment = Alignment(horizontal="center")
        planilha.freeze_panes = "A2"
    os.makedirs(saida, exist_ok=True)
    arq = os.path.join(saida, f"Relatorio_Validacao_{hoje:%Y-%m-%d}.xlsx")
    wb.save(arq)
    print(f"\nAprovados: {cont['APROVADO']} | Atenção: {cont['ATENÇÃO']} | Reprovados: {cont['REPROVADO']}\nRelatório: {arq}")


if __name__ == "__main__":
    main()
