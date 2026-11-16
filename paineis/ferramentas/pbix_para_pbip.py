"""
Converte um .pbix em PBIP (projeto do Power BI), sem alterar o .pbix.
- Relatorio: copia do pbix as partes Report/definition (PBIR), Report/StaticResources e Report/CustomVisuals.
- Modelo semantico: usa o database.json gerado pelo pbi-tools (extract, modelo em modo Raw) como model.bim.
  O PBIP nao guarda dados: ao abrir, e preciso atualizar.
So le o pbix e a pasta extraida; escreve apenas na pasta de saida (que nao pode existir ainda).

Uso:  py pbix_para_pbip.py <arquivo.pbix> <pasta_extraida_pbi_tools> <pasta_de_saida> <nome>
Exemplo de extracao:  pbi-tools extract arquivo.pbix -extractFolder C:/curto/ex -modelSerialization Raw
(use um caminho curto: o pbi-tools falha com caminhos longos nos visuais customizados)
"""
import json
import os
import sys
import uuid
import zipfile

sys.stdout.reconfigure(encoding="utf-8")


def grava(caminho, conteudo, binario=False):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "wb" if binario else "w", **({} if binario else {"encoding": "utf-8"})) as f:
        f.write(conteudo)


def main():
    pbix, extraida, saida, nome = sys.argv[1:5]
    if os.path.exists(saida):
        sys.exit("A pasta de saida ja existe: " + saida)
    rel = os.path.join(saida, nome + ".Report")
    mod = os.path.join(saida, nome + ".SemanticModel")

    # relatorio (PBIR) a partir do proprio pbix
    z = zipfile.ZipFile(pbix)
    n_arq = 0
    for item in z.namelist():
        if item.startswith("Report/") and not item.endswith("/"):
            destino = os.path.join(rel, item[len("Report/"):])
            grava(destino, z.read(item), binario=True)
            n_arq += 1
    if not os.path.exists(os.path.join(rel, "definition", "report.json")):
        sys.exit("O pbix nao tem Report/definition (relatorio em formato PBIR). Nada foi convertido.")

    grava(os.path.join(rel, "definition.pbir"), json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
        "version": "4.0",
        "datasetReference": {"byPath": {"path": "../%s.SemanticModel" % nome}},
    }, indent=2))
    grava(os.path.join(rel, ".platform"), json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
        "metadata": {"type": "Report", "displayName": nome},
        "config": {"version": "2.0", "logicalId": str(uuid.uuid4())},
    }, indent=2))

    # modelo semantico (TMSL) a partir da extracao do pbi-tools
    with open(os.path.join(extraida, "Model", "database.json"), encoding="utf-8-sig") as f:
        banco = json.load(f)
    banco["name"] = nome
    grava(os.path.join(mod, "model.bim"), json.dumps(banco, indent=2, ensure_ascii=False))
    grava(os.path.join(mod, "definition.pbism"), json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json",
        "version": "1.0",
        "settings": {},
    }, indent=2))
    grava(os.path.join(mod, ".platform"), json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",
        "metadata": {"type": "SemanticModel", "displayName": nome},
        "config": {"version": "2.0", "logicalId": str(uuid.uuid4())},
    }, indent=2))

    grava(os.path.join(saida, nome + ".pbip"), json.dumps({
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
        "version": "1.0",
        "artifacts": [{"report": {"path": nome + ".Report"}}],
        "settings": {"enableAutoRecovery": True},
    }, indent=2))
    print("PBIP criado em", saida, "| arquivos do relatorio:", n_arq, "| tabelas no modelo:", len(banco["model"]["tables"]))


if __name__ == "__main__":
    main()
