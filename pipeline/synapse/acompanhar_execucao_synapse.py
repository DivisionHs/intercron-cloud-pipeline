"""
acompanhar_execucao_synapse.py

Objetivo : SOMENTE LEITURA: acompanhar uma execucao de pipeline do Synapse pelo runId, mostrando o estado do
           pipeline e de cada atividade (inclusive das execucoes filhas, via ExecutePipeline), com tempo, erro
           resumido e, para GetMetadata, so os campos conferidos (nomes dos arquivos, existe, tamanho, ultima
           modificacao). Para quando o pipeline termina ou depois do tempo maximo.
Uso      : python acompanhar_execucao_synapse.py <runId> [segundos_maximos]   (padrao: 300)
"""
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
V = "?api-version=2020-12-01"
FINAIS = ("Succeeded", "Failed", "Cancelled")


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login`.")
    return r.stdout.strip()


def chamar(metodo, caminho, tok, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(BASE + caminho + V, data=dados, method=metodo,
                                 headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"})
    for tentativa in range(1, 6):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            return {"erro": e.code, "corpo": e.read().decode()[:400]}
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            time.sleep(5)  # leitura: pode repetir
    return {"erro": "rede"}


def resumo_saida(a):
    saida = a.get("output") or {}
    partes = []
    if "childItems" in saida:
        partes.append("arquivos: " + ", ".join(i.get("name", "?") for i in saida["childItems"]))
    for campo in ("exists", "size", "lastModified"):
        if campo in saida:
            partes.append(f"{campo}={saida[campo]}")
    if "runPageUrl" in saida and "pipelineRunId" in saida:
        partes.append("pipeline filho: " + saida["pipelineRunId"])
    return "; ".join(partes)


def atividades(run_id, tok):
    corpo = {"lastUpdatedAfter": "2026-11-01T00:00:00Z", "lastUpdatedBefore": "2026-12-31T00:00:00Z"}
    nome = chamar("GET", f"/pipelineruns/{run_id}", tok).get("pipelineName", "")
    for _ in range(6):  # as atividades podem demorar alguns segundos para aparecer depois do fim do pipeline
        r = chamar("POST", f"/pipelines/{nome}/pipelineruns/{run_id}/queryActivityruns", tok, corpo)
        if "erro" in r:
            print("  (consulta de atividades falhou:", r, ")")
            return []
        if r.get("value"):
            return r["value"]
        time.sleep(8)
    return []


def mostrar(run_id, tok, recuo=""):
    filhos = []
    for a in sorted(atividades(run_id, tok), key=lambda x: x.get("activityRunStart") or ""):
        erro = ""
        if a.get("status") == "Failed":
            erro = " | ERRO: " + (a.get("error", {}).get("message") or "")[:400].replace("\n", " ")
        dur = a.get("durationInMs")
        print(f"{recuo}- {a['activityName']} ({a['activityType']}): {a['status']}"
              + (f", {dur/1000:.1f} s" if dur is not None else "") + erro)
        extra = resumo_saida(a)
        if extra:
            print(f"{recuo}    {extra}")
        filho = (a.get("output") or {}).get("pipelineRunId")
        if filho:
            filhos.append(filho)
    for f in filhos:
        print(f"{recuo}  >> execucao filha {f}")
        mostrar(f, tok, recuo + "    ")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    run_id = sys.argv[1]
    limite = int(sys.argv[2]) if len(sys.argv) > 2 else 300
    tok = token()
    inicio = time.time()
    while True:
        r = chamar("GET", f"/pipelineruns/{run_id}", tok)
        estado = r.get("status", str(r))
        print(f"[{int(time.time() - inicio):>3} s] pipeline {r.get('pipelineName')}: {estado}")
        if estado in FINAIS or time.time() - inicio > limite:
            break
        time.sleep(10)
    if r.get("message"):
        print("Mensagem do pipeline:", r["message"][:500])
    print("\nAtividades:")
    mostrar(run_id, tok)


if __name__ == "__main__":
    main()
