"""
apontar_ls_para_ir_synapse.py

Objetivo : mudar UM campo de um servico vinculado do Synapse (synapse-intercron-bi): properties.connectVia,
           isto e, qual Integration Runtime executa as copias que usam esse servico.
           Usado no teste de 25/11/2026: ls_sftp_iqvia -> ir-eastus-teste (computacao em East US, mais perto do
           servidor do IQVIA em Nova Jersey).
Uso      : python apontar_ls_para_ir_synapse.py <servico> <ir>              (so mostra, nao grava)
           python apontar_ls_para_ir_synapse.py <servico> <ir> --aplicar    (grava; salva copia antes)
           python apontar_ls_para_ir_synapse.py <servico> --reverter        (remove o connectVia, volta ao padrao)
Campos   : properties.connectVia = {"referenceName": <ir>, "type": "IntegrationRuntimeReference"}. Nada mais.
           A credencial fica no campo `encryptedCredential` (blob criptografado que a releitura devolve e que
           volta igual no PUT); o script confere que ele nao mudou. Nenhuma senha passa por aqui.
Seguranca: nao dispara execucao; so mexe no servico informado. Copia da definicao em backup_antes_ir/.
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
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backup_antes_ir")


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


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    aplicar, reverter = "--aplicar" in sys.argv, "--reverter" in sys.argv
    if (reverter and len(args) != 1) or (not reverter and len(args) != 2):
        sys.exit(__doc__)
    servico = args[0]
    ir = None if reverter else args[1]
    tok = token()
    atual = chamar("GET", f"/linkedservices/{servico}", tok)
    props = atual["properties"]
    cred_antes = props["typeProperties"].get("encryptedCredential")
    print("connectVia atual:", json.dumps(props.get("connectVia")))
    print("Campo que mudaria:", "connectVia ->", "(removido)" if reverter else ir, "(unico campo alterado)")
    print("Credencial criptografada presente:", bool(cred_antes))
    if not (aplicar or reverter):
        print("Dry run: nada gravado. Use --aplicar.")
        return
    os.makedirs(PASTA, exist_ok=True)
    arq = os.path.join(PASTA, f"{servico}-{time.strftime('%Y%m%d-%H%M%S')}.json")
    with open(arq, "w", encoding="utf-8") as f:
        json.dump(atual, f, ensure_ascii=False, indent=2)
    print("Copia de seguranca:", arq)
    novo = json.loads(json.dumps(props))
    if reverter:
        novo.pop("connectVia", None)
    else:
        novo["connectVia"] = {"referenceName": ir, "type": "IntegrationRuntimeReference"}
    chamar("PUT", f"/linkedservices/{servico}", tok, {"properties": novo})
    for i in range(10):  # a escrita e assincrona
        time.sleep(6)
        lido = chamar("GET", f"/linkedservices/{servico}", tok)["properties"]
        cv = lido.get("connectVia")
        ok = (cv is None) if reverter else (cv and cv.get("referenceName") == ir)
        print(f"Releitura {i + 1}: connectVia = {json.dumps(cv)}")
        if ok:
            antes = json.loads(json.dumps(props))
            antes.pop("connectVia", None)
            depois = json.loads(json.dumps(lido))
            depois.pop("connectVia", None)
            print("Demais campos inalterados:", json.dumps(antes, sort_keys=True) == json.dumps(depois, sort_keys=True))
            print("Credencial criptografada igual a antes:", lido["typeProperties"].get("encryptedCredential") == cred_antes)
            return
    sys.exit("O valor novo nao apareceu na releitura em 60 s. Conferir no Synapse Studio.")


if __name__ == "__main__":
    main()
