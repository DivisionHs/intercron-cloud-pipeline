"""
37_gold_staging_por_mes.py

Objetivo : refazer a GOLD dos meses que mudaram no bronze, em uma area de STAGING do container gold, e conferir
           cada mes contra o bronze antes de qualquer troca. E o script 06 (CETAS) parametrizado, com a mesma
           conta do 08 (conciliacao) aplicada ao staging. A gold de producao nao e tocada: quem troca e o 38.
           Por mes: grava vendas_mensal e vendas_loja_mensal em gold/<--prefixo>/<tabela>/ID_PERIODO=AAAAMM/ e
           confere unidades (diferenca 0) e valor RS_PC (diferenca menor que R$ 1) das duas tabelas.
Entrada  : meses de --meses ou de bronze/iqvia/auditoria/AAAAMM/carregar.txt (gravado pelo 34); o bronze ja
           publicado (35); as views do banco `iqvia` (vw_fat_demanda, vw_gold_dim_pdv, vw_gold_dim_geografia).
Saida    : gold/<--prefixo>/ (padrao staging/AAAAMM) e bronze/<--auditoria>/gold_validacao.json (por mes:
           ok, segundos e diferencas).
Rodar    : py -3.12 37_gold_staging_por_mes.py AAAAMM [--meses AAAAMM,AAAAMM] [--paralelo 3]
                [--prefixo staging/AAAAMM] [--auditoria ...] [--forcar] [--credencial-arquivo arq.txt]
           --paralelo: meses ao mesmo tempo (cada um com a propria conexao; padrao 3).
           --forcar: refaz o mes mesmo que a pasta de staging ja exista (apaga so a pasta de staging do mes).
Resultado: uma linha por mes; codigo 0 se todos os meses conferem, 1 se algum falhar.
Observacao: cada mes leva cerca de 3 min (medido em outubro). O CETAS nao sobrescreve: uma pasta de staging
           incompleta (execucao interrompida) e apagada antes de refazer o mes.
"""
import argparse
import json
import os
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import mssql_python

from lake_acesso import cliente_datalake, gravar_texto, ler_texto

SERVIDOR = "synapse-intercron-bi-ondemand.sql.azuresynapse.net"
BANCO = "iqvia"
BASE_GOLD = "https://stintercronbi.dfs.core.windows.net/gold"
TOLERANCIA_RS = 1.0
TRAVA = threading.Lock()

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def dizer(texto):
    with TRAVA:
        print(f"{time.strftime('%H:%M:%S')} {texto}", flush=True)


def conectar():
    cs = (f"Server={SERVIDOR};Database={BANCO};Authentication=ActiveDirectoryDefault;"
          "Encrypt=yes;TrustServerCertificate=no")
    return mssql_python.connect(cs, autocommit=True, timeout=0)


def fechar(con):
    try:
        con.close()
    except Exception:
        pass  # o serverless nao aceita @@TRANCOUNT, que o driver consulta ao fechar


def executar(cur, sql):
    cur.execute(sql)
    try:
        while cur.nextset():
            pass
    except Exception:
        pass


def cetas(m, prefixo):
    p = str(m)
    t_vm, t_vl = f"gold_stg_vendas_mensal_{p}", f"gold_stg_vendas_loja_mensal_{p}"
    return [
        (t_vm, f"""
CREATE EXTERNAL TABLE {t_vm}
WITH (LOCATION = '{prefixo}/vendas_mensal/ID_PERIODO={p}/', DATA_SOURCE = ds_gold, FILE_FORMAT = ff_parquet)
AS
SELECT f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA,
       SUM(f.QT_UNIDADE) AS QT_UNIDADE, SUM(f.RS_PC) AS RS_PC
FROM vw_fat_demanda f
LEFT JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
LEFT JOIN vw_gold_dim_geografia g ON g.ID_BRICK_RPE = f.ID_GEOGRAFIA_RPE
WHERE f.ID_PERIODO = {p}
GROUP BY f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA"""),
        (t_vl, f"""
CREATE EXTERNAL TABLE {t_vl}
WITH (LOCATION = '{prefixo}/vendas_loja_mensal/ID_PERIODO={p}/', DATA_SOURCE = ds_gold, FILE_FORMAT = ff_parquet)
AS
SELECT f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE,
       SUM(f.QT_UNIDADE) AS QT_UNIDADE, SUM(f.RS_PC) AS RS_PC
FROM vw_fat_demanda f
JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
WHERE f.ID_PERIODO = {p} AND d.DS_BANDEIRA <> 'Concorrentes'
GROUP BY f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE"""),
    ]


def conferir(cur, m, prefixo):
    """Mesma conta do 08, com a gold lida do staging. Devolve as diferencas de unidades e de RS_PC."""
    p = str(m)
    vm = f"{BASE_GOLD}/{prefixo}/vendas_mensal/ID_PERIODO={p}/*.parquet"
    vl = f"{BASE_GOLD}/{prefixo}/vendas_loja_mensal/ID_PERIODO={p}/*.parquet"
    cur.execute(f"""
SELECT
 (SELECT SUM(QT_UNIDADE) FROM vw_fat_demanda WHERE ID_PERIODO = {p}),
 (SELECT SUM(RS_PC) FROM vw_fat_demanda WHERE ID_PERIODO = {p}),
 (SELECT SUM(QT_UNIDADE) FROM OPENROWSET(BULK '{vm}', FORMAT = 'PARQUET') WITH (QT_UNIDADE BIGINT) AS g),
 (SELECT SUM(RS_PC) FROM OPENROWSET(BULK '{vm}', FORMAT = 'PARQUET') WITH (RS_PC FLOAT) AS g),
 (SELECT SUM(f.QT_UNIDADE) FROM vw_fat_demanda f JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
   WHERE f.ID_PERIODO = {p} AND d.DS_BANDEIRA <> 'Concorrentes'),
 (SELECT SUM(f.RS_PC) FROM vw_fat_demanda f JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
   WHERE f.ID_PERIODO = {p} AND d.DS_BANDEIRA <> 'Concorrentes'),
 (SELECT SUM(QT_UNIDADE) FROM OPENROWSET(BULK '{vl}', FORMAT = 'PARQUET') WITH (QT_UNIDADE BIGINT) AS g),
 (SELECT SUM(RS_PC) FROM OPENROWSET(BULK '{vl}', FORMAT = 'PARQUET') WITH (RS_PC FLOAT) AS g)""")
    ub, vb, ug, vg, ubr, vbr, ugl, vgl = cur.fetchone()
    try:
        while cur.nextset():
            pass
    except Exception:
        pass
    dif = {"dif_unid": int(ub - (ug or 0)), "dif_rs": round(float(vb - (vg or 0.0)), 2),
           "dif_unid_rede": int(ubr - (ugl or 0)), "dif_rs_rede": round(float(vbr - (vgl or 0.0)), 2),
           "unid_bronze": int(ub), "rs_bronze": round(float(vb), 2)}
    dif["ok"] = (dif["dif_unid"] == 0 and dif["dif_unid_rede"] == 0 and
                 abs(dif["dif_rs"]) < TOLERANCIA_RS and abs(dif["dif_rs_rede"]) < TOLERANCIA_RS)
    return dif


def pasta_existe(fs, caminho):
    return fs.get_directory_client(caminho).exists()


def fazer_mes(m, prefixo, forcar, credencial_arquivo):
    ini = time.time()
    fs = cliente_datalake(credencial_arquivo).get_file_system_client("gold")
    pastas = [f"{prefixo}/vendas_mensal/ID_PERIODO={m}", f"{prefixo}/vendas_loja_mensal/ID_PERIODO={m}"]
    existentes = [pasta_existe(fs, c) for c in pastas]
    con = conectar()
    cur = con.cursor()
    try:
        if all(existentes) and not forcar:
            dizer(f"{m}: staging ja existe; so confere.")
        else:
            for c, e in zip(pastas, existentes):
                if e:
                    fs.get_directory_client(c).delete_directory()  # so a pasta de staging do mes
            for tabela, sql in cetas(m, prefixo):
                executar(cur, f"IF OBJECT_ID('{tabela}') IS NOT NULL DROP EXTERNAL TABLE {tabela}")
                t0 = time.time()
                executar(cur, sql)
                executar(cur, f"DROP EXTERNAL TABLE {tabela}")  # so a definicao; os arquivos ficam
                dizer(f"{m}: {tabela.replace('gold_stg_', '').rsplit('_', 1)[0]} gravada em {time.time() - t0:,.0f} s")
        dif = conferir(cur, m, prefixo)
    finally:
        fechar(con)
    dif["segundos"] = round(time.time() - ini)
    dizer(f"{m}: {'CONFERE' if dif['ok'] else 'NAO CONFERE'} | dif_unid {dif['dif_unid']} | dif_rs {dif['dif_rs']} | "
          f"dif_unid_rede {dif['dif_unid_rede']} | dif_rs_rede {dif['dif_rs_rede']} | {dif['segundos']} s")
    return str(m), dif


def fazer_mes_com_nova_tentativa(m, prefixo, forcar, credencial_arquivo):
    """Uma falha pontual de conexao ou uma conferencia que nao fecha refaz o staging do mes, uma vez."""
    try:
        k, dif = fazer_mes(m, prefixo, forcar, credencial_arquivo)
        if dif["ok"]:
            return k, dif
        dizer(f"{m}: nao conferiu; refazendo o staging do mes")
    except Exception as e:
        dizer(f"{m}: falhou ({type(e).__name__}); refazendo o staging do mes")
    return fazer_mes(m, prefixo, True, credencial_arquivo)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--meses")
    ap.add_argument("--paralelo", type=int, default=3)
    ap.add_argument("--prefixo")
    ap.add_argument("--auditoria")
    ap.add_argument("--forcar", action="store_true")
    ap.add_argument("--credencial-arquivo")
    a = ap.parse_args()

    prefixo = a.prefixo or f"staging/{a.periodo}"
    auditoria = a.auditoria or f"iqvia/auditoria/{a.periodo}"
    servico = cliente_datalake(a.credencial_arquivo)
    if a.meses:
        meses = [int(x) for x in a.meses.split(",") if x.strip()]
    else:
        meses = [int(x) for x in ler_texto(servico, f"{auditoria}/carregar.txt").strip().split(",") if x]
    if not meses:
        print("Nenhum mes a refazer.")
        return
    dizer(f"Gold em staging gold/{prefixo}: {len(meses)} meses, {a.paralelo} por vez: {meses[0]} a {meses[-1]}")

    resultado, ini = {}, time.time()
    with ThreadPoolExecutor(max_workers=a.paralelo) as ex:
        futuros = {ex.submit(fazer_mes_com_nova_tentativa, m, prefixo, a.forcar, a.credencial_arquivo): m for m in meses}
        for f, m in futuros.items():
            try:
                k, dif = f.result()
                resultado[k] = dif
            except Exception as e:
                resultado[str(m)] = {"ok": False, "erro": f"{type(e).__name__}: {str(e)[:300]}"}
                dizer(f"{m}: ERRO {type(e).__name__}: {str(e)[:300]}")
    try:
        antigo = json.loads(ler_texto(servico, f"{auditoria}/gold_validacao.json"))
    except Exception:
        antigo = {}
    antigo.update(resultado)
    gravar_texto(servico, f"{auditoria}/gold_validacao.json", json.dumps(dict(sorted(antigo.items())), indent=1))
    ruins = [m for m, d in resultado.items() if not d.get("ok")]
    dizer(f"Fim: {len(resultado) - len(ruins)} de {len(resultado)} meses conferem em {time.time() - ini:,.0f} s. "
          f"Validacao em bronze/{auditoria}/gold_validacao.json" + (f" | PROBLEMAS: {sorted(ruins)}" if ruins else ""))
    sys.exit(1 if ruins else 0)


if __name__ == "__main__":
    main()
