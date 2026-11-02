"""
20_extrair_pacote_iqvia.py

Objetivo : extrair o pacote mensal do IQVIA, que vem como ZIP em varias partes
           (.z01, .z02, ... e o .zip final, que guarda o indice).
Entrada  : pasta com todas as partes juntas e pasta de destino dos TXT.
Rodar    : py -3.12 20_extrair_pacote_iqvia.py <pasta_pacote> <pasta_destino>
                   [--simular] [--espaco-minimo-gb 55] [--forcar]
Antes    : as partes precisam estar na mesma pasta. 7-Zip instalado
           (C:\\Program Files\\7-Zip\\7z.exe). O zipfile do Python nao le ZIP em partes.
Espaco   : o pacote extraido ocupa cerca de 50 GB (so o fato de demanda tem uns 39 GB).
           Use um disco com espaco livre; o script para se faltar espaco (use --forcar
           para ignorar). Dica: zip em um disco e destino em outro.
Resultado: os 8 TXT na pasta de destino. Sai com codigo 0 se os 8 existirem, 2 se
           faltar espaco ou parte do zip, 3 se faltar algum arquivo depois de extrair.
Simular  : --simular so confere partes, espaco e comando; nao extrai nada.
"""
import argparse
import glob
import os
import shutil
import subprocess
import sys
import time

SETE_ZIP = r"C:\Program Files\7-Zip\7z.exe"
PREFIXO = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
ESPERADOS = [
    "DIM_CANAL", "DIM_GEOGRAFIA_RPE", "DIM_PDV", "DIM_PERIODO",
    "DIM_PRODUTO", "DIM_PROVEDOR", "FAT_CONTAGEM_PDV", "FAT_DEMANDA",
]

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def achar_zip_final(pasta):
    zips = sorted(glob.glob(os.path.join(pasta, "*.zip")))
    if len(zips) != 1:
        raise SystemExit(f"Esperava exatamente 1 arquivo .zip em {pasta}, achei {len(zips)}.")
    return zips[0]


def listar_partes(zip_final):
    base = os.path.splitext(zip_final)[0]
    partes, n = [], 1
    while os.path.exists(f"{base}.z{n:02d}"):
        partes.append(f"{base}.z{n:02d}")
        n += 1
    return partes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta_pacote")
    ap.add_argument("pasta_destino")
    ap.add_argument("--simular", action="store_true")
    ap.add_argument("--espaco-minimo-gb", type=float, default=55)
    ap.add_argument("--forcar", action="store_true")
    a = ap.parse_args()

    if not os.path.exists(SETE_ZIP):
        raise SystemExit(f"7-Zip nao encontrado em {SETE_ZIP}.")

    zip_final = achar_zip_final(a.pasta_pacote)
    partes = listar_partes(zip_final)
    total_gb = (sum(os.path.getsize(p) for p in partes) + os.path.getsize(zip_final)) / 1e9
    print(f"Zip final: {os.path.basename(zip_final)} | partes .zNN: {len(partes)} | total {total_gb:,.1f} GB")
    if not partes:
        print("AVISO: nenhuma parte .z01 encontrada; o zip pode estar incompleto.")
        sys.exit(2)

    os.makedirs(a.pasta_destino, exist_ok=True)
    livre = shutil.disk_usage(a.pasta_destino).free / 1e9
    print(f"Espaco livre no destino: {livre:,.1f} GB (minimo pedido: {a.espaco_minimo_gb:,.0f} GB)")
    if livre < a.espaco_minimo_gb and not a.forcar:
        print("Espaco insuficiente. Libere disco ou use outro destino (ou --forcar).")
        sys.exit(2)

    comando = [SETE_ZIP, "x", "-y", f"-o{a.pasta_destino}", zip_final]
    print("Comando:", " ".join(f'"{c}"' if " " in c else c for c in comando))
    if a.simular:
        print("Simulacao: nada foi extraido.")
        return

    t0 = time.time()
    if subprocess.run(comando).returncode != 0:
        raise SystemExit("7-Zip terminou com erro. Confira se todas as partes estao na pasta.")
    print(f"Extracao concluida em {time.time() - t0:,.0f}s.")

    faltando = []
    for nome in ESPERADOS:
        caminho = os.path.join(a.pasta_destino, f"{PREFIXO}{nome}.txt")
        if os.path.exists(caminho):
            print(f"  ok {nome}: {os.path.getsize(caminho) / 1e6:,.1f} MB")
        else:
            faltando.append(nome)
    if faltando:
        print("FALTANDO depois de extrair:", ", ".join(faltando))
        sys.exit(3)
    print("Os 8 arquivos estao na pasta de destino.")


if __name__ == "__main__":
    main()
