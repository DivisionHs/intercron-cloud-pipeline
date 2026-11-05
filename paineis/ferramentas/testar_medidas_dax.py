"""Testa as medidas de medidas_painel.py no modelo publicado (DEFINE no proprio query, sem alterar o modelo)."""
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import medidas_painel as mp

AZ = r"C:\Program Files\Microsoft SDKs\Azure\CLI2\wbin\az.cmd"
BASE = "https://api.powerbi.com/v1.0/myorg"
DID = "b3ff8591-0a00-4cf8-96a9-d20372cea0b7"
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def token():
    return subprocess.run([AZ, "account", "get-access-token", "--resource", "https://analysis.windows.net/powerbi/api",
                           "--query", "accessToken", "-o", "tsv"], capture_output=True, text=True).stdout.strip()


def chamar(metodo, url, corpo=None):
    req = urllib.request.Request(url, method=metodo, data=json.dumps(corpo).encode() if corpo is not None else None,
                                 headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.status, json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            return e.code, {"erro": e.read().decode("utf-8")[:1500]}
        except urllib.error.URLError:
            import time
            time.sleep(10)
    return 0, {"erro": "sem conexao"}


GID = chamar("GET", f"{BASE}/groups")[1]["value"][0]["id"]


def dax(q):
    cod, r = chamar("POST", f"{BASE}/groups/{GID}/datasets/{DID}/executeQueries",
                    {"queries": [{"query": q}], "serializerSettings": {"includeNulls": True}})
    if cod != 200:
        return None, r
    return r["results"][0]["tables"][0]["rows"], None


# 1) valores reais do setor (conferir as strings do corte S/RX)
rows, err = dax(f'EVALUATE SUMMARIZE({mp.P}, {mp.P}[DS_SETOR_NEC_ABERTO])')
print("Setores:", sorted(str(r.get(f"{mp.P}[DS_SETOR_NEC_ABERTO]")) for r in rows) if rows else err)

# 2) medidas
define = "DEFINE\n  TABLE Tab_Medidas = " + mp.TAB_MEDIDAS + "\n"
for nome, expr, fmt, pasta in mp.M:
    define += f"  MEASURE {mp.F}[{nome}] = {expr}\n"


def avaliar(periodo, tipo=None):
    filtros = f"{mp.D}[ID_PERIODO] = {periodo}"
    if tipo:
        filtros += f", Tab_Medidas[ID] = {tipo}"
    cols = ", ".join(f'"{n}", [{n}]' for n, *_ in mp.M)
    return dax(define + f"EVALUATE CALCULATETABLE(ROW({cols}), {filtros})")


for periodo, tipo in ((202609, None), (202609, 2)):
    rows, err = avaliar(periodo, tipo)
    print(f"\n=== Periodo {periodo} | seletor {'unidades' if tipo == 2 else 'R$ (padrao)'} ===")
    if rows is None:
        print("ERRO:", json.dumps(err, ensure_ascii=False)[:1500])
        continue
    linha = rows[0]
    for nome, expr, fmt, pasta in mp.M:
        if pasta[0] in "1" or (tipo == 2 and pasta[0] in "456"):
            continue
        v = linha.get(f"[{nome}]")
        if v is None:
            txt = "(vazio)"
        elif "%" in fmt:
            txt = f"{v * 100:,.4f}%"
        else:
            txt = f"{v:,.2f}"
        print(f"{pasta[:1]} {nome:34s} {txt}")
