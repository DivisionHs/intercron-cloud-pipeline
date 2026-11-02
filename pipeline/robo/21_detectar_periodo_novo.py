"""
21_detectar_periodo_novo.py

Objetivo : descobrir qual mes e novo no pacote do IQVIA: compara os periodos da
           DIM_PERIODO.txt com o ultimo periodo ja carregado na gold.
Entrada  : pasta com os TXT extraidos.
Estado   : estado/estado_robo.json, com a chave "ultimo_periodo_carregado" (AAAAMM).
           Se o arquivo nao existir, assume 202608 (ultimo mes da carga historica).
           O estado so e atualizado pelo script 24, depois que a gold fecha.
Rodar    : py -3.12 21_detectar_periodo_novo.py <pasta_txt> [--ultimo AAAAMM]
Resultado: imprime NOVOS=AAAAMM,AAAAMM. Codigo 0 se ha periodo novo, 3 se nao ha.
           So le a DIM_PERIODO (24 linhas); nao toca nos fatos.
"""
import argparse
import csv
import json
import os
import sys

PREFIXO = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
ESTADO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "estado", "estado_robo.json")
ULTIMO_PADRAO = 202608

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def ultimo_carregado(forcado):
    if forcado:
        return forcado
    if os.path.exists(ESTADO):
        return int(json.load(open(ESTADO, encoding="utf-8"))["ultimo_periodo_carregado"])
    print(f"AVISO: {ESTADO} nao existe; usando {ULTIMO_PADRAO}.")
    return ULTIMO_PADRAO


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta_txt")
    ap.add_argument("--ultimo", type=int)
    a = ap.parse_args()

    arq = os.path.join(a.pasta_txt, f"{PREFIXO}DIM_PERIODO.txt")
    if not os.path.exists(arq):
        raise SystemExit(f"Nao achei {arq}.")
    with open(arq, encoding="cp1252", newline="") as f:
        periodos = sorted(int(r["ID_PERIODO"]) for r in csv.DictReader(f, delimiter=";"))

    ultimo = ultimo_carregado(a.ultimo)
    novos = [p for p in periodos if p > ultimo]
    print(f"Periodos no pacote: {periodos[0]} a {periodos[-1]} ({len(periodos)})")
    print(f"Ultimo periodo carregado na gold: {ultimo}")
    if not novos:
        print("NOVOS=")
        print("Nada novo neste pacote.")
        sys.exit(3)
    print("NOVOS=" + ",".join(str(p) for p in novos))


if __name__ == "__main__":
    main()
