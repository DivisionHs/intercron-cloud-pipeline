"""
24_registrar_periodo_carregado.py

Objetivo : gravar no estado que o periodo foi carregado na gold e conferido, e guardar
           os manifestos desta rodada como "anterior" para a proxima.
           Rodar SO DEPOIS do script 06 (carga do periodo), do 08 (conciliacao com
           diferenca zero) e do 10 (numeros-chave) no Synapse.
Rodar    : py -3.12 24_registrar_periodo_carregado.py <AAAAMM> <pasta_parquet_trabalho>
Efeito   : atualiza estado/estado_robo.json e copia manifesto.json de fat_demanda e
           fat_contagem_pdv para estado/manifesto_<nome>.json.
"""
import json
import os
import shutil
import sys
import time

AQUI = os.path.dirname(os.path.abspath(__file__))
ESTADO_DIR = os.path.join(AQUI, "estado")


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Uso: 24_registrar_periodo_carregado.py <AAAAMM> <pasta_parquet_trabalho>")
    periodo = int(sys.argv[1])
    pasta = sys.argv[2]
    os.makedirs(ESTADO_DIR, exist_ok=True)

    for nome in ("fat_demanda", "fat_contagem_pdv"):
        origem = os.path.join(pasta, nome, "manifesto.json")
        if os.path.exists(origem):
            shutil.copyfile(origem, os.path.join(ESTADO_DIR, f"manifesto_{nome}.json"))
            print(f"manifesto de {nome} guardado.")
        else:
            print(f"AVISO: sem manifesto em {origem}")

    caminho = os.path.join(ESTADO_DIR, "estado_robo.json")
    estado = json.load(open(caminho, encoding="utf-8")) if os.path.exists(caminho) else {}
    estado["ultimo_periodo_carregado"] = periodo
    estado["atualizado_em"] = time.strftime("%Y-%m-%d %H:%M:%S")
    json.dump(estado, open(caminho, "w", encoding="utf-8"), indent=2)
    print(f"Estado atualizado: ultimo_periodo_carregado = {periodo}")


if __name__ == "__main__":
    main()
