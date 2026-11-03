"""
40_job_mensal_no_conteiner.py

Objetivo : o job que roda dentro do contêiner (ACI) do fluxo mensal do IQVIA: converte o pacote que
           o Synapse descompactou no lake (33), compara com o bronze (34), mescla as dimensoes com o
           historico (36) e, se autorizado, publica
           os meses a carregar no bronze (35). Registra o resultado e o log no lake.
Parametros: lidos de bronze/iqvia/robo/job_parametros.json, se existir (o pipeline do Synapse grava
           esse arquivo antes de iniciar o contêiner). Sem arquivo, vale o padrao seguro.
             periodo        AAAAMM; padrao: a pasta mais recente de bronze/iqvia/entrada/txt/
             publicar       true para rodar o 35 depois do 34; padrao FALSE (nunca publica sem pedir)
             limite_linhas  so para teste: converte N linhas do FAT_DEMANDA
             staging, bronze, reversao, auditoria   caminhos dentro do container bronze (so para teste;
                            padrao iqvia/staging/AAAAMM, iqvia/parquet, iqvia/reversao/AAAAMM,
                            iqvia/auditoria/AAAAMM)
             etapas         lista de passos a rodar (padrao 33, 34, 36, 35, 37, 38); para testar um passo so
             meses          meses a usar quando o 34 nao roda (teste do 37)
             memoria_gb     limite de memoria do DuckDB (padrao 6, para contêiner de 12 GB)
             threads        threads do DuckDB (padrao 4, igual as vCPUs do contêiner)
Saida    : bronze/iqvia/logs/AAAAMM/<data_hora>_resultado.json e _job.log. Codigo 0 se tudo certo
           (inclusive "nada a carregar"), diferente de 0 em falha de qualquer passo.
Observacao: a autenticacao e a identidade gerenciada do contêiner (lake_acesso.py). Nao imprime segredo.
"""
import json
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from lake_acesso import cliente_datalake, gravar_texto, ler_texto

AQUI = os.path.dirname(os.path.abspath(__file__))
PARAMETROS = "iqvia/robo/job_parametros.json"

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

LOG = []


def dizer(texto):
    linha = f"{time.strftime('%H:%M:%S')} {texto}"
    print(linha, flush=True)
    LOG.append(linha)


def rodar(nome, args):
    """Roda um script do robo mostrando a saida em tempo real e guardando no log."""
    dizer(f"=== {nome}: {' '.join(args[1:])}")
    ini = time.time()
    p = subprocess.Popen([sys.executable] + args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                         text=True, encoding="utf-8", errors="replace")
    saida = []
    for linha in p.stdout:
        linha = linha.rstrip()
        saida.append(linha)
        dizer(f"    {linha}")
    p.wait()
    seg = time.time() - ini
    dizer(f"=== {nome} terminou com codigo {p.returncode} em {seg:,.0f} s")
    return {"passo": nome, "codigo": p.returncode, "segundos": round(seg)}, saida


def main():
    inicio = time.time()
    servico = cliente_datalake()
    fs = servico.get_file_system_client("bronze")
    try:
        params = json.loads(ler_texto(servico, PARAMETROS))
        dizer(f"Parametros lidos de {PARAMETROS}: {params}")
    except Exception:
        params = {}
        dizer("Sem arquivo de parametros: valem os padroes seguros (nao publica).")

    periodo = params.get("periodo")
    if not periodo:
        pastas = sorted(p.name.rsplit("/", 1)[-1] for p in fs.get_paths("iqvia/entrada/txt", recursive=False)
                        if p.is_directory)
        if not pastas:
            dizer("ERRO: nao ha pasta em iqvia/entrada/txt.")
            sys.exit(1)
        periodo = pastas[-1]
    publicar = bool(params.get("publicar", False))
    staging = params.get("staging", f"iqvia/staging/{periodo}")
    bronze = params.get("bronze", "iqvia/parquet")
    reversao = params.get("reversao", f"iqvia/reversao/{periodo}")
    auditoria = params.get("auditoria", f"iqvia/auditoria/{periodo}")
    baseline = params.get("baseline", "iqvia/estado/impressao_publicada.json")
    memoria = str(params.get("memoria_gb", 6))
    threads = str(params.get("threads", 4))
    dizer(f"Periodo {periodo} | publicar={publicar} | staging={staging} | bronze={bronze}")

    etapas = [str(e) for e in params.get("etapas", ["33", "34", "36", "35", "37", "38"])]
    quer = lambda n: n in etapas
    dizer(f"Etapas: {etapas}")
    passos = []
    carregar = [str(m) for m in params.get("meses", [])]
    ok = True

    if quer("33"):
        args33 = [os.path.join(AQUI, "33_converter_pacote_do_lake.py"), periodo, "--saida", staging,
                  "--memoria-gb", memoria, "--threads", threads]
        if params.get("limite_linhas"):
            args33 += ["--limite-linhas", str(params["limite_linhas"])]
        r, _ = rodar("33 converter", args33)
        passos.append(r)
        ok = r["codigo"] == 0

    nada_a_carregar = False
    if ok and quer("34"):
        r, saida = rodar("34 comparar", [os.path.join(AQUI, "34_comparar_staging_com_bronze.py"), periodo,
                                         "--staging", staging, "--bronze", bronze, "--auditoria", auditoria,
                                         "--baseline", baseline, "--memoria-gb", memoria, "--threads", threads])
        passos.append(r)
        for linha in saida:
            if linha.startswith("CARREGAR="):
                carregar = [m for m in linha.split("=", 1)[1].split(",") if m]
        ok = r["codigo"] in (0, 3)
        if r["codigo"] == 3:
            nada_a_carregar = True
            dizer("Nada a carregar neste pacote.")

    if ok and carregar and quer("36"):
        r, _ = rodar("36 mesclar dimensoes", [os.path.join(AQUI, "36_mesclar_dimensoes_historicas.py"), periodo,
                                              "--staging", staging, "--bronze", bronze, "--auditoria", auditoria])
        passos.append(r)
        ok = r["codigo"] == 0

    publicado = False
    if ok and carregar and publicar and quer("35"):
        r, _ = rodar("35 publicar bronze", [os.path.join(AQUI, "35_publicar_meses_no_bronze.py"), periodo,
                                            "--staging", staging, "--bronze", bronze, "--reversao", reversao,
                                            "--auditoria", auditoria, "--baseline", baseline, "--executar"])
        passos.append(r)
        ok = r["codigo"] == 0
        publicado = ok
    elif ok and carregar and not publicar:
        dizer("publicar=false: o bronze de producao NAO foi alterado.")

    # Gold: refaz em staging, confere contra o bronze e so entao troca por mes (com reversao).
    gold_publicada = False
    if ok and carregar and (publicado or params.get("gold_sem_bronze")) and quer("37"):
        meses_gold = ",".join(carregar)
        prefixo_gold = params.get("prefixo_gold", f"staging/{periodo}")
        r, _ = rodar("37 gold em staging", [os.path.join(AQUI, "37_gold_staging_por_mes.py"), periodo,
                                            "--meses", meses_gold, "--prefixo", prefixo_gold,
                                            "--auditoria", auditoria, "--paralelo", str(params.get("paralelo_gold", 2))])
        passos.append(r)
        ok = r["codigo"] == 0
        if ok and publicar and quer("38"):
            r, _ = rodar("38 publicar gold", [os.path.join(AQUI, "38_publicar_gold_por_mes.py"), periodo,
                                              "--meses", meses_gold, "--staging", prefixo_gold,
                                              "--reversao", params.get("reversao_gold", f"reversao/{periodo}"),
                                              "--auditoria", auditoria, "--executar"])
            passos.append(r)
            ok = r["codigo"] == 0
            gold_publicada = ok

    resultado = {"periodo": periodo, "ok": ok, "publicar": publicar, "publicado": publicado,
                 "gold_publicada": gold_publicada, "carregar": carregar, "passos": passos,
                 "segundos_total": round(time.time() - inicio)}
    dizer(f"RESULTADO: {json.dumps(resultado, ensure_ascii=False)}")
    carimbo = time.strftime("%Y%m%d_%H%M%S")
    base = f"iqvia/logs/{periodo}/{carimbo}"
    try:
        gravar_texto(servico, f"{base}_resultado.json", json.dumps(resultado, indent=1, ensure_ascii=False))
        gravar_texto(servico, f"{base}_job.log", "\n".join(LOG))
        dizer(f"Log gravado em bronze/{base}_*")
    except Exception as e:
        dizer(f"AVISO: nao consegui gravar o log no lake: {type(e).__name__}")
    # Marcador de mes processado: o pipeline do Synapse so processa um pacote se o marcador nao existir.
    if ok and publicar and quer("34") and (nada_a_carregar or gold_publicada) and not params.get("sem_marcador"):
        try:
            gravar_texto(servico, f"iqvia/estado/processados/{periodo}.ok",
                         json.dumps(resultado, indent=1, ensure_ascii=False))
            dizer(f"Marcador gravado: bronze/iqvia/estado/processados/{periodo}.ok")
        except Exception as e:
            dizer(f"AVISO: nao consegui gravar o marcador: {type(e).__name__}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
