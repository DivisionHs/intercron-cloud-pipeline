"""Converte o TXT de FAT_DEMANDA do IQVIA em Parquet (ZSTD), em streaming, e confere as linhas.

Metodo antigo (retainer): o Power BI antigo le o fato via DuckDB; este e o primeiro passo.
Uso:
    py -3.12 01_converter_fat_demanda_para_parquet.py "<TXT de entrada>" "<Parquet de saida>"
Exemplo (mes de setembro, extraido FORA do OneDrive para nao sincronizar 36 GB):
    py -3.12 01_converter_fat_demanda_para_parquet.py ^
        "C:\\IQVIA\\2026-09\\RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_FAT_DEMANDA.txt" ^
        "C:\\IQVIA\\2026-09\\RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_FAT_DEMANDA.parquet"
Requisito: pacote duckdb (py -3.12 -m pip install duckdb).
Reexecuta: SIM (sobrescreve o Parquet de saida). Nao altera o TXT.
Depois: 02_atualizar_view_duckdb.py.
"""
import os
import sys
import time

import duckdb

if len(sys.argv) != 3:
    sys.exit(__doc__)
txt_path, parquet_path = sys.argv[1], sys.argv[2]
if not os.path.exists(txt_path):
    sys.exit(f"TXT nao encontrado: {txt_path}")
os.makedirs(os.path.dirname(os.path.abspath(parquet_path)), exist_ok=True)

print(f"TXT:      {txt_path} ({os.path.getsize(txt_path) / 1e9:.2f} GB)")
print(f"Parquet:  {parquet_path}")

con = duckdb.connect(database=":memory:")
con.execute("PRAGMA threads=8")

colunas = {
    "ID_PROVEDOR": "BIGINT", "ID_PERIODO": "BIGINT", "ID_PRODUTO": "BIGINT", "ID_PDV": "BIGINT",
    "ID_GEOGRAFIA_RPE": "BIGINT", "ID_CANAL": "BIGINT", "QT_UNIDADE": "BIGINT", "RS_PC": "DOUBLE", "RS_PF": "DOUBLE",
}
colunas_sql = ", ".join(f"'{k}': '{v}'" for k, v in colunas.items())
txt_sql = txt_path.replace("'", "''")
parquet_sql = parquet_path.replace("'", "''")

t0 = time.time()
print("Convertendo TXT para Parquet (streaming)...")
con.execute(f"""
    COPY (
        SELECT * FROM read_csv('{txt_sql}', delim=';', header=true, columns={{{colunas_sql}}})
    ) TO '{parquet_sql}' (FORMAT PARQUET, COMPRESSION ZSTD);
""")
print(f"Conversao concluida em {(time.time() - t0) / 60:.1f} min | Parquet: {os.path.getsize(parquet_path) / 1e9:.2f} GB")

print("Conferindo linhas e periodos...")
linhas_txt = con.execute(f"SELECT COUNT(*) FROM read_csv('{txt_sql}', delim=';', header=true, columns={{{colunas_sql}}})").fetchone()[0]
linhas_pq, per_min, per_max, per_n = con.execute(
    f"SELECT COUNT(*), MIN(ID_PERIODO), MAX(ID_PERIODO), COUNT(DISTINCT ID_PERIODO) FROM read_parquet('{parquet_sql}')"
).fetchone()
print(f"Linhas no TXT:     {linhas_txt:,}")
print(f"Linhas no Parquet: {linhas_pq:,}")
print(f"Periodos no Parquet: {per_n} (de {per_min} a {per_max})")
print("CONFERE" if linhas_txt == linhas_pq else "ATENCAO: as contagens divergem, nao use este Parquet")
con.close()
