"""
34_comparar_staging_com_bronze.py

Objetivo : depois do 33, conferir o pacote convertido (staging) e dizer quais meses substituir no bronze.
           1. Sanidade: todo periodo do FAT_DEMANDA e da FAT_CONTAGEM_PDV do staging existe na DIM_PERIODO do staging
              (a DIM_PERIODO pode ter mais, depois que o 36 mescla o historico).
           2. Impressao digital de cada mes do staging e do bronze (lidas do lake, impressao.py).
           3. Comparacao: NOVOS e ALTERADOS (o IQVIA revisa quase todos os meses a cada pacote) sao os
              meses a carregar; os IGUAIS podem ser pulados; os que so existem no bronze nao sao apagados.
           4. Trilha de auditoria no lake: as duas impressoes, a comparacao e o carregar.txt.
Entrada  : bronze/<--staging> (padrao iqvia/staging/AAAAMM) e bronze/<--bronze> (padrao iqvia/parquet).
Saida    : bronze/<--auditoria>/ (padrao iqvia/auditoria/AAAAMM): impressao_staging.json,
           impressao_bronze.json, comparacao.json e carregar.txt.
Rodar    : py -3.12 34_comparar_staging_com_bronze.py AAAAMM [--credencial-arquivo arq.txt]
                [--meses AAAAMM,AAAAMM] [--staging ...] [--bronze ...] [--auditoria ...] [--memoria-gb 12] [--threads N]
                [--baseline iqvia/estado/impressao_publicada.json] [--recalcular-bronze]
           --meses restringe a comparacao (teste); sem ele, todos os meses.
Resultado: imprime uma linha por mes e CARREGAR=AAAAMM,AAAAMM. Codigo 0 se ha o que carregar, 3 se nao
           ha nada, 5 se a sanidade falhou (nao use este staging), 1 em erro.
"""
import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import duckdb

from impressao import comparar_impressoes, impressao_do_fato, linhas_por_mes_pelo_rodape
from lake_acesso import cliente_datalake, gravar_texto, ler_texto, limpar, segredo_duckdb

PRE = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def sanidade(con, staging):
    dim = {r[0] for r in con.execute(
        f"SELECT CAST(ID_PERIODO AS BIGINT) FROM read_parquet('{staging}/dimensoes/{PRE}DIM_PERIODO.parquet')").fetchall()}
    for fato in ("fat_demanda", "fat_contagem_pdv"):
        fat = {r[0] for r in con.execute(
            f"SELECT DISTINCT CAST(ID_PERIODO AS BIGINT) FROM read_parquet('{staging}/{fato}/ID_PERIODO=*/*.parquet', "
            f"hive_partitioning=true)").fetchall()}
        if not fat <= dim:
            print(f"SANIDADE FALHOU em {fato}: periodos sem linha na DIM_PERIODO: {sorted(fat - dim)}")
            return False
    print(f"Sanidade ok: todos os periodos do FAT_DEMANDA e da FAT_CONTAGEM_PDV existem na DIM_PERIODO ({len(dim)} periodos).")
    return True


def impressao_do_bronze(con, servico, bronze, baseline, meses, recalcular):
    """Impressao de cada mes do bronze. O bronze so muda quando o 35 publica, e o 35 guarda a impressao de
    cada mes publicado em `baseline`; entao basta conferir a contagem de linhas pelo rodape dos arquivos e
    reaproveitar a impressao guardada. Meses fora do baseline ou com contagem diferente sao recalculados."""
    padrao = f"{bronze}/fat_demanda/ID_PERIODO=*/*.parquet"
    base = {}
    if not recalcular:
        try:
            base = json.loads(ler_texto(servico, baseline))
            print(f"Baseline lido: {len(base)} meses ({baseline})", flush=True)
        except Exception:
            print("Sem baseline: impressao completa do bronze (a mais lenta).", flush=True)
    if not base:
        return impressao_do_fato(con, padrao, meses, avisar=print)
    saida, refazer = {}, []
    for m, n in linhas_por_mes_pelo_rodape(con, padrao).items():
        if meses and int(m) not in meses:
            continue
        if m in base and base[m]["linhas"] == n:
            saida[m] = base[m]
        else:
            refazer.append(int(m))
    print(f"Reaproveitados do baseline: {len(saida)} meses | a recalcular: {refazer}", flush=True)
    if refazer:
        saida.update(impressao_do_fato(con, padrao, refazer, avisar=print))
    return saida


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--credencial-arquivo")
    ap.add_argument("--meses")
    ap.add_argument("--staging")
    ap.add_argument("--bronze", default="iqvia/parquet")
    ap.add_argument("--auditoria")
    ap.add_argument("--baseline", default="iqvia/estado/impressao_publicada.json")
    ap.add_argument("--recalcular-bronze", action="store_true")
    ap.add_argument("--memoria-gb", type=int, default=12)
    ap.add_argument("--threads", type=int, default=os.cpu_count())
    a = ap.parse_args()

    staging = f"az://bronze/{a.staging or 'iqvia/staging/' + a.periodo}"
    bronze = f"az://bronze/{a.bronze}"
    auditoria = a.auditoria or f"iqvia/auditoria/{a.periodo}"
    meses = [int(m) for m in a.meses.split(",")] if a.meses else None

    con = duckdb.connect(":memory:")
    con.execute(f"PRAGMA memory_limit='{a.memoria_gb}GB'")
    con.execute(f"PRAGMA threads={a.threads}")
    try:
        como = segredo_duckdb(con, a.credencial_arquivo)
        print(f"Autenticado por {como}. Staging {staging} | bronze {bronze}", flush=True)
        if not sanidade(con, staging):
            sys.exit(5)

        ini = time.time()
        imp_staging = impressao_do_fato(con, f"{staging}/fat_demanda/ID_PERIODO=*/*.parquet", meses, avisar=print)
        print(f"Impressao do staging: {len(imp_staging)} periodos em {time.time() - ini:,.0f} s", flush=True)
        ini = time.time()
        servico = cliente_datalake(a.credencial_arquivo)
        imp_bronze = impressao_do_bronze(con, servico, bronze, a.baseline, meses, a.recalcular_bronze)
        print(f"Impressao do bronze:  {len(imp_bronze)} periodos em {time.time() - ini:,.0f} s", flush=True)

        r = comparar_impressoes(imp_staging, imp_bronze)
        for p in sorted(set(imp_staging) | set(imp_bronze)):
            if p in r["novos"]:
                print(f"{p}: NOVO ({imp_staging[p]['linhas']:,} linhas)")
            elif p in r["fora"]:
                print(f"{p}: fora da janela do pacote (so no bronze; nao sera apagado)")
            elif p in r["alterados"]:
                d = r["detalhe"][p]
                print(f"{p}: ALTERADO | linhas {d['linhas']:+,} | unidades {d['unidades']:+,} | "
                      f"PC R$ {d['pc_reais']:+,.2f} ({d['pc_pct']:+.3f}%)")
        print(f"Resumo: {len(r['novos'])} novos, {len(r['alterados'])} alterados, {len(r['iguais'])} iguais, "
              f"{len(r['fora'])} fora da janela.")

        gravar_texto(servico, f"{auditoria}/impressao_staging.json", json.dumps(imp_staging, indent=1))
        gravar_texto(servico, f"{auditoria}/impressao_bronze.json", json.dumps(imp_bronze, indent=1))
        gravar_texto(servico, f"{auditoria}/comparacao.json", json.dumps(r, indent=1, ensure_ascii=False))
        gravar_texto(servico, f"{auditoria}/carregar.txt", ",".join(r["carregar"]))
        print(f"Trilha de auditoria gravada em bronze/{auditoria}/")

        print("CARREGAR=" + ",".join(r["carregar"]))
        if not r["carregar"]:
            print("Nada a carregar neste pacote.")
            sys.exit(3)
    except SystemExit:
        raise
    except Exception as e:
        print("ERRO:", limpar(f"{type(e).__name__}: {e}", a.credencial_arquivo)[:1200])
        sys.exit(1)
    finally:
        con.close()


if __name__ == "__main__":
    main()
