"""
impressao.py

Objetivo : conta da impressao digital por mes do FAT_DEMANDA e comparacao entre duas impressoes.
           Usado pelos scripts 30, 31 e 34.
Impressao: por ID_PERIODO: linhas, soma de QT_UNIDADE, somas de RS_PC e RS_PF em centavos (inteiro,
           para a soma nao depender da ordem das linhas) e hash agregado do conteudo (soma dos hashes
           por linha, tambem independente da ordem). Compara conteudo, nao arquivo.
"""

COLUNAS_HASH = ["ID_PROVEDOR", "ID_PRODUTO", "ID_PDV", "ID_GEOGRAFIA_RPE", "ID_CANAL",
                "QT_UNIDADE", "RS_PC", "RS_PF"]


def impressao_do_fato(con, padrao, meses=None):
    """Impressao de cada mes de um fato. `padrao`: arquivo Parquet com ID_PERIODO ou padrao com
    curinga sobre pastas ID_PERIODO=AAAAMM (o periodo vem do nome da pasta quando ha "=")."""
    hive = "true" if "=" in padrao else "false"
    filtro = f"WHERE ID_PERIODO IN ({', '.join(str(int(m)) for m in meses)})" if meses else ""
    linhas = con.execute(f"""
        SELECT CAST(ID_PERIODO AS BIGINT),
               COUNT(*),
               SUM(COALESCE(QT_UNIDADE, 0)),
               SUM(CAST(ROUND(COALESCE(RS_PC, 0) * 100) AS BIGINT)),
               SUM(CAST(ROUND(COALESCE(RS_PF, 0) * 100) AS BIGINT)),
               SUM(CAST(hash({", ".join(COLUNAS_HASH)}) AS HUGEINT))
        FROM read_parquet('{padrao}', hive_partitioning = {hive})
        {filtro}
        GROUP BY 1 ORDER BY 1
    """).fetchall()
    return {str(p): {"linhas": int(n), "qt_unidade": int(qt), "rs_pc_cent": int(pc),
                     "rs_pf_cent": int(pf), "hash": str(h)} for p, n, qt, pc, pf, h in linhas}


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
