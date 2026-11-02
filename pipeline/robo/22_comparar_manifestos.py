"""
22_comparar_manifestos.py

Objetivo : dizer o que mudou entre a conversao atual e a anterior, por mes, usando
           o manifesto.json que o conversor gera (hash SHA-256 e linhas por particao).
           Serve para subir so o que e novo e para perceber se o IQVIA revisou um mes
           que ja estava carregado.
Entrada  : manifesto novo e manifesto anterior (este ultimo guardado em estado/).
Rodar    : py -3.12 22_comparar_manifestos.py <manifesto_novo.json> [<manifesto_anterior.json>]
Resultado: imprime NOVAS=..., ALTERADAS=... e IGUAIS=<quantidade>.
           Codigo 0 se nao ha mes alterado; codigo 4 se algum mes que ja existia mudou
           (revisao do IQVIA): revisar antes de subir. Sem manifesto anterior, tudo
           conta como novo.
"""
import json
import os
import sys

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def carregar(caminho):
    if caminho and os.path.exists(caminho):
        return json.load(open(caminho, encoding="utf-8"))
    return {}


def main():
    if len(sys.argv) not in (2, 3):
        raise SystemExit("Uso: 22_comparar_manifestos.py <manifesto_novo.json> [<manifesto_anterior.json>]")
    novo = carregar(sys.argv[1])
    if not novo:
        raise SystemExit(f"Manifesto novo vazio ou inexistente: {sys.argv[1]}")
    antigo = carregar(sys.argv[2] if len(sys.argv) == 3 else None)

    novas = sorted(p for p in novo if p not in antigo)
    alteradas = sorted(p for p in novo if p in antigo and novo[p]["sha256"] != antigo[p]["sha256"])
    iguais = [p for p in novo if p in antigo and novo[p]["sha256"] == antigo[p]["sha256"]]

    print("NOVAS=" + ",".join(novas))
    print("ALTERADAS=" + ",".join(alteradas))
    print(f"IGUAIS={len(iguais)}")
    for p in alteradas:
        print(f"  {p}: linhas {antigo[p]['linhas']:,} -> {novo[p]['linhas']:,}")
    if alteradas:
        print("ATENCAO: mes ja carregado mudou. Revisar antes de subir; nao sobrescrever sem decidir.")
        sys.exit(4)


if __name__ == "__main__":
    main()
