"""
32_converter_fato_duckdb.py

Objetivo : converter o TXT bruto do FAT_DEMANDA (24 meses juntos) para Parquet
           particionado por mes, como o converter_particionar_iqvia.py (pyarrow), mas
           com o DuckDB. Mesmo layout do bronze: pasta/ID_PERIODO=AAAAMM/*.parquet, com
           o periodo so no nome da pasta e compressao snappy (a mesma do bronze atual).
Entrada  : TXT do FAT_DEMANDA (separador ";", 9 colunas numericas) e a pasta de saida.
Rodar    : py -3.12 32_converter_fato_duckdb.py <fat_demanda.txt> <pasta_saida>
                [--threads N] [--memoria-gb N]
Resultado: imprime o tempo e o tamanho da saida. Nao confere linhas: use o 30 na saida
           e compare com o 31.
Observacao: pasta de saida deve ser nova ou vazia. Em disco SSD; o HD distorce o tempo.
"""
import argparse
import os
import sys
import time

import duckdb

COLUNAS = {
    "ID_PROVEDOR": "BIGINT", "ID_PERIODO": "BIGINT", "ID_PRODUTO": "BIGINT", "ID_PDV": "BIGINT",
    "ID_GEOGRAFIA_RPE": "BIGINT", "ID_CANAL": "BIGINT", "QT_UNIDADE": "BIGINT",
    "RS_PC": "DOUBLE", "RS_PF": "DOUBLE",
}

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("txt")
    ap.add_argument("saida")
    ap.add_argument("--threads", type=int, default=os.cpu_count())
    ap.add_argument("--memoria-gb", type=int, default=12)
    a = ap.parse_args()

    if not os.path.exists(a.txt):
        raise SystemExit(f"TXT nao encontrado: {a.txt}")
    if os.path.exists(a.saida) and os.listdir(a.saida):
        raise SystemExit(f"A pasta de saida nao esta vazia: {a.saida}")
    os.makedirs(a.saida, exist_ok=True)

    cols = ", ".join(f"'{k}': '{v}'" for k, v in COLUNAS.items())
    txt = a.txt.replace("\\", "/").replace("'", "''")
    saida = a.saida.replace("\\", "/").replace("'", "''")

    con = duckdb.connect(database=":memory:")
    con.execute(f"PRAGMA threads={a.threads}")
    con.execute(f"PRAGMA memory_limit='{a.memoria_gb}GB'")

    ini = time.time()
    con.execute(f"""
        COPY (SELECT * FROM read_csv('{txt}', delim=';', header=true, columns={{{cols}}}))
        TO '{saida}' (FORMAT PARQUET, COMPRESSION SNAPPY, PARTITION_BY (ID_PERIODO))
    """)
    tamanho = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(a.saida) for f in fs)
    print(f"Conversao concluida em {time.time() - ini:,.0f}s ({a.threads} threads, "
          f"limite {a.memoria_gb} GB). Saida: {tamanho / 1e9:.2f} GB em {a.saida}")


if __name__ == "__main__":
    main()
