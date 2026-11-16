"""
Rascunho da dimensao de rede (dim_rede) e do de-para de nomes, a partir do CSV de perfil gerado por perfil_redes_nas_fontes.py.
Nao le planilhas de cliente: so o CSV de nomes e contagens. As regras de nome ficam na tabela REDES abaixo; o que nao casar vai para o de-para
com o codigo vazio, para decisao manual.

Uso:  py gerar_rascunho_dim_rede.py <perfil_redes_nas_fontes.csv> <pasta_de_saida>
Saidas: dim_rede_rascunho.csv e de_para_rede_rascunho.csv
"""
import csv
import os
import re
import sys
import unicodedata

sys.stdout.reconfigure(encoding="utf-8")


def norm(txt):
    t = unicodedata.normalize("NFKD", str(txt)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", t).strip().upper()


# codigo_rede (igual ao codigo do arquivo da nova base) -> (nome oficial, bandeira, situacao no painel, nomes aceitos ja normalizados)
REDES = {
    "DROGAL": ("DROGAL", "DROGAL", "ativa", ["DROGAL"]),
    "INDIANA": ("INDIANA", "INDIANA", "ativa", ["INDIANA"]),
    "FARMACIAS_SAO_PAULO": ("FARMACIAS SAO PAULO", "FARMACIAS SAO PAULO", "ativa", ["FARMACIAS SAO PAULO"]),
    "DROGAFARMA": ("DROGAFARMA", "DROGAFARMA", "ativa", ["DROGAFARMA"]),
    "DROGA_LIDER": ("DROGA LIDER", "DROGA LIDER", "ativa", ["DROGA LIDER"]),
    "DROGARIA_MODERNA": ("DROGARIA MODERNA", "DROGARIA MODERNA", "ativa", ["DROGARIA MODERNA"]),
    "MINAS_BRASIL": ("MINAS BRASIL", "MINAS BRASIL", "ativa", ["MINAS BRASIL"]),
    "REDEPHARMA_DROGAVISTA": ("REDEPHARMA (DROGAVISTA)", "REDEPHARMA", "ativa", ["REDEPHARMA (DROGAVISTA)", "DROGAVISTA REDEPHARMA"]),
    "REDEPHARMA_NELFARMA": ("REDEPHARMA (NELFARMA)", "REDEPHARMA", "ativa", ["REDEPHARMA (NELFARMA)", "NELFARMA REDEPHARMA"]),
    "VALE_VERDE": ("VALE VERDE", "VALE VERDE", "ativa", ["VALE VERDE"]),
    "DROGARIA_CRISTINA": ("DROGARIA CRISTINA", "DROGARIA CRISTINA", "ativa", ["DROGARIA CRISTINA"]),
    "DROGAFUJI": ("DROGAFUJI", "DROGAFUJI", "a confirmar", ["DROGAFUJI"]),
    "ROSARIO": ("ROSARIO", "ROSARIO", "a confirmar", ["ROSARIO"]),
    "A_NOSSA_DROGARIA": ("A NOSSA DROGARIA", "A NOSSA DROGARIA", "a confirmar", ["A NOSSA DROGARIA", "NOSSA DROGARIA"]),
}
BANDEIRAS_SO_NIVEL_BANDEIRA = {"REDEPHARMA"}   # nome que cobre duas redes: nao se resolve para uma so
NAO_E_REDE = {"CONCORRENTES": "nao e rede (linha de concorrentes)", "DROGA D'OURO": "so tem logo, sem venda nas fontes lidas", "(VAZIO)": "linha sem nome"}


def classifica(valor):
    n = norm(valor)
    for cod, (_, _, _, aceitos) in REDES.items():
        if n in aceitos:
            if str(valor) == aceitos[0] or str(valor) == REDES[cod][0]:
                trat = "igual"
            elif n == aceitos[0]:
                trat = "caixa ou acento"
            elif sorted(re.findall(r"\w+", n)) == sorted(re.findall(r"\w+", aceitos[0])):
                trat = "ordem das palavras"
            else:
                trat = "nome diferente do oficial"
            return cod, "rede", trat
    if n in BANDEIRAS_SO_NIVEL_BANDEIRA:
        return "", "bandeira", "cobre duas redes (DROGAVISTA e NELFARMA)"
    if n in NAO_E_REDE:
        return "", "fora", NAO_E_REDE[n]
    return "", "?", "sem regra"


def main():
    entrada, saida = sys.argv[1], sys.argv[2]
    os.makedirs(saida, exist_ok=True)
    linhas = list(csv.DictReader(open(entrada, encoding="utf-8-sig"), delimiter=";"))
    vistos = set()
    with open(os.path.join(saida, "de_para_rede_rascunho.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["fonte", "tabela", "coluna", "valor_na_origem", "linhas", "codigo_rede", "nivel", "tratamento"])
        for r in linhas:
            chave = (r["fonte"], r["tabela"], r["coluna"], r["valor"])
            if chave in vistos:
                continue
            vistos.add(chave)
            cod, nivel, trat = classifica(r["valor"])
            w.writerow([r["fonte"], r["tabela"], r["coluna"], r["valor"], r["linhas"], cod, nivel, trat])
    with open(os.path.join(saida, "dim_rede_rascunho.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["codigo_rede", "rede", "bandeira", "situacao_no_painel"])
        for cod, (rede, band, sit, _) in REDES.items():
            w.writerow([cod, rede, band, sit])
    print("gravado em", saida)


if __name__ == "__main__":
    main()
