"""
Cria a pagina '3b' como COPIA exata da pagina 3 (do jeito que o Davi deixou), logo depois dela, para testar outro visual da loja
da Microsoft no lugar da matriz sem mexer na original. Novos nomes de visuais; filtros continuam sincronizados com as demais paginas.
Desktop FECHADO ao rodar.  Uso: py duplicar_pagina3.py
"""
import json
import os
import secrets
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pbir_visuais as pv

RP = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia\Painel-IQVIA.Report"
pv.iniciar(RP)
NOME_3B = "3b. Produtos e oportunidades (teste de visual)"
pages = os.path.join(RP, "definition", "pages")


def nome_pagina(n):
    f = os.path.join(pages, n, "page.json")
    return json.load(open(f, encoding="utf-8"))["displayName"] if os.path.isfile(f) else None


assert NOME_3B not in [nome_pagina(n) for n in os.listdir(pages)], "a pagina 3b ja existe"
pid3 = [n for n in os.listdir(pages) if nome_pagina(n) == "3. Produtos e oportunidades"][0]
novo = secrets.token_hex(10)
shutil.copytree(os.path.join(pages, pid3), os.path.join(pages, novo))
pj = os.path.join(pages, novo, "page.json")
p = json.load(open(pj, encoding="utf-8"))
p["name"], p["displayName"] = novo, NOME_3B
pv.gravar_json(pj, p)
vis = os.path.join(pages, novo, "visuals")
for n in os.listdir(vis):
    nn = secrets.token_hex(10)
    f = os.path.join(vis, n, "visual.json")
    j = json.load(open(f, encoding="utf-8"))
    j["name"] = nn
    s = json.dumps(j, ensure_ascii=False).replace('"3. Produtos e oportunidades"', '"3b. Produtos e oportunidades (teste de visual)"')
    pv.gravar_json(f, json.loads(s))
    os.rename(os.path.join(vis, n), os.path.join(vis, nn))
po = os.path.join(pages, "pages.json")
pg = json.load(open(po, encoding="utf-8"))
pg["pageOrder"].insert(pg["pageOrder"].index(pid3) + 1, novo)
pv.gravar_json(po, pg)
print("Pagina 3b criada:", novo, "| visuais:", len(os.listdir(vis)))
