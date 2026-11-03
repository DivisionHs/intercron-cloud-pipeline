"""
36_mesclar_dimensoes_historicas.py

Objetivo : manter o HISTORICO nas dimensoes. Cada pacote mensal do IQVIA so traz as dimensoes do que esta na
           janela de 24 meses (o mes mais antigo sai a cada mes), mas o banco guarda todos os meses ja
           recebidos. Substituir as dimensoes pelas do pacote apagaria, por exemplo, o periodo mais antigo
           da DIM_PERIODO e produtos que so vendiam fora da janela. Este passo mescla, por chave:
             - a linha do pacote novo vence (atributos atualizados);
             - a linha que so existe na dimensao atual do bronze e mantida.
Entrada  : bronze/<--staging>/dimensoes/ (do 33) e bronze/<--bronze>/dimensoes/ (producao).
Saida    : sobrescreve, no STAGING, cada dimensao que tenha linhas so do bronze, com a uniao. Nao toca na
           producao (o 35 publica depois). Grava bronze/<--auditoria>/dimensoes_mescladas.json.
Rodar    : py -3.12 36_mesclar_dimensoes_historicas.py AAAAMM [--staging ...] [--bronze iqvia/parquet]
                [--auditoria ...] [--credencial-arquivo arq.txt]
Resultado: uma linha por dimensao (novas, mantidas so do bronze, total). Pode rodar de novo (idempotente).
           Codigo 0 se ok, 1 em erro.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import duckdb

from lake_acesso import cliente_datalake, gravar_texto, limpar, segredo_duckdb

PRE = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
CHAVES = {"DIM_PERIODO": "ID_PERIODO", "DIM_PRODUTO": "ID_PRODUTO", "DIM_PDV": "ID_PDV",
          "DIM_GEOGRAFIA_RPE": "ID_BRICK_RPE", "DIM_CANAL": "ID_CANAL", "DIM_PROVEDOR": "ID_PROVEDOR"}

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--staging")
    ap.add_argument("--bronze", default="iqvia/parquet")
    ap.add_argument("--auditoria")
    ap.add_argument("--credencial-arquivo")
    a = ap.parse_args()

    staging = f"az://bronze/{a.staging or 'iqvia/staging/' + a.periodo}"
    bronze = f"az://bronze/{a.bronze}"
    auditoria = a.auditoria or f"iqvia/auditoria/{a.periodo}"

    con = duckdb.connect(":memory:")
    try:
        como = segredo_duckdb(con, a.credencial_arquivo)
        print(f"Autenticado por {como}. Staging {staging} | bronze {bronze}", flush=True)
        resumo = {}
        for dim, k in CHAVES.items():
            novo = f"{staging}/dimensoes/{PRE}{dim}.parquet"
            velho = f"{bronze}/dimensoes/{PRE}{dim}.parquet"
            try:
                n_velho = con.execute(f"SELECT COUNT(*) FROM read_parquet('{velho}')").fetchone()[0]
            except Exception:
                print(f"{dim}: sem dimensao atual no bronze (primeira carga); nada a mesclar.")
                continue
            n_novo = con.execute(f"SELECT COUNT(*) FROM read_parquet('{novo}')").fetchone()[0]
            so_velho = con.execute(f"""SELECT COUNT(*) FROM read_parquet('{velho}')
                                       WHERE {k} NOT IN (SELECT {k} FROM read_parquet('{novo}'))""").fetchone()[0]
            if so_velho == 0:
                print(f"{dim}: {n_novo:,} linhas no pacote, nenhuma chave so no bronze; sem mudanca.")
                resumo[dim] = {"pacote": n_novo, "mantidas_do_bronze": 0, "total": n_novo}
                continue
            con.execute(f"""CREATE OR REPLACE TABLE mesclada AS
                            SELECT * FROM read_parquet('{novo}')
                            UNION ALL BY NAME
                            SELECT * FROM read_parquet('{velho}')
                            WHERE {k} NOT IN (SELECT {k} FROM read_parquet('{novo}'))""")
            total = con.execute("SELECT COUNT(*) FROM mesclada").fetchone()[0]
            if total != n_novo + so_velho:
                print(f"ERRO em {dim}: total {total:,} diferente de {n_novo:,} + {so_velho:,}.")
                sys.exit(1)
            con.execute(f"COPY mesclada TO '{novo}' (FORMAT PARQUET, COMPRESSION SNAPPY)")
            print(f"{dim}: {n_novo:,} do pacote + {so_velho:,} mantidas so do bronze = {total:,} linhas (staging atualizado).")
            resumo[dim] = {"pacote": n_novo, "mantidas_do_bronze": so_velho, "total": total}
        gravar_texto(cliente_datalake(a.credencial_arquivo), f"{auditoria}/dimensoes_mescladas.json",
                     json.dumps(resumo, indent=1))
        print(f"Auditoria gravada em bronze/{auditoria}/dimensoes_mescladas.json")
    except SystemExit:
        raise
    except Exception as e:
        print("ERRO:", limpar(f"{type(e).__name__}: {e}", a.credencial_arquivo)[:1200])
        sys.exit(1)
    finally:
        con.close()


if __name__ == "__main__":
    main()
