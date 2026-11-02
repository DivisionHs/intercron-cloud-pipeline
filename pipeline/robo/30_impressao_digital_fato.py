"""
30_impressao_digital_fato.py

Objetivo : calcular a impressao digital de CADA MES do FAT_DEMANDA (ou de qualquer fato com as
           mesmas colunas), para dizer se o IQVIA revisou um mes sem comparar arquivo por arquivo.
           A conta esta em impressao.py (linhas, somas em centavos e hash agregado do conteudo).
Entrada  : arquivo Parquet com a coluna ID_PERIODO, ou padrao com curinga sobre as pastas
           ID_PERIODO=AAAAMM (ex.: pasta/ID_PERIODO=*/*.parquet). Quando o caminho tem "=", o
           periodo vem do nome da pasta (o conversor nao grava a coluna dentro do arquivo).
Saida    : JSON em --saida (padrao: impressao_fato.json ao lado do script), no formato
           {"AAAAMM": {"linhas": n, "qt_unidade": n, "rs_pc_cent": n, "rs_pf_cent": n, "hash": "n"}}.
Rodar    : py -3.12 30_impressao_digital_fato.py <parquet_ou_padrao> [--saida arq.json]
Observacao: so le o Parquet; nao grava nada fora do JSON de saida. O hash e do conteudo, nao do
           arquivo: os mesmos dados em outra ordem ou com outra compressao dao a mesma impressao.
"""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import duckdb

from impressao import impressao_do_fato

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("origem")
    ap.add_argument("--saida", default=os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                    "impressao_fato.json"))
    a = ap.parse_args()

    ini = time.time()
    con = duckdb.connect()
    con.execute("PRAGMA memory_limit='8GB'")
    saida = impressao_do_fato(con, a.origem.replace("\\", "/"))
    for p, v in saida.items():
        print(f"{p}: {v['linhas']:>12,} linhas | QT {v['qt_unidade']:>15,} | "
              f"PC R$ {v['rs_pc_cent'] / 100:>18,.2f} | hash {v['hash']}")
    with open(a.saida, "w", encoding="utf-8") as f:
        json.dump(saida, f, indent=1)
    print(f"{len(saida)} periodos em {time.time() - ini:.1f} s. Gravado em {a.saida}")


if __name__ == "__main__":
    main()
