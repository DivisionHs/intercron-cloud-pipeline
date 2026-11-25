"""
disparar_pipeline_synapse.py

Objetivo : disparar UMA execucao de um pipeline do Synapse (synapse-intercron-bi) e imprimir o runId.
Uso      : python disparar_pipeline_synapse.py <nome_do_pipeline>      (ex.: pl_mensal_iqvia)
Seguranca: nao pede senha; NAO repete a chamada se a rede falhar (repetir criaria uma segunda execucao):
           em caso de erro de rede, avisa e manda conferir a lista de execucoes antes de tentar de novo.
Depois   : python acompanhar_execucao_synapse.py <runId>
"""
import json
import subprocess
import sys
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
V = "?api-version=2020-12-01"


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login`.")
    return r.stdout.strip()


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: python disparar_pipeline_synapse.py <nome_do_pipeline>")
    nome = sys.argv[1]
    req = urllib.request.Request(f"{BASE}/pipelines/{nome}/createRun{V}", data=b"{}", method="POST",
                                 headers={"Authorization": f"Bearer {token()}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print("Disparado. runId:", json.loads(r.read())["runId"])
    except urllib.error.HTTPError as e:
        sys.exit(f"ERRO {e.code}: {e.read().decode()[:600]}")
    except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
        sys.exit(f"Erro de rede ({e}). NAO sei se a execucao foi criada: confira a lista de execucoes antes de repetir.")


if __name__ == "__main__":
    main()
