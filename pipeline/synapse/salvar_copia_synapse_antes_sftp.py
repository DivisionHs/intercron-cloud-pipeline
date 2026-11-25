"""
salvar_copia_synapse_antes_sftp.py

Objetivo : salvar uma COPIA DE SEGURANCA (somente leitura no Synapse) das definicoes que serao trocadas de FTP para
           SFTP: 2 datasets e 6 pipelines do IQVIA. Serve para reverter se a troca der problema.
Entrada  : nenhuma (precisa do `az login`). Nao pede senha; as definicoes do Synapse nao trazem senha.
Saida    : ./backup_antes_sftp/datasets/<nome>.json e ./backup_antes_sftp/pipelines/<nome>.json
Reverter : az rest --method put --resource https://dev.azuresynapse.net
           --url "https://synapse-intercron-bi.dev.azuresynapse.net/<datasets|pipelines>/<nome>?api-version=2020-12-01"
           --body "{\"properties\": <conteudo de properties do arquivo>}" (mesmo formato do README)
Seguranca: nao cria, altera nem executa nada no Synapse. Nao se conecta ao IQVIA.
"""
import json
import os
import subprocess
import sys
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
V = "?api-version=2020-12-01"
QUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(QUI, "backup_antes_sftp")
ITENS = {
    "datasets": ["ds_ftp_iqvia_pasta", "ds_ftp_iqvia_arquivo"],
    "pipelines": ["pl_mensal_iqvia", "pl_pacote_iqvia", "pl_pacote_iqvia_processar",
                  "pl_ftp_listar_iqvia", "pl_ftp_copiar_zip_iqvia", "pl_ftp_descompactar_zip_iqvia"],
}


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login`.")
    return r.stdout.strip()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    tok = token()
    for tipo, nomes in ITENS.items():
        os.makedirs(os.path.join(SAIDA, tipo), exist_ok=True)
        for nome in nomes:
            req = urllib.request.Request(f"{BASE}/{tipo}/{nome}{V}", headers={"Authorization": f"Bearer {tok}"})
            with urllib.request.urlopen(req) as r:
                conteudo = json.loads(r.read())
            caminho = os.path.join(SAIDA, tipo, f"{nome}.json")
            with open(caminho, "w", encoding="utf-8") as f:
                json.dump(conteudo, f, indent=2, ensure_ascii=False)
            print(f"salvo: {tipo}/{nome}.json ({os.path.getsize(caminho)} bytes)")


if __name__ == "__main__":
    main()
