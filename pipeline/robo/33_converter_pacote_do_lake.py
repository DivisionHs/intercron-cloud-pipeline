"""
33_converter_pacote_do_lake.py

Objetivo : converter os 8 TXT descompactados de um pacote do IQVIA, que estao no proprio lake,
           para Parquet em uma area de STAGING do lake, sem baixar nada para disco:
             fat_demanda       particionado por ID_PERIODO (periodo so no nome da pasta)
             fat_contagem_pdv  particionado por ID_PERIODO
             dimensoes         um Parquet por dimensao (codigos como texto, CP1252)
           Tudo em snappy, o mesmo layout e codec do bronze atual. Nao toca em
           bronze/iqvia/parquet/ (producao): quem publica e o script 35, depois da conferencia.
Entrada  : bronze/iqvia/entrada/txt/AAAAMM/ (gravada pela descompactacao do Synapse).
Saida    : bronze/<--saida>/ (padrao iqvia/staging/AAAAMM), que precisa estar vazia ou nao existir.
Rodar    : py -3.12 33_converter_pacote_do_lake.py AAAAMM [--saida iqvia/staging/AAAAMM]
                [--credencial-arquivo arq.txt] [--memoria-gb 8] [--threads N] [--limite-linhas N]
           --limite-linhas e so para teste: converte as N primeiras linhas do FAT_DEMANDA.
Resultado: imprime linhas e tempo de cada etapa. Codigo 0 se tudo converteu.
Observacao: o DuckDB le e grava direto no lake (az://). Na nuvem a autenticacao e a identidade
           gerenciada do contêiner (ver lake_acesso.py).
"""
import argparse
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import duckdb

from lake_acesso import limpar, segredo_duckdb

PRE = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
DIMENSOES = ["DIM_PERIODO", "DIM_PRODUTO", "DIM_PDV", "DIM_GEOGRAFIA_RPE", "DIM_CANAL", "DIM_PROVEDOR"]
# Codigos que o DuckDB leria como numero e perderiam o zero a esquerda (mesma lista do
# converter_dimensoes_iqvia.py).
COLUNAS_TEXTO = {"CD_EAN", "CD_FCC", "CD_NEC_1", "CD_CNPJ", "CD_CANAL",
                 "CD_BRICK_RPE", "CD_ESTADO", "CD_REGIAO_INTERMEDIARIA"}
FATOS = {
    "FAT_DEMANDA": ("fat_demanda", {
        "ID_PROVEDOR": "BIGINT", "ID_PERIODO": "BIGINT", "ID_PRODUTO": "BIGINT", "ID_PDV": "BIGINT",
        "ID_GEOGRAFIA_RPE": "BIGINT", "ID_CANAL": "BIGINT", "QT_UNIDADE": "BIGINT",
        "RS_PC": "DOUBLE", "RS_PF": "DOUBLE"}),
    "FAT_CONTAGEM_PDV": ("fat_contagem_pdv", {
        "ID_PROVEDOR": "BIGINT", "ID_PERIODO": "BIGINT", "ID_BRICK_RPE": "BIGINT",
        "ID_CANAL": "BIGINT", "QT_PDV": "BIGINT"}),
}

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def staging_vazio(con, destino):
    achados = con.execute(f"SELECT COUNT(*) FROM glob('{destino}/**')").fetchone()[0]
    if achados:
        raise SystemExit(f"A area de staging nao esta vazia ({achados} arquivos): {destino}. "
                         "Apague a pasta no lake antes de repetir.")


def converter_fato(con, entrada, destino, nome, pasta, colunas, limite):
    cols = ", ".join(f"'{k}': '{v}'" for k, v in colunas.items())
    topo = f" LIMIT {limite}" if limite else ""
    ini = time.time()
    n = con.execute(f"""
        COPY (SELECT * FROM read_csv('{entrada}/{PRE}{nome}.txt', delim=';', header=true, columns={{{cols}}}){topo})
        TO '{destino}/{pasta}' (FORMAT PARQUET, COMPRESSION SNAPPY, PARTITION_BY (ID_PERIODO))
    """).fetchone()[0]
    print(f"{pasta}: {n:,} linhas gravadas em {time.time() - ini:,.0f} s", flush=True)
    return n


def converter_dimensao(con, entrada, destino, dim):
    txt = f"{entrada}/{PRE}{dim}.txt"
    cab = [r[0] for r in con.execute(
        f"DESCRIBE SELECT * FROM read_csv('{txt}', delim=';', header=true, all_varchar=true, encoding='CP1252')"
    ).fetchall()]
    forcar = ", ".join(f"'{c}': 'VARCHAR'" for c in cab if c in COLUNAS_TEXTO)
    tipos = f", types={{{forcar}}}" if forcar else ""
    n = con.execute(f"""
        COPY (SELECT * FROM read_csv('{txt}', delim=';', header=true, encoding='CP1252'{tipos}))
        TO '{destino}/dimensoes/{PRE}{dim}.parquet' (FORMAT PARQUET, COMPRESSION SNAPPY)
    """).fetchone()[0]
    print(f"{dim}: {n:,} linhas", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--saida")
    ap.add_argument("--credencial-arquivo")
    ap.add_argument("--memoria-gb", type=int, default=8)
    ap.add_argument("--threads", type=int, default=os.cpu_count())
    ap.add_argument("--limite-linhas", type=int)
    a = ap.parse_args()

    entrada = f"az://bronze/iqvia/entrada/txt/{a.periodo}"
    destino = f"az://bronze/{a.saida or 'iqvia/staging/' + a.periodo}"

    con = duckdb.connect(":memory:")
    con.execute(f"PRAGMA memory_limit='{a.memoria_gb}GB'")
    con.execute(f"PRAGMA threads={a.threads}")
    con.execute("PRAGMA preserve_insertion_order=false")
    try:
        como = segredo_duckdb(con, a.credencial_arquivo)
        print(f"Autenticado por {como}. Entrada {entrada} | saida {destino}", flush=True)
        staging_vazio(con, destino)
        ini = time.time()
        for dim in DIMENSOES:
            converter_dimensao(con, entrada, destino, dim)
        for nome, (pasta, colunas) in FATOS.items():
            converter_fato(con, entrada, destino, nome, pasta, colunas,
                           a.limite_linhas if nome == "FAT_DEMANDA" else None)
        print(f"Pacote {a.periodo} convertido em {time.time() - ini:,.0f} s.")
    except SystemExit:
        raise
    except Exception as e:
        print("ERRO:", limpar(f"{type(e).__name__}: {e}", a.credencial_arquivo)[:1200])
        sys.exit(1)
    finally:
        con.close()


if __name__ == "__main__":
    main()
