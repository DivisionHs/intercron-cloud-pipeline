"""
35_publicar_meses_no_bronze.py

Objetivo : colocar no bronze de producao os meses a carregar (lista do 34), trocando pasta por pasta no lake
           (renomear no Data Lake Gen2 e atomico por pasta), e guardando o que estava antes numa pasta de
           REVERSAO. Troca tambem a FAT_CONTAGEM_PDV inteira e as 6 dimensoes, que mudam todo mes e sao
           pequenas. Os meses fora da lista nao sao tocados; nenhum mes e apagado.
Entrada  : bronze/<--staging> (padrao iqvia/staging/AAAAMM), gerado pelo 33 e conferido pelo 34.
           --meses AAAAMM,AAAAMM ou, sem ele, bronze/<--auditoria>/carregar.txt gravado pelo 34.
Saida    : bronze/<--bronze>/ (padrao iqvia/parquet) com os meses novos; bronze/<--reversao>/ (padrao
           iqvia/reversao/AAAAMM) com o que foi substituido, no mesmo layout.
Rodar    : py -3.12 35_publicar_meses_no_bronze.py AAAAMM [--meses ...] [--credencial-arquivo arq.txt]
                [--staging ...] [--bronze ...] [--reversao ...] [--auditoria ...] [--executar]
           Sem --executar so mostra o plano e confere se tudo existe. Nao grava nada.
Resultado: codigo 0 se o plano esta ok (ou se executou), 1 em erro (nada e trocado se a conferencia
           falhar antes). Para reverter um mes: renomear de volta o que esta em reversao/.
Observacao: depois de publicar, o staging dos itens trocados fica vazio; o resto do staging pode ser apagado
           pelo orquestrador. A gold dos meses trocados precisa ser refeita (apagar as pastas do periodo e
           rodar o 06).
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from lake_acesso import cliente_datalake, ler_texto, limpar

PRE = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
DIMENSOES = ["DIM_PERIODO", "DIM_PRODUTO", "DIM_PDV", "DIM_GEOGRAFIA_RPE", "DIM_CANAL", "DIM_PROVEDOR"]

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def montar_plano(staging, bronze, reversao, meses):
    """Lista de (tipo, origem no staging, destino no bronze, destino da reversao)."""
    plano = []
    for m in meses:
        plano.append(("pasta", f"{staging}/fat_demanda/ID_PERIODO={m}", f"{bronze}/fat_demanda/ID_PERIODO={m}",
                      f"{reversao}/fat_demanda/ID_PERIODO={m}"))
    plano.append(("pasta", f"{staging}/fat_contagem_pdv", f"{bronze}/fat_contagem_pdv",
                  f"{reversao}/fat_contagem_pdv"))
    for d in DIMENSOES:
        plano.append(("arquivo", f"{staging}/dimensoes/{PRE}{d}.parquet", f"{bronze}/dimensoes/{PRE}{d}.parquet",
                      f"{reversao}/dimensoes/{PRE}{d}.parquet"))
    return plano


def existe(fs, tipo, caminho):
    c = fs.get_directory_client(caminho) if tipo == "pasta" else fs.get_file_client(caminho)
    return c.exists()


def garantir_pasta_pai(fs, caminho):
    pai = caminho.rsplit("/", 1)[0]
    fs.get_directory_client(pai).create_directory()


def renomear(fs, tipo, origem, destino):
    garantir_pasta_pai(fs, destino)
    c = fs.get_directory_client(origem) if tipo == "pasta" else fs.get_file_client(origem)
    (c.rename_directory if tipo == "pasta" else c.rename_file)(new_name=f"bronze/{destino}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--meses")
    ap.add_argument("--credencial-arquivo")
    ap.add_argument("--staging")
    ap.add_argument("--bronze", default="iqvia/parquet")
    ap.add_argument("--reversao")
    ap.add_argument("--auditoria")
    ap.add_argument("--executar", action="store_true")
    a = ap.parse_args()

    staging = a.staging or f"iqvia/staging/{a.periodo}"
    reversao = a.reversao or f"iqvia/reversao/{a.periodo}"
    auditoria = a.auditoria or f"iqvia/auditoria/{a.periodo}"
    try:
        servico = cliente_datalake(a.credencial_arquivo)
        fs = servico.get_file_system_client("bronze")
        if a.meses:
            meses = [m.strip() for m in a.meses.split(",") if m.strip()]
        else:
            meses = [m for m in ler_texto(servico, f"{auditoria}/carregar.txt").strip().split(",") if m]
        if not meses:
            print("Nenhum mes a publicar.")
            return
        plano = montar_plano(staging, a.bronze, reversao, meses)

        erros = 0
        print(f"Plano ({'EXECUTAR' if a.executar else 'so conferencia'}): {len(meses)} meses do FAT_DEMANDA, "
              f"FAT_CONTAGEM_PDV e {len(DIMENSOES)} dimensoes")
        for tipo, origem, destino, rev in plano:
            if not existe(fs, tipo, origem):
                print(f"  FALTA no staging: {origem}")
                erros += 1
                continue
            if existe(fs, tipo, rev):
                print(f"  A reversao ja existe (nao sobrescrevo): {rev}")
                erros += 1
                continue
            acao = "troca (o atual vai para a reversao)" if existe(fs, tipo, destino) else "novo"
            print(f"  {acao}: {origem} -> {destino}")
        if erros:
            print(f"Conferencia falhou ({erros} problema(s)); nada foi trocado.")
            sys.exit(1)
        if not a.executar:
            print("Conferencia ok. Rode de novo com --executar para publicar.")
            return

        for tipo, origem, destino, rev in plano:
            if existe(fs, tipo, destino):
                renomear(fs, tipo, destino, rev)
            renomear(fs, tipo, origem, destino)
            print(f"  publicado: {destino}", flush=True)
        print(f"Publicado: {len(plano)} itens. Reversao em bronze/{reversao}/.")
    except SystemExit:
        raise
    except Exception as e:
        print("ERRO:", limpar(f"{type(e).__name__}: {e}", a.credencial_arquivo)[:1200])
        sys.exit(1)


if __name__ == "__main__":
    main()
