"""
23_orquestrar_mes_iqvia.py

Objetivo : encadear as etapas do mes novo do IQVIA na ordem certa e parar no primeiro
           problema: extrair, detectar o periodo novo, converter, comparar com a
           rodada anterior e subir so o que e novo para o bronze.
           A carga da gold e a conferencia continuam no Synapse (scripts 06, 08 e 10);
           o script mostra o que rodar no fim.
Rodar    : py -3.12 23_orquestrar_mes_iqvia.py <pasta_pacote> <pasta_trabalho>
                   [--executar] [--producao] [--pular-extracao] [--aceitar-revisao]
Padrao   : SO MOSTRA o plano (nao executa nada). Com --executar roda de verdade, mas
           grava no caminho de TESTE do bronze (iqvia/parquet-teste). Gravar no caminho
           de producao (iqvia/parquet) exige --producao, de proposito.
Pastas   : <pasta_trabalho>\\txt (TXT extraidos) e <pasta_trabalho>\\parquet (saida).
           Se o TXT ja estiver extraido em <pasta_trabalho>\\txt, use --pular-extracao.
Credencial: variavel de ambiente AZURE_STORAGE_CONNECTION_STRING (ver o subir_para_data_lake).
Etapas   : 1 extrair (20), 2 detectar periodo novo (21), 3 converter dimensoes, 4 converter
           os dois fatos, 5 comparar manifestos (22), 6 subir periodos novos e dimensoes.
Parada   : periodo novo inexistente (para sem erro); mes antigo alterado (para, a menos
           que use --aceitar-revisao); qualquer erro de etapa.
"""
import argparse
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PREFIXO = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
FATOS = ["fat_demanda", "fat_contagem_pdv"]
ARQ_FATO = {"fat_demanda": "FAT_DEMANDA", "fat_contagem_pdv": "FAT_CONTAGEM_PDV"}

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def script(nome):
    return os.path.join(AQUI, nome)


def rodar(cmd, executar, capturar=False):
    print("   $", " ".join(f'"{c}"' if " " in c else c for c in cmd))
    if not executar:
        return 0, ""
    if capturar:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        print(r.stdout, end="")
        print(r.stderr, end="")
        return r.returncode, r.stdout
    return subprocess.run(cmd).returncode, ""


def valor(saida, chave):
    for linha in saida.splitlines():
        if linha.startswith(chave + "="):
            return [x for x in linha.split("=", 1)[1].strip().split(",") if x]
    return []


def parar(msg, codigo=1):
    print(f"\nPARADO: {msg}")
    sys.exit(codigo)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta_pacote")
    ap.add_argument("pasta_trabalho")
    ap.add_argument("--executar", action="store_true")
    ap.add_argument("--producao", action="store_true")
    ap.add_argument("--pular-extracao", action="store_true")
    ap.add_argument("--aceitar-revisao", action="store_true")
    a = ap.parse_args()

    py = sys.executable
    txt = os.path.join(a.pasta_trabalho, "txt")
    pq = os.path.join(a.pasta_trabalho, "parquet")
    remoto = "iqvia/parquet" if a.producao else "iqvia/parquet-teste"
    print(f"Modo: {'EXECUCAO' if a.executar else 'PLANO (nada sera executado)'} | bronze: {remoto}")
    if a.executar and not os.environ.get("AZURE_STORAGE_CONNECTION_STRING"):
        parar("defina AZURE_STORAGE_CONNECTION_STRING antes de executar (nunca cole a chave no chat).")

    print("\n1. Extrair o pacote")
    if a.pular_extracao:
        print("   (pulado: TXT ja extraido)")
    else:
        rc, _ = rodar([py, script("20_extrair_pacote_iqvia.py"), a.pasta_pacote, txt], a.executar)
        if rc != 0:
            parar("extracao falhou (veja a mensagem acima).", rc)

    print("\n2. Detectar o periodo novo")
    rc, saida = rodar([py, script("21_detectar_periodo_novo.py"), txt], a.executar, capturar=True)
    if a.executar:
        if rc == 3:
            print("\nNada novo neste pacote. Fim sem erro.")
            return
        if rc != 0:
            parar("deteccao de periodo falhou.", rc)
    novos = valor(saida, "NOVOS") if a.executar else ["<AAAAMM>"]

    print("\n3. Converter as dimensoes")
    rc, _ = rodar([py, script("converter_dimensoes_iqvia.py"), txt, os.path.join(pq, "dimensoes"), PREFIXO + "DIM"], a.executar)
    if rc != 0:
        parar("conversao das dimensoes falhou.", rc)

    print("\n4. Converter os fatos (particionados por mes)")
    for fato in FATOS:
        entrada = os.path.join(txt, f"{PREFIXO}{ARQ_FATO[fato]}.txt")
        rc, _ = rodar([py, script("converter_particionar_iqvia.py"), entrada, os.path.join(pq, fato)], a.executar)
        if rc != 0:
            parar(f"conversao de {fato} falhou.", rc)

    print("\n5. Comparar com a rodada anterior")
    para_subir = {}
    for fato in FATOS:
        novo = os.path.join(pq, fato, "manifesto.json")
        antigo = os.path.join(AQUI, "estado", f"manifesto_{fato}.json")
        rc, saida = rodar([py, script("22_comparar_manifestos.py"), novo, antigo], a.executar, capturar=True)
        if a.executar:
            if rc == 4 and not a.aceitar_revisao:
                parar(f"{fato}: mes ja carregado foi alterado pelo IQVIA. Revise e, se for o caso, use --aceitar-revisao.", 4)
            if rc not in (0, 4):
                parar(f"comparacao de {fato} falhou.", rc)
            # sobe so os periodos novos (maiores que o ultimo carregado); sem manifesto anterior
            # todos os meses contam como novos, e assim a primeira rodada nao reenvia o historico
            para_subir[fato] = [p for p in valor(saida, "NOVAS") if int(p) in [int(n) for n in novos]]
            if a.aceitar_revisao:
                para_subir[fato] += valor(saida, "ALTERADAS")
        else:
            para_subir[fato] = ["<AAAAMM>"]

    print("\n6. Subir para o bronze (so os meses novos e as dimensoes)")
    for fato in FATOS:
        for p in para_subir[fato]:
            rodar([py, script("subir_para_data_lake.py"), os.path.join(pq, fato, f"ID_PERIODO={p}"),
                   f"{remoto}/{fato}/ID_PERIODO={p}"], a.executar)
    rodar([py, script("subir_para_data_lake.py"), os.path.join(pq, "dimensoes"), f"{remoto}/dimensoes"], a.executar)

    print("\nPROXIMOS PASSOS (manuais, no Synapse e no Power BI):")
    print(f"  - Script 06 com @periodo = cada um de: {', '.join(novos)}")
    print("  - Script 08 (dif_unid precisa ser 0) e script 10 (numeros-chave)")
    print(f"  - py -3.12 24_registrar_periodo_carregado.py {novos[0]} {pq}")
    print("  - Power BI Service: Atualizar agora no modelo e conferir os cartoes")
    if not a.producao:
        print("  AVISO: esta rodada gravou no caminho de TESTE; as views do Synapse leem o de producao.")


if __name__ == "__main__":
    main()
