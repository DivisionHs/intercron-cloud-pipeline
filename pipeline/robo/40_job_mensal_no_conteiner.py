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
import threading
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


def diagnostico(instalar=False):
    """Tenta carregar cada biblioteca nativa do driver SQL e diz qual dependencia do sistema falta."""
    import ctypes
    import glob
    import mssql_python
    if instalar:
        r = subprocess.run(["tdnf", "install", "-y", "unixODBC", "libtool-ltdl"], capture_output=True, text=True)
        dizer(f"tdnf install (codigo {r.returncode}): " + " | ".join((r.stdout + r.stderr).strip().splitlines()[-6:]))
    pasta = os.path.dirname(mssql_python.__file__)
    dizer(f"mssql_python em {pasta}")
    for so in sorted(glob.glob(pasta + "/**/*.so*", recursive=True)):
        try:
            ctypes.CDLL(so)
            dizer(f"  ok: {os.path.basename(so)}")
        except OSError as e:
            dizer(f"  FALHOU: {os.path.basename(so)} -> {e}")
    for lib in ("libltdl.so.7", "libkrb5.so.3", "libgssapi_krb5.so.2", "libssl.so.3", "libcrypto.so.3", "libodbc.so.2"):
        try:
            ctypes.CDLL(lib)
            dizer(f"  sistema ok: {lib}")
        except OSError as e:
            dizer(f"  sistema FALTA: {lib} -> {e}")


def diagnostico_sql():
    """Com a identidade do contêiner, testa cada comando do CETAS separado e lista as permissoes do banco."""
    import mssql_python
    cs = ("Server=synapse-intercron-bi-ondemand.sql.azuresynapse.net;Database=iqvia;"
          "Authentication=ActiveDirectoryDefault;Encrypt=yes;TrustServerCertificate=no")
    con = mssql_python.connect(cs, autocommit=True, timeout=0)
    cur = con.cursor()
    testes = [
        ("quem sou", "SELECT SUSER_SNAME(), USER_NAME()"),
        ("ler o bronze pela view", "SELECT TOP 1 QT_UNIDADE FROM vw_fat_demanda WHERE ID_PERIODO = 202608"),
        ("ler dimensao da gold", "SELECT COUNT(*) FROM vw_gold_dim_pdv"),
        ("CETAS minimo", "CREATE EXTERNAL TABLE zz_teste_perm WITH (LOCATION = 'staging/teste_perm/', DATA_SOURCE = ds_gold, FILE_FORMAT = ff_parquet) AS SELECT 1 AS x"),
        ("apagar a definicao", "DROP EXTERNAL TABLE zz_teste_perm"),
    ]
    for nome, sql in testes:
        try:
            cur.execute(sql)
            try:
                dizer(f"  ok: {nome} -> {cur.fetchone()}")
            except Exception:
                dizer(f"  ok: {nome}")
        except Exception as e:
            dizer(f"  FALHOU: {nome} -> {str(e)[:260]}")
    try:
        cur.execute("SELECT permission_name FROM fn_my_permissions(NULL, 'DATABASE') ORDER BY 1")
        perms = []
        while True:
            r = cur.fetchone()
            if r is None:
                break
            perms.append(r[0])
        dizer(f"  permissoes no banco: {perms}")
    except Exception as e:
        dizer(f"  fn_my_permissions falhou: {str(e)[:200]}")


def garantir_bibliotecas():
    """O driver SQL (mssql-python) precisa de libodbc e libltdl, que a imagem enxuta do Azure Linux nao traz."""
    import ctypes
    try:
        ctypes.CDLL("libodbc.so.2")
        ctypes.CDLL("libltdl.so.7")
        return
    except OSError:
        pass
    r = subprocess.run(["tdnf", "install", "-y", "unixODBC", "libtool-ltdl"], capture_output=True, text=True)
    dizer(f"Instalacao das bibliotecas do driver SQL (codigo {r.returncode}): "
          + " | ".join((r.stdout + r.stderr).strip().splitlines()[-3:]))


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--diag-sql":
        diagnostico_sql()
        sys.exit(0)
    # Vigia: o contêiner e cobrado por hora; se o job travar, ele encerra sozinho depois de MAX_HORAS (padrao 3 h).
    limite = float(os.environ.get("MAX_HORAS", "3")) * 3600
    vigia = threading.Timer(limite, lambda: (print(f"VIGIA: job encerrado apos {limite / 3600:.1f} h sem terminar.", flush=True), os._exit(3)))
    vigia.daemon = True
    vigia.start()
    inicio = time.time()
    servico = cliente_datalake()
    fs = servico.get_file_system_client("bronze")
    try:
        params = json.loads(ler_texto(servico, PARAMETROS))
        dizer(f"Parametros lidos de {PARAMETROS}: {params}")
    except Exception:
        params = {}
        dizer("Sem arquivo de parametros: valem os padroes seguros (nao publica).")

    if params.get("diagnostico_sql"):
        garantir_bibliotecas()
        # processo novo: o carregador do sistema so enxerga as bibliotecas recem-instaladas assim
        p = subprocess.run([sys.executable, os.path.abspath(__file__), "--diag-sql"], capture_output=True, text=True)
        for linha in (p.stdout + p.stderr).splitlines():
            dizer(linha)
        sys.exit(0)

    if params.get("diagnostico"):
        diagnostico(bool(params.get("instalar")))
        sys.exit(0)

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
    if quer("37"):
        garantir_bibliotecas()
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
