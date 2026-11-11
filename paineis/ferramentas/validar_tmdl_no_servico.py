"""Valida o TMDL do PBIP criando um modelo temporario (so definicao, sem dados) no workspace e apagando em seguida."""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
WS = "afda4a7c-48cd-48ba-9f36-28d1e28f439b"
SM = os.environ.get("PBIP_SM") or os.path.join(os.environ.get("PBIP_RAIZ", r"C:\intercron-cloud-pipeline\paineis\painel-iqvia"), "Painel-IQVIA.SemanticModel")
NOME = "zz-validacao-tmdl-temporario"
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def token():
    return subprocess.run([AZ, "account", "get-access-token", "--resource", "https://api.fabric.microsoft.com",
                           "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True).stdout.strip()


def chamar(metodo, url, corpo=None):
    req = urllib.request.Request(url, method=metodo, data=json.dumps(corpo).encode() if corpo is not None else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            txt = r.read().decode("utf-8")
            return r.status, dict(r.headers), (json.loads(txt) if txt.strip() else {})
    except urllib.error.HTTPError as e:
        return e.code, {}, {"erro": e.read().decode("utf-8")[:2000]}


partes = []
for raiz, _, arqs in os.walk(SM):
    for a in arqs:
        caminho = os.path.join(raiz, a)
        rel = os.path.relpath(caminho, SM).replace("\\", "/")
        if rel.startswith(".pbi/") or rel == ".platform":
            continue
        partes.append({"path": rel, "payload": base64.b64encode(open(caminho, "rb").read()).decode(), "payloadType": "InlineBase64"})
print("Partes enviadas:", len(partes))

base = f"https://api.fabric.microsoft.com/v1/workspaces/{WS}/semanticModels"
# limpa sobra de uma tentativa anterior (so o modelo temporario com este nome)
time.sleep(20)
for it in chamar("GET", base)[2].get("value", []):
    if it["displayName"] == NOME:
        print("Sobra anterior encontrada e apagada:", chamar("DELETE", f"{base}/{it['id']}")[0])
cod, cab, resp = chamar("POST", base, {"displayName": NOME, "definition": {"format": "TMDL", "parts": partes}})
resp = resp or {}
print("Criacao:", cod, json.dumps(resp, ensure_ascii=False)[:600])
item_id = resp.get("id")
if cod == 202:
    loc = cab.get("Location") or cab.get("location")
    for _ in range(60):
        time.sleep(5)
        c2, _, r2 = chamar("GET", loc)
        if r2.get("status") in ("Succeeded", "Failed"):
            print("Operacao:", json.dumps(r2, ensure_ascii=False)[:1200])
            if r2["status"] == "Succeeded":
                c3, _, r3 = chamar("GET", loc + "/result")
                item_id = r3.get("id")
                print("Resultado:", c3, json.dumps(r3, ensure_ascii=False)[:300])
            break

# apaga somente o modelo temporario criado agora
c, _, lista = chamar("GET", base)
for it in lista.get("value", []):
    if it["displayName"] == NOME:
        c, _, r = chamar("DELETE", f"{base}/{it['id']}")
        print("Modelo temporario apagado:", c)
c, _, lista = chamar("GET", base)
print("Modelos restantes:", sorted(i["displayName"] for i in lista.get("value", [])))
