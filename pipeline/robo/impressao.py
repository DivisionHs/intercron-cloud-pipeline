"""
impressao.py

Objetivo : conta da impressao digital por mes do FAT_DEMANDA e comparacao entre duas impressoes.
           Usado pelos scripts 30, 31 e 34.
Impressao: por ID_PERIODO: linhas, soma de QT_UNIDADE, somas de RS_PC e RS_PF em centavos (inteiro,
           para a soma nao depender da ordem das linhas) e hash agregado do conteudo (soma dos hashes
           por linha, tambem independente da ordem). Compara conteudo, nao arquivo.
Memoria  : para pastas ID_PERIODO=AAAAMM a conta e feita um mes por vez (cada mes tem cerca de 850 MB
           de Parquet). Ler os 24 meses numa consulta so estourou a memoria de um contêiner de 12 GB.
"""

COLUNAS_HASH = ["ID_PROVEDOR", "ID_PRODUTO", "ID_PDV", "ID_GEOGRAFIA_RPE", "ID_CANAL",
                "QT_UNIDADE", "RS_PC", "RS_PF"]


def _conta(con, origem, periodo_sql, hive):
    linhas = con.execute(f"""
        SELECT {periodo_sql},
               COUNT(*),
               SUM(COALESCE(QT_UNIDADE, 0)),
               SUM(CAST(ROUND(COALESCE(RS_PC, 0) * 100) AS BIGINT)),
               SUM(CAST(ROUND(COALESCE(RS_PF, 0) * 100) AS BIGINT)),
               SUM(CAST(hash({", ".join(COLUNAS_HASH)}) AS HUGEINT))
        FROM read_parquet('{origem}', hive_partitioning = {hive})
        GROUP BY 1 ORDER BY 1
    """).fetchall()
    return {str(p): {"linhas": int(n), "qt_unidade": int(qt), "rs_pc_cent": int(pc),
                     "rs_pf_cent": int(pf), "hash": str(h)} for p, n, qt, pc, pf, h in linhas}


def meses_do_padrao(con, padrao):
    """Periodos AAAAMM das pastas ID_PERIODO=AAAAMM que casam com o padrao (lista de arquivos, sem ler dado)."""
    achados = con.execute(
        f"SELECT DISTINCT regexp_extract(file, 'ID_PERIODO=([0-9]+)', 1) FROM glob('{padrao}')").fetchall()
    return sorted(int(r[0]) for r in achados if r[0])


def linhas_por_mes_pelo_rodape(con, padrao):
    """Linhas de cada mes lidas so dos rodapes dos arquivos Parquet (barato: nao le os dados).
    Devolve {"AAAAMM": linhas}."""
    r = con.execute(f"""
        SELECT regexp_extract(file_name, 'ID_PERIODO=([0-9]+)', 1), SUM(num_rows)
        FROM parquet_file_metadata('{padrao}') GROUP BY 1 ORDER BY 1""").fetchall()
    return {p: int(n) for p, n in r if p}


def impressao_do_fato(con, padrao, meses=None, avisar=None):
    """Impressao de cada mes de um fato. `padrao`: arquivo Parquet com a coluna ID_PERIODO, ou padrao com
    ID_PERIODO=* sobre pastas ID_PERIODO=AAAAMM (o periodo vem do nome da pasta; um mes por vez).
    `avisar`: funcao opcional chamada com um texto a cada mes calculado."""
    if "ID_PERIODO=*" not in padrao:
        filtro_meses = f" WHERE ID_PERIODO IN ({', '.join(str(int(m)) for m in meses)})" if meses else ""
        if filtro_meses:
            raise ValueError("--meses so vale para pastas ID_PERIODO=*; em arquivo unico use todos os meses.")
        return _conta(con, padrao, "CAST(ID_PERIODO AS BIGINT)", "false")
    saida = {}
    for m in meses_do_padrao(con, padrao):
        if meses and m not in [int(x) for x in meses]:
            continue
        saida.update(_conta(con, padrao.replace("ID_PERIODO=*", f"ID_PERIODO={m}"), f"CAST({m} AS BIGINT)", "false"))
        if avisar:
            avisar(f"  impressao de {m}: {saida[str(m)]['linhas']:,} linhas")
    return saida


def comparar_impressoes(pacote, base):
    """Compara a impressao do pacote novo com a da base (bronze). Devolve listas de periodos."""
    r = {"novos": [], "alterados": [], "iguais": [], "fora": [], "detalhe": {}}
    for p in sorted(set(pacote) | set(base)):
        if p not in base:
            r["novos"].append(p)
        elif p not in pacote:
            r["fora"].append(p)
        elif pacote[p] == base[p]:
            r["iguais"].append(p)
        else:
            r["alterados"].append(p)
            n, b = pacote[p], base[p]
            r["detalhe"][p] = {
                "linhas": n["linhas"] - b["linhas"],
                "unidades": n["qt_unidade"] - b["qt_unidade"],
                "pc_reais": (n["rs_pc_cent"] - b["rs_pc_cent"]) / 100,
                "pc_pct": (n["rs_pc_cent"] / b["rs_pc_cent"] - 1) * 100 if b["rs_pc_cent"] else 0.0,
            }
    r["carregar"] = sorted(r["novos"] + r["alterados"])
    return r
