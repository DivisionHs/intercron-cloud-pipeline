"""
criar_ls_sftp_iqvia.py

Objetivo : criar no Synapse (synapse-intercron-bi) o servico vinculado `ls_sftp_iqvia`, do tipo SFTP (porta 22),
           para substituir o `ls_ftp_iqvia` (FTP porta 21), que o IQVIA deixou de aceitar.
Entrada  : a senha do usuario do IQVIA, digitada no terminal (campo oculto). Ela NAO e salva em arquivo, NAO vai
           para o chat nem para o repositorio: segue direto ao Synapse, que a guarda criptografada.
Rodar    : python criar_ls_sftp_iqvia.py          (precisa do `az login` neste PC)
Resultado: imprime o resultado do PUT. Nao altera nenhum outro objeto (datasets e pipelines ficam como estao).
Seguranca: valida a impressao digital da chave do servidor (obtida com ssh-keyscan em 23/11/2026, RSA 2048).
"""
import getpass
import json
import subprocess
import sys
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
NOME = "ls_sftp_iqvia"
USUARIO = "RPE_0873_ASSIFARMA"
HOST = "ftp.imshealth.com.br"
IMPRESSAO_DIGITAL = "ssh-rsa 2048 0d:c5:77:c8:a8:f4:3b:2a:65:c3:5d:d1:44:b6:1f:08"


def token():
    r = subprocess.run([AZ, "account", "get-access-token", "--resource", "https://dev.azuresynapse.net",
                        "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Falha ao obter o token. Rode `az login` e tente de novo.")
    return r.stdout.strip()


def main():
    senha = getpass.getpass(f"Senha do usuario {USUARIO} no SFTP do IQVIA (nao aparece ao digitar): ")
    if not senha:
        sys.exit("Senha vazia, nada foi feito.")
    corpo = {"properties": {"type": "Sftp", "typeProperties": {
        "host": HOST, "port": 22, "authenticationType": "Basic", "userName": USUARIO,
        "password": {"type": "SecureString", "value": senha},
        "skipHostKeyValidation": False, "hostKeyFingerprint": IMPRESSAO_DIGITAL}}}
    req = urllib.request.Request(f"{BASE}/linkedservices/{NOME}?api-version=2020-12-01",
                                 data=json.dumps(corpo).encode(), method="PUT",
                                 headers={"Authorization": f"Bearer {token()}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            print("Criado:", r.status, json.loads(r.read()).get("name"))
    except urllib.error.HTTPError as e:
        print("Erro", e.code, e.read().decode()[:500])


if __name__ == "__main__":
    main()
