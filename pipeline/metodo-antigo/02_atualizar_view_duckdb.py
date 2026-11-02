"""Aponta a view VW_FAT_DEMANDA do banco DuckDB (que o Power BI antigo le por ODBC) para o Parquet novo.

Metodo antigo (retainer): segundo passo, depois de 01_converter_fat_demanda_para_parquet.py.
Uso:
    py -3.12 02_atualizar_view_duckdb.py "<Parquet novo>" ["<banco .duckdb>"]
O banco padrao e C:\\Tools\\IQVIA\\IQVIA.duckdb (o DSN ODBC "IQVIA" aponta para ele).
Feche o Power BI Desktop antes: o arquivo .duckdb nao abre em dois processos ao mesmo tempo.
Reexecuta: SIM (CREATE OR REPLACE VIEW). Nao mexe no Parquet.
Depois: abrir o Power BI antigo e atualizar (a consulta M nao muda).
"""
import os
import sys

import duckdb

if len(sys.argv) not in (2, 3):
    sys.exit(__doc__)
parquet_path = sys.argv[1]
db_path = sys.argv[2] if len(sys.argv) == 3 else r"C:\Tools\IQVIA\IQVIA.duckdb"
if not os.path.exists(parquet_path):
    sys.exit(f"Parquet nao encontrado: {parquet_path}")
if not os.path.exists(db_path):
    sys.exit(f"Banco DuckDB nao encontrado: {db_path}")

p_sql = parquet_path.replace("'", "''")
con = duckdb.connect(database=db_path)
con.execute(f"CREATE OR REPLACE VIEW VW_FAT_DEMANDA AS SELECT * FROM read_parquet('{p_sql}')")
linhas, per_min, per_max = con.execute("SELECT COUNT(*), MIN(ID_PERIODO), MAX(ID_PERIODO) FROM VW_FAT_DEMANDA").fetchone()
definicao = con.execute("SELECT sql FROM duckdb_views() WHERE view_name = 'VW_FAT_DEMANDA'").fetchone()[0]
con.close()

print(f"View atualizada em {db_path}")
print(f"Linhas visiveis: {linhas:,} | periodos de {per_min} a {per_max}")
print(f"Definicao: {definicao}")
