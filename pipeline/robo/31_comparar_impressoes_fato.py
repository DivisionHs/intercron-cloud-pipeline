"""
31_comparar_impressoes_fato.py

Objetivo : comparar a impressao digital do pacote novo com a do estado atual do bronze (ambas geradas
           pelo 30) e dizer quais meses carregar: os NOVOS (no pacote e nao no bronze) e os
           ALTERADOS (nos dois, com conteudo diferente, ou seja, revisao do IQVIA). Os IGUAIS nao
           sao tocados. Meses que so existem no bronze saem da janela de 24 meses do pacote: so
           informa, nao apaga.
Entrada  : JSON do pacote novo e JSON do bronze, no formato do 30.
Rodar    : py -3.12 31_comparar_impressoes_fato.py <json_pacote> <json_bronze>
Resultado: imprime uma linha por mes e, no fim, CARREGAR=AAAAMM,AAAAMM (novos mais alterados, em
           ordem). Codigo 0 se ha o que carregar, 3 se nao ha nada. Para alterados, mostra a
           diferenca de linhas, unidades e R$ (PC), para dizer o tamanho da revisao.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from impressao import comparar_impressoes

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def ler(caminho):
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Uso: py -3.12 31_comparar_impressoes_fato.py <json_pacote> <json_bronze>")
    pacote, bronze = ler(sys.argv[1]), ler(sys.argv[2])
    r = comparar_impressoes(pacote, bronze)

    for p in sorted(set(pacote) | set(bronze)):
        if p in r["novos"]:
            print(f"{p}: NOVO ({pacote[p]['linhas']:,} linhas)")
        elif p in r["fora"]:
            print(f"{p}: fora da janela do pacote (so no bronze; nao sera apagado)")
        elif p in r["alterados"]:
            d = r["detalhe"][p]
            print(f"{p}: ALTERADO | linhas {d['linhas']:+,} | unidades {d['unidades']:+,} | "
                  f"PC R$ {d['pc_reais']:+,.2f} ({d['pc_pct']:+.3f}%)")
    print(f"Resumo: {len(r['novos'])} novos, {len(r['alterados'])} alterados, {len(r['iguais'])} iguais, "
          f"{len(r['fora'])} fora da janela.")
    print("CARREGAR=" + ",".join(r["carregar"]))
    if not r["carregar"]:
        print("Nada a carregar neste pacote.")
        sys.exit(3)


if __name__ == "__main__":
    main()
