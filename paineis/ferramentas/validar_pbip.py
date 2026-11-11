"""Valida os JSON do relatorio PBIR contra os esquemas oficiais e confere o TMDL de forma basica."""
import glob
import json
import os
import re
import sys

from jsonschema import Draft7Validator, Draft202012Validator

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.environ.get("PBIP_RAIZ", r"C:\intercron-cloud-pipeline\paineis\painel-iqvia")
NOME = os.environ.get("PBIP_NOME", "Painel-IQVIA")
ESQ = {n: json.load(open(os.path.join(AQUI, "schemas", n), encoding="utf-8"))
       for n in ("visual.json", "page.json", "pages.json", "report.json", "pbir.json", "pbip.json")}
if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def validar(caminho, esquema):
    dados = json.load(open(caminho, encoding="utf-8"))
    cls = Draft202012Validator if "2020-12" in esquema.get("$schema", "") else Draft7Validator
    erros = sorted(cls(esquema).iter_errors(dados), key=lambda e: list(e.path))
    return erros


total, falhas = 0, 0
alvos = [(os.path.join(RAIZ, NOME + ".pbip"), "pbip.json"),
         (os.path.join(RAIZ, NOME + ".Report", "definition.pbir"), "pbir.json"),
         (os.path.join(RAIZ, NOME + ".Report", "definition", "report.json"), "report.json"),
         (os.path.join(RAIZ, NOME + ".Report", "definition", "pages", "pages.json"), "pages.json")]
alvos += [(p, "page.json") for p in glob.glob(os.path.join(RAIZ, NOME + ".Report", "definition", "pages", "*", "page.json"))]
alvos += [(p, "visual.json") for p in glob.glob(os.path.join(RAIZ, NOME + ".Report", "definition", "pages", "*", "visuals", "*", "visual.json"))]
for caminho, esq in alvos:
    total += 1
    erros = validar(caminho, ESQ[esq])
    if erros:
        falhas += 1
        print("FALHOU:", os.path.relpath(caminho, RAIZ))
        for e in erros[:4]:
            print("   ", "/".join(map(str, e.path)), "->", e.message[:200])
print(f"JSON validados: {total}, com erro: {falhas}")

# TMDL: checagens basicas (indentacao com tab, nomes de medida unicos, colunas citadas existem)
medidas = open(os.path.join(RAIZ, NOME + ".SemanticModel", "definition", "tables", "Medidas.tmdl"), encoding="utf-8").read()
nomes = re.findall(r"^\tmeasure '([^']+)' =", medidas, re.M)
print("Medidas no TMDL:", len(nomes), "| duplicadas:", len(nomes) - len(set(nomes)))
usadas = set()
for p in glob.glob(os.path.join(RAIZ, NOME + ".Report", "definition", "pages", "*", "visuals", "*", "visual.json")):
    usadas |= set(re.findall(r'"Property": "([^"]+)"', open(p, encoding="utf-8").read()))
cols = set()
for t in glob.glob(os.path.join(RAIZ, NOME + ".SemanticModel", "definition", "tables", "*.tmdl")):
    cols |= set(re.findall(r"^\t(?:column|measure) '?([^'\n=]+?)'?(?: =|$)", open(t, encoding="utf-8").read(), re.M))
faltam = sorted(u for u in usadas if u not in cols)
print("Campos usados nos visuais que nao existem no modelo:", faltam or "nenhum")
