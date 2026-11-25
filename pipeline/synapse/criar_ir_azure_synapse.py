"""
criar_ir_azure_synapse.py

Objetivo : criar um Integration Runtime do Azure (computacao gerenciada, sem rede virtual) numa regiao escolhida,
           no workspace synapse-intercron-bi. Usado para testar a copia do SFTP do IQVIA (servidor em Nova Jersey)
           com a computacao mais perto dele.
Uso      : python criar_ir_azure_synapse.py <nome_do_ir> "<regiao>"        (ex.: ir-eastus-teste "East US")
Campos   : type=Managed, typeProperties.computeProperties.location=<regiao>. Nada mais.
Custo    : o IR parado nao cobra; so a atividade de copia que rodar nele.
Seguranca: nao pede senha, nao toca em outros objetos. Se o IR ja existir, mostra e para.
Remover  : DELETE no mesmo endereco (ou Studio > Manage > Integration runtimes).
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


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login`.")
    return r.stdout.strip()


def chamar(metodo, caminho, tok, corpo=None, tolera_404=False):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    for _ in range(5):
        req = urllib.request.Request(BASE + caminho + V, data=dados, method=metodo,
                                     headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                t = r.read()
                return json.loads(t) if t else {}
        except urllib.error.HTTPError as e:
            if e.code == 404 and tolera_404:
                return None
            sys.exit(f"ERRO {e.code} em {metodo} {caminho}: {e.read().decode()[:600]}")
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            time.sleep(5)
    sys.exit("Sem resposta do Synapse depois de 5 tentativas.")


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    nome, regiao = sys.argv[1], sys.argv[2]
    tok = token()
    existe = chamar("GET", f"/integrationRuntimes/{nome}", tok, tolera_404=True)
    if existe:
        print("O IR ja existe:", json.dumps(existe["properties"], ensure_ascii=False))
        return
    corpo = {"properties": {"type": "Managed", "typeProperties": {"computeProperties": {"location": regiao}}}}
    print("Criando IR", nome, "na regiao", regiao, "| corpo:", json.dumps(corpo))
    chamar("PUT", f"/integrationRuntimes/{nome}", tok, corpo)
    for i in range(10):
        time.sleep(6)
        lido = chamar("GET", f"/integrationRuntimes/{nome}", tok, tolera_404=True)
        if lido:
            print("Releitura:", json.dumps(lido["properties"], ensure_ascii=False))
            return
        print(f"Releitura {i + 1}: ainda nao aparece")
    sys.exit("O IR nao apareceu na releitura em 60 s. Conferir no Synapse Studio (Manage > Integration runtimes).")


if __name__ == "__main__":
    main()
