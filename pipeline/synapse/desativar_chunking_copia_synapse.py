"""
desativar_chunking_copia_synapse.py

Objetivo : na atividade `cp_ftp_zip` do pipeline `pl_pacote_iqvia_processar` (Synapse synapse-intercron-bi),
           mudar UM campo: source.storeSettings.disableChunking de false para true.
           Efeito: o Synapse passa a ler o ZIP numa conexao so, em sequencia, em vez de dividir em partes
           lidas em paralelo (ate 10 conexoes). Motivo: erro SftpExecuteSftpCommandTimeout 'ReadPart' e
           ritmo de ~1,1 MB/s na copia de 25/11/2026. Hipotese, nao comprovada.
Uso      : python desativar_chunking_copia_synapse.py            (so mostra o que mudaria, nao grava)
           python desativar_chunking_copia_synapse.py --aplicar  (grava; salva copia antes)
Reverter : python desativar_chunking_copia_synapse.py --reverter (volta disableChunking para false)
Seguranca: nao pede senha, nao toca em outras atividades nem em outros pipelines, nao dispara execucao.
           Copia de seguranca da definicao inteira em backup_antes_chunking/.
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
V = "?api-version=2020-12-01"
PIPELINE = "pl_pacote_iqvia_processar"
ATIVIDADE = "cp_ftp_zip"
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backup_antes_chunking")


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login`.")
    return r.stdout.strip()


def chamar(metodo, caminho, tok, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    for _ in range(5):
        req = urllib.request.Request(BASE + caminho + V, data=dados, method=metodo,
                                     headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                t = r.read()
                return json.loads(t) if t else {}
        except urllib.error.HTTPError as e:
            sys.exit(f"ERRO {e.code} em {metodo} {caminho}: {e.read().decode()[:600]}")
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            time.sleep(5)  # GET e PUT desta definicao sao idempotentes
    sys.exit("Sem resposta do Synapse depois de 5 tentativas.")


def atividade(definicao):
    for a in definicao["properties"]["activities"]:
        if a["name"] == ATIVIDADE:
            return a
    sys.exit(f"Atividade {ATIVIDADE} nao encontrada em {PIPELINE}.")


def main():
    aplicar = "--aplicar" in sys.argv
    reverter = "--reverter" in sys.argv
    alvo = False if reverter else True
    tok = token()
    atual = chamar("GET", f"/pipelines/{PIPELINE}", tok)
    ss = atividade(atual)["typeProperties"]["source"]["storeSettings"]
    print("Origem da copia:", ss.get("type"), "| disableChunking atual:", ss.get("disableChunking"))
    print("Campo que mudaria:", f"disableChunking -> {alvo}", "(unico campo alterado)")
    if ss.get("disableChunking") == alvo:
        print("Ja esta no valor desejado; nada a fazer.")
        return
    if not (aplicar or reverter):
        print("Dry run: nada gravado. Use --aplicar.")
        return
    os.makedirs(PASTA, exist_ok=True)
    arq = os.path.join(PASTA, f"{PIPELINE}-{time.strftime('%Y%m%d-%H%M%S')}.json")
    with open(arq, "w", encoding="utf-8") as f:
        json.dump(atual, f, ensure_ascii=False, indent=2)
    print("Copia de seguranca:", arq)
    novo_props = json.loads(json.dumps(atual["properties"]))
    for a in novo_props["activities"]:
        if a["name"] == ATIVIDADE:
            a["typeProperties"]["source"]["storeSettings"]["disableChunking"] = alvo
    chamar("PUT", f"/pipelines/{PIPELINE}", tok, {"properties": novo_props})
    for i in range(10):  # a escrita e assincrona
        time.sleep(6)
        lido = chamar("GET", f"/pipelines/{PIPELINE}", tok)
        v = atividade(lido)["typeProperties"]["source"]["storeSettings"].get("disableChunking")
        print(f"Releitura {i + 1}: disableChunking = {v}")
        if v == alvo:
            # confere que o resto nao mudou
            a_antes = json.loads(json.dumps(atual["properties"]))
            a_depois = lido["properties"]
            for a in a_antes["activities"]:
                if a["name"] == ATIVIDADE:
                    a["typeProperties"]["source"]["storeSettings"]["disableChunking"] = alvo
            resto_igual = json.dumps(a_antes["activities"], sort_keys=True) == json.dumps(a_depois["activities"], sort_keys=True)
            print("Demais atividades e campos inalterados:", resto_igual)
            return
    sys.exit("O valor novo nao apareceu na releitura em 60 s. Conferir no Synapse Studio.")


if __name__ == "__main__":
    main()
