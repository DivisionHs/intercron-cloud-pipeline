"""Roda uma consulta DAX (lida de um arquivo ou do stdin) no modelo publicado e imprime as linhas de forma compacta."""
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://api.powerbi.com/v1.0/myorg"
DID = "b3ff8591-0a00-4cf8-96a9-d20372cea0b7"
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def tok():
    return subprocess.run([AZ, "account", "get-access-token", "--resource", "https://analysis.windows.net/powerbi/api",
                           "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True).stdout.strip()


def chamar(metodo, url, corpo=None):
    for _ in range(4):
        req = urllib.request.Request(url, method=metodo, data=json.dumps(corpo).encode() if corpo is not None else None,
                                     headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.status, json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            return e.code, {"erro": e.read().decode("utf-8")[:1500]}
        except urllib.error.URLError:
            time.sleep(10)
    return 0, {"erro": "sem conexao"}


def rodar(q, maximo=60):
    gid = chamar("GET", f"{BASE}/groups")[1]["value"][0]["id"]
    cod, r = chamar("POST", f"{BASE}/groups/{gid}/datasets/{DID}/executeQueries",
                    {"queries": [{"query": q}], "serializerSettings": {"includeNulls": True}})
    if cod != 200:
        return None, r
    return r["results"][0]["tables"][0]["rows"][:maximo], None


if __name__ == "__main__":
    # arquivo com varias consultas separadas por uma linha "-----"; a primeira linha de cada uma, "// titulo"
    texto = open(sys.argv[1], encoding="utf-8-sig").read()
    maximo = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    for bloco in texto.split("\n-----"):
        bloco = bloco.strip()
        if not bloco:
            continue
        print("---", bloco.splitlines()[0].lstrip("/ ").strip())
        rows, err = rodar(bloco, maximo)
        if rows is None:
            print("ERRO:", json.dumps(err, ensure_ascii=False)[:900])
        else:
            for r in rows:
                print(" | ".join(f"{k.split('[')[-1].rstrip(']')}={v}" for k, v in r.items()))
