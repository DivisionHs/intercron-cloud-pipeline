"""
iniciar_gatilho_synapse.py

Objetivo : INICIAR um gatilho do Synapse (synapse-intercron-bi) e confirmar que o estado virou "Started".
           Nao dispara o pipeline na hora: o gatilho passa a disparar nos horarios que ja tem configurados.
Uso      : python iniciar_gatilho_synapse.py <nome_do_gatilho>      (ex.: tg_mensal_iqvia)
Seguranca: nao pede senha; nao se conecta ao IQVIA. Para PARAR: o mesmo endereco com /stop em vez de /start
           (az rest --method post --resource https://dev.azuresynapse.net --url ".../triggers/<nome>/stop?api-version=2020-12-01").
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


def chamar(metodo, caminho, tok):
    req = urllib.request.Request(BASE + caminho + V, data=b"{}" if metodo == "POST" else None, method=metodo,
                                 headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"})
    for _ in range(5):
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                texto = r.read()
                return json.loads(texto) if texto else {}
        except urllib.error.HTTPError as e:
            sys.exit(f"ERRO {e.code} em {metodo} {caminho}: {e.read().decode()[:500]}")
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            time.sleep(5)  # iniciar um gatilho ja iniciado e inofensivo, entao repetir e seguro
    sys.exit("Sem resposta do Synapse depois de 5 tentativas.")


def main():
    if len(sys.argv) != 2:
        sys.exit("Uso: python iniciar_gatilho_synapse.py <nome_do_gatilho>")
    nome = sys.argv[1]
    tok = token()
    antes = chamar("GET", f"/triggers/{nome}", tok)["properties"].get("runtimeState")
    print("Estado antes:", antes)
    if antes != "Started":
        chamar("POST", f"/triggers/{nome}/start", tok)
    for _ in range(12):
        time.sleep(5)
        estado = chamar("GET", f"/triggers/{nome}", tok)["properties"].get("runtimeState")
        print("Estado:", estado)
        if estado == "Started":
            break
    else:
        sys.exit("O gatilho nao chegou a Started em 60 s. Conferir no Synapse Studio.")
    r = chamar("GET", f"/triggers/{nome}", tok)["properties"]["typeProperties"]["recurrence"]
    print("Agenda:", r["frequency"], "dias", r["schedule"].get("monthDays"), "horas", r["schedule"].get("hours"),
          "minutos", r["schedule"].get("minutes"), "fuso", r.get("timeZone"))


if __name__ == "__main__":
    main()
