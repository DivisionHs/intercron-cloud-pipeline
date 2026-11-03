"""
38_publicar_gold_por_mes.py

Objetivo : colocar na gold de producao os meses refeitos pelo 37, trocando pasta por pasta no container gold
           (renomear no Data Lake Gen2 e atomico por pasta) e guardando o que estava antes em uma pasta de
           REVERSAO. So publica mes que o 37 conferiu (ok = true em gold_validacao.json). Nunca apaga; os meses
           que nao estao na lista (o 202409, por exemplo) nao sao tocados.
Entrada  : gold/<--staging> (padrao staging/AAAAMM, gerado pelo 37), bronze/<--auditoria>/gold_validacao.json e
           --meses ou bronze/<--auditoria>/carregar.txt.
Saida    : gold/vendas_mensal/ID_PERIODO=AAAAMM e gold/vendas_loja_mensal/ID_PERIODO=AAAAMM com os meses novos;
           gold/<--reversao> (padrao reversao/AAAAMM) com o que foi substituido, no mesmo layout.
Rodar    : py -3.12 38_publicar_gold_por_mes.py AAAAMM [--meses ...] [--credencial-arquivo arq.txt]
                [--staging ...] [--reversao ...] [--auditoria ...] [--executar]
           Sem --executar so confere e mostra o plano. Nao grava nada.
Resultado: codigo 0 se ok, 1 em erro (nada e trocado se a conferencia falhar antes). Pode rodar de novo depois de
           uma interrupcao: cada item e classificado (ja publicado, troca, RETOMAR, novo, ou erro).
Observacao: as views do Power BI leem gold/<tabela>/ID_PERIODO=*/, entao o staging e a reversao (fora dessas
           pastas) nao aparecem para elas.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from lake_acesso import cliente_datalake, ler_texto, limpar

TABELAS = ["vendas_mensal", "vendas_loja_mensal"]

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def renomear(fs, origem, destino):
    fs.get_directory_client(destino.rsplit("/", 1)[0]).create_directory()
    fs.get_directory_client(origem).rename_directory(new_name=f"gold/{destino}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("periodo")
    ap.add_argument("--meses")
    ap.add_argument("--credencial-arquivo")
    ap.add_argument("--staging")
    ap.add_argument("--reversao")
    ap.add_argument("--auditoria")
    ap.add_argument("--executar", action="store_true")
    a = ap.parse_args()

    staging = a.staging or f"staging/{a.periodo}"
    reversao = a.reversao or f"reversao/{a.periodo}"
    auditoria = a.auditoria or f"iqvia/auditoria/{a.periodo}"
    try:
        servico = cliente_datalake(a.credencial_arquivo)
        fs = servico.get_file_system_client("gold")
        if a.meses:
            meses = [m.strip() for m in a.meses.split(",") if m.strip()]
        else:
            meses = [m for m in ler_texto(servico, f"{auditoria}/carregar.txt").strip().split(",") if m]
        validacao = json.loads(ler_texto(servico, f"{auditoria}/gold_validacao.json"))
        nao_validados = [m for m in meses if not validacao.get(m, {}).get("ok")]
        if nao_validados:
            print(f"Meses sem conferencia ok em gold_validacao.json: {nao_validados}. Nada foi trocado.")
            sys.exit(1)

        no_gold = sorted(p.name.rsplit("=", 1)[1] for p in fs.get_paths("vendas_mensal", recursive=False)
                         if p.is_directory and "ID_PERIODO=" in p.name)
        print(f"Meses da gold que NAO serao tocados: {[m for m in no_gold if m not in meses] or 'nenhum'}")

        itens, erros = [], 0
        print(f"Plano ({'EXECUTAR' if a.executar else 'so conferencia'}): {len(meses)} meses x {len(TABELAS)} tabelas")
        for m in meses:
            for t in TABELAS:
                origem, destino, rev = (f"{staging}/{t}/ID_PERIODO={m}", f"{t}/ID_PERIODO={m}",
                                        f"{reversao}/{t}/ID_PERIODO={m}")
                e_orig, e_dest, e_rev = (fs.get_directory_client(c).exists() for c in (origem, destino, rev))
                if not e_orig:
                    if e_dest:
                        continue  # ja publicado
                    print(f"  FALTA no staging e na gold: {origem}")
                    erros += 1
                elif e_dest and e_rev:
                    print(f"  CONFLITO: destino e reversao ja existem: {destino}")
                    erros += 1
                elif e_dest:
                    itens.append(("troca", origem, destino, rev))
                elif e_rev:
                    itens.append(("retomar", origem, destino, rev))
                else:
                    itens.append(("novo", origem, destino, rev))
        resumo = {k: sum(1 for i in itens if i[0] == k) for k in ("troca", "retomar", "novo")}
        print(f"  itens a publicar: {resumo} | ja publicados: {len(meses) * len(TABELAS) - len(itens) - erros}")
        if erros:
            print(f"Conferencia falhou ({erros} problema(s)); nada foi trocado.")
            sys.exit(1)
        if not a.executar:
            print("Conferencia ok. Rode de novo com --executar para publicar.")
            return
        for acao, origem, destino, rev in itens:
            if acao == "troca":
                renomear(fs, destino, rev)
            renomear(fs, origem, destino)
            print(f"  publicado: {destino}", flush=True)
        print(f"Publicado: {len(itens)} itens. Reversao em gold/{reversao}/.")
    except SystemExit:
        raise
    except Exception as e:
        print("ERRO:", limpar(f"{type(e).__name__}: {e}", a.credencial_arquivo)[:1200])
        sys.exit(1)


if __name__ == "__main__":
    main()
