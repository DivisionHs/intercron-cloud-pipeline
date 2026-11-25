"""
trocar_ftp_para_sftp_synapse.py

Objetivo : trocar FTP por SFTP nas definicoes do Synapse (synapse-intercron-bi) que falam com o IQVIA:
             2 datasets : ds_ftp_iqvia_pasta, ds_ftp_iqvia_arquivo
                          - serviço vinculado ls_ftp_iqvia -> ls_sftp_iqvia
                          - location.type FtpServerLocation -> SftpLocation
             6 pipelines: pl_mensal_iqvia, pl_pacote_iqvia, pl_pacote_iqvia_processar, pl_ftp_listar_iqvia,
                          pl_ftp_copiar_zip_iqvia, pl_ftp_descompactar_zip_iqvia
                          - storeSettings.type FtpReadSettings -> SftpReadSettings, removendo `useBinaryTransfer`
                            (so existe em FTP); `disableChunking`, `recursive`, `wildcardFileName`, etc. ficam iguais.
           Nomes de atividades NAO mudam. O gatilho e os objetos do lake NAO sao tocados.
Uso      : python trocar_ftp_para_sftp_synapse.py             (ensaio: le o Synapse, mostra o que mudaria, NAO grava)
           python trocar_ftp_para_sftp_synapse.py --aplicar   (grava: primeiro datasets, depois pipelines; confere cada um)
Antes    : rodar salvar_copia_synapse_antes_sftp.py (copia de seguranca em ./backup_antes_sftp/).
Seguranca: nao pede senha, nao executa pipeline, nao se conecta ao IQVIA. Se algo falhar no meio, para e avisa.
"""
import copy
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://synapse-intercron-bi.dev.azuresynapse.net"
V = "?api-version=2020-12-01"
DATASETS = ["ds_ftp_iqvia_pasta", "ds_ftp_iqvia_arquivo"]
PIPELINES = ["pl_mensal_iqvia", "pl_pacote_iqvia", "pl_pacote_iqvia_processar",
             "pl_ftp_listar_iqvia", "pl_ftp_copiar_zip_iqvia", "pl_ftp_descompactar_zip_iqvia"]
CAMPOS_SOMENTE_LEITURA = ("lastPublishTime",)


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
                texto = r.read()
                return json.loads(texto) if texto else {}
        except urllib.error.HTTPError as e:
            sys.exit(f"ERRO {e.code} em {metodo} {caminho}: {e.read().decode()[:600]}")
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            # falha de rede intermitente; GET e PUT com o mesmo conteudo podem ser repetidos sem efeito colateral
            print(f"  rede instavel em {metodo} {caminho} (tentativa {tentativa}/5): {e}")
            time.sleep(6)
    sys.exit(f"Sem resposta do Synapse em {metodo} {caminho} depois de 5 tentativas. Rode o ensaio para ver o estado.")


def trocar_dataset(props, mudancas):
    novo = copy.deepcopy(props)
    ref = novo["linkedServiceName"]
    if ref["referenceName"] == "ls_ftp_iqvia":
        ref["referenceName"] = "ls_sftp_iqvia"
        mudancas.append("linkedServiceName: ls_ftp_iqvia -> ls_sftp_iqvia")
    loc = novo["typeProperties"]["location"]
    if loc["type"] == "FtpServerLocation":
        loc["type"] = "SftpLocation"
        mudancas.append("location.type: FtpServerLocation -> SftpLocation")
    return novo


def trocar_store(no, mudancas, atividade=None):
    """Percorre o JSON do pipeline e troca cada FtpReadSettings, lembrando o nome da atividade dona."""
    if isinstance(no, dict):
        if "name" in no and "typeProperties" in no and "type" in no:
            atividade = no["name"]
        if no.get("type") == "FtpReadSettings":
            no["type"] = "SftpReadSettings"
            removido = no.pop("useBinaryTransfer", None) is not None
            mudancas.append(f"atividade '{atividade}': FtpReadSettings -> SftpReadSettings"
                            + (" (removido useBinaryTransfer)" if removido else ""))
        for v in list(no.values()):
            trocar_store(v, mudancas, atividade)
    elif isinstance(no, list):
        for v in no:
            trocar_store(v, mudancas, atividade)


def sobrou_ftp(no):
    texto = json.dumps(no)
    return [p for p in ("FtpReadSettings", "FtpServerLocation", "ls_ftp_iqvia", "useBinaryTransfer") if p in texto]


def main():
    aplicar = "--aplicar" in sys.argv
    sys.stdout.reconfigure(encoding="utf-8")
    tok = token()
    plano = []  # (tipo, nome, props_novas)
    for nome in DATASETS:
        props = chamar("GET", f"/datasets/{nome}", tok)["properties"]
        mud = []
        novo = trocar_dataset(props, mud)
        plano.append(("datasets", nome, novo, mud))
    for nome in PIPELINES:
        props = chamar("GET", f"/pipelines/{nome}", tok)["properties"]
        novo = copy.deepcopy(props)
        for c in CAMPOS_SOMENTE_LEITURA:
            novo.pop(c, None)
        mud = []
        trocar_store(novo, mud)
        plano.append(("pipelines", nome, novo, mud))

    print("== O que muda" + (" (ENSAIO, nada sera gravado)" if not aplicar else " (APLICANDO)"))
    for tipo, nome, novo, mud in plano:
        resto = sobrou_ftp(novo)
        print(f"- {tipo}/{nome}: {len(mud)} mudanca(s)" + (f" | AINDA TEM: {resto}" if resto else " | sem restos de FTP"))
        for m in mud:
            print("    *", m)
        if resto:
            sys.exit("Ainda sobrou referencia a FTP depois da troca. Nada foi gravado.")
    if not aplicar:
        print("\nEnsaio concluido. Para gravar: --aplicar")
        return

    print("\n== Gravando")
    for tipo, nome, novo, _ in plano:
        chamar("PUT", f"/{tipo}/{nome}", tok, {"properties": novo})
        # o Synapse grava de forma assincrona: a releitura imediata pode ainda mostrar a versao antiga
        for _ in range(10):
            time.sleep(6)
            relido = chamar("GET", f"/{tipo}/{nome}", tok)["properties"]
            resto = sobrou_ftp(relido)
            if not resto:
                break
        print(f"- {tipo}/{nome}: gravado e relido" + (f" | AINDA TEM {resto}" if resto else " | ok, sem FTP"))
        if resto:
            sys.exit("A releitura ainda mostra FTP. Parei aqui; reverter com ./backup_antes_sftp/ se preciso.")
    print("\nConcluido. Gatilho e objetos do lake nao foram tocados.")


if __name__ == "__main__":
    main()
