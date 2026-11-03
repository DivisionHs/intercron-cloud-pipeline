"""
41_verificar_execucao_mensal.py

Objetivo : conferir uma execucao do pipeline mensal do IQVIA (pl_mensal_iqvia) de ponta a ponta, em um comando:
           estado do pipeline e de cada atividade (inclusive os pipelines filhos, com a duracao), resultado do
           job do contêiner (ultimo log do periodo) e marcador de mes processado.
Entrada  : identificador da execucao (opcional; sem ele usa a execucao mais recente do pl_mensal_iqvia).
Rodar    : py -3.12 41_verificar_execucao_mensal.py [run_id] [--periodo AAAAMM]
Requer   : login do Azure CLI (az login) neste PC. Le o Synapse por REST e o lake pelo SDK; nao altera nada.
Resultado: imprime o resumo. Codigo 0 se o pipeline terminou com sucesso e o job fechou ok, 1 caso contrario ou se
           ainda estiver em andamento.
Sucesso  : pipeline Succeeded, job com ok verdadeiro e o marcador do periodo existente.
"""
import argparse
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from lake_acesso import cliente_datalake, ler_texto

AZ = os.environ.get("AZ_CMD", r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd")
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
API = "api-version=2020-12-01"

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def rest(metodo, caminho, corpo=None):
    cmd = [AZ, "rest", "--method", metodo, "--resource", "https://dev.azuresynapse.net", "--url", f"{BASE}/{caminho}?{API}",
           "-o", "json"]
    if corpo is not None:
        cmd += ["--headers", "Content-Type=application/json", "--body", json.dumps(corpo)]
    for tentativa in (1, 2, 3):
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode == 0 and r.stdout.strip():
            return json.loads(r.stdout)
        time.sleep(8)  # a primeira chamada depois de uma pausa as vezes da tempo esgotado de conexao
    raise RuntimeError(f"Falha em {metodo} {caminho}: {(r.stderr or r.stdout)[:200]}")


def janela():
    agora = datetime.now(timezone.utc)
    return {"lastUpdatedAfter": (agora - timedelta(days=3)).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "lastUpdatedBefore": (agora + timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")}


def atividades(pipeline, run_id):
    return rest("post", f"pipelines/{pipeline}/pipelineruns/{run_id}/queryActivityruns", janela())["value"]


def mostrar(pipeline, run_id, recuo=0):
    pad = "  " * recuo
    for a in sorted(atividades(pipeline, run_id), key=lambda x: x.get("activityRunStart", "")):
        dur = (a.get("durationInMs") or 0) / 1000
        erro = ""
        if a["status"] == "Failed":
            erro = " | ERRO: " + str((a.get("error") or {}).get("message", ""))[:160]
        print(f"{pad}- {a['activityName']} ({a['activityType']}): {a['status']} em {dur:,.0f} s{erro}")
        if a["activityType"] == "ExecutePipeline":
            filho = (a.get("output") or {}).get("pipelineRunId")
            nome = ((a.get("input") or {}).get("pipeline") or {}).get("referenceName")
            if filho and nome:
                mostrar(nome, filho, recuo + 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_id", nargs="?")
    ap.add_argument("--periodo")
    a = ap.parse_args()

    run_id = a.run_id
    if not run_id:
        q = rest("post", "queryPipelineRuns", {**janela(), "filters": [
            {"operand": "PipelineName", "operator": "Equals", "values": ["pl_mensal_iqvia"]}],
            "orderBy": [{"orderBy": "RunStart", "order": "DESC"}]})
        if not q["value"]:
            print("Nenhuma execucao recente do pl_mensal_iqvia (ultimos 3 dias).")
            sys.exit(1)
        run_id = q["value"][0]["runId"]
    pr = rest("get", f"pipelineruns/{run_id}")
    dur = (pr.get("durationInMs") or 0) / 60000
    print(f"Execucao {run_id}: {pr['status']} | inicio {pr.get('runStart')} | fim {pr.get('runEnd')} | {dur:,.1f} min")
    if pr.get("message"):
        print("Mensagem:", pr["message"][:300])
    print("Atividades:")
    mostrar("pl_mensal_iqvia", run_id)

    sv = cliente_datalake()
    fs = sv.get_file_system_client("bronze")
    periodo = a.periodo
    if not periodo:
        pastas = sorted(p.name.rsplit("/", 1)[-1] for p in fs.get_paths("iqvia/logs", recursive=False) if p.is_directory)
        periodo = pastas[-1] if pastas else None
    ok_job = False
    inicio = datetime.fromisoformat(str(pr["runStart"]).replace("Z", "+00:00")[:26] + "+00:00") if pr.get("runStart") else None
    if periodo:
        todos = sorted(p.name for p in fs.get_paths(f"iqvia/logs/{periodo}", recursive=False) if p.name.endswith("_resultado.json"))
        # so vale o job gravado DEPOIS do inicio desta execucao (o nome do arquivo e AAAAMMDD_HHMMSS em UTC)
        def depois(nome):
            carimbo = nome.rsplit("/", 1)[-1][:15]
            return inicio is None or datetime.strptime(carimbo, "%Y%m%d_%H%M%S").replace(tzinfo=timezone.utc) >= inicio
        logs = [n for n in todos if depois(n)]
        print(f"\nJob do contêiner, periodo {periodo}: {len(logs)} resultado(s) desta execucao ({len(todos)} no total no lake)")
        if logs:
            r = json.loads(ler_texto(sv, logs[-1]))
            print(f"  ultimo: {logs[-1].rsplit('/', 1)[-1]} | ok={r['ok']} | publicar={r['publicar']} | publicado={r['publicado']} | "
                  f"gold_publicada={r.get('gold_publicada')} | meses a carregar: {r['carregar'] or 'nenhum'} | {r['segundos_total']} s")
            for p in r["passos"]:
                print(f"    passo {p['passo']}: codigo {p['codigo']} em {p['segundos']} s")
            ok_job = bool(r["ok"])
        marcador = fs.get_file_client(f"iqvia/estado/processados/{periodo}.ok")
        existe = marcador.exists()
        print(f"  marcador iqvia/estado/processados/{periodo}.ok: {'existe' if existe else 'NAO existe'}")
        if existe:
            props = marcador.get_file_properties()
            print(f"  marcador gravado em (UTC): {props.last_modified}")
            existe = inicio is None or props.last_modified >= inicio
            if not existe:
                print("  ATENCAO: o marcador e anterior ao inicio desta execucao (nao foi regravado por ela).")
        ok_job = ok_job and existe
    sucesso = pr["status"] == "Succeeded" and ok_job
    print("\nRESULTADO: " + ("SUCESSO" if sucesso else "NAO CONCLUIDO OU COM PROBLEMA (veja acima)"))
    sys.exit(0 if sucesso else 1)


if __name__ == "__main__":
    main()
