"""
Migra as fontes do PBIP do Acompanhamento Semanal de caminhos locais (File.Contents) para o SharePoint (Web.Contents),
mantendo as correcoes de EAN e de colunas, e refaz duas tabelas:
  - ft_PRECOS: so EAN, PRECO SUGERIDO e PRECO OFERTA da planilha de sortimento de 2026 (as outras 76 colunas do modelo saem, nada as usa).
  - ft_CUSTOS: custo por UF lido da aba oculta CUSTOS da planilha de 2026 (coluna "PRECO FINAL" por UF), com Atributo = "CUSTO " + UF,
    que e o texto usado em d_REDES[TIPO CUSTO]. Premissa a confirmar com o time comercial: PRECO FINAL por UF e o custo da rede.
Faz uma copia do model.bim original em <pasta_do_pbip>/_backup_modelo_caminho_local/ antes de alterar.

Uso:  py migrar_acompanhamento_semanal_sharepoint.py <pasta_do_pbip> <nome>
"""
import json
import os
import re
import shutil
import sys

sys.stdout.reconfigure(encoding="utf-8")
BASE = "https://intercronadm-my.sharepoint.com/personal/power_bi_intercron_com_br/Documents/BI%20Intercron/"
URL = {
    "BASE_CAMPANHAS.xlsx": BASE + "Bases%20Compartilhadas/BASE_CAMPANHAS.xlsx",
    "2026 Base Sortimento AssiFarma - Intercron.xlsx": BASE + "Acompanhamento%20Semanal/2026%20Base%20Sortimento%20AssiFarma%20-%20Intercron.xlsx",
    "bd_CATEGORIAS.xlsb": BASE + "Bases%20Compartilhadas/bd_CATEGORIAS.xlsb",
    "d_CATEGORIA.xlsx": BASE + "Bases%20Compartilhadas/d_CATEGORIA.xlsx",
}
URL_SORT = URL["2026 Base Sortimento AssiFarma - Intercron.xlsx"]

M_PRECOS = """let
    Fonte = Excel.Workbook(Web.Contents("%s"), null, true),
    Tabela1_Table = Fonte{[Item="Tabela1",Kind="Table"]}[Data],
    #"Colunas Usadas" = Table.SelectColumns(Tabela1_Table, {"EAN", "PREÇO SUGERIDO", "PREÇO OFERTA"}),
    #"Tipos" = Table.TransformColumns(#"Colunas Usadas", {{"EAN", each try Int64.From(_) otherwise null, Int64.Type}, {"PREÇO SUGERIDO", each try Number.From(_) otherwise null, type number}, {"PREÇO OFERTA", each try Number.From(_) otherwise null, type number}}),
    #"Sem EAN" = Table.SelectRows(#"Tipos", each [EAN] <> null)
in
    #"Sem EAN\"""" % URL_SORT

M_CUSTOS = """let
    Fonte = Excel.Workbook(Web.Contents("%s"), null, true),
    CUSTOS_Sheet = Fonte{[Item="CUSTOS",Kind="Sheet"]}[Data],
    Dados = Table.Skip(CUSTOS_Sheet, 4),
    Selecionadas = Table.SelectColumns(Dados, {"Column1", "Column2", "Column3", "Column4", "Column5", "Column6", "Column7", "Column8", "Column9", "Column10"}),
    Renomeadas = Table.RenameColumns(Selecionadas, {{"Column1", "EAN"}, {"Column2", "CUSTO BA"}, {"Column3", "CUSTO DF"}, {"Column4", "CUSTO MG"}, {"Column5", "CUSTO MG S/ ST"}, {"Column6", "CUSTO PB"}, {"Column7", "CUSTO PR"}, {"Column8", "CUSTO RJ"}, {"Column9", "CUSTO SP"}, {"Column10", "CUSTO SP S/ ST"}}),
    #"EAN" = Table.TransformColumns(Renomeadas, {{"EAN", each try Int64.From(_) otherwise null, Int64.Type}}),
    #"Sem EAN" = Table.SelectRows(#"EAN", each [EAN] <> null),
    Despivotada = Table.UnpivotOtherColumns(#"Sem EAN", {"EAN"}, "Atributo", "Valor"),
    #"Valor" = Table.TransformColumns(Despivotada, {{"Valor", each try Number.From(_) otherwise null, type number}}),
    #"Sem Valor Vazio" = Table.SelectRows(#"Valor", each [Valor] <> null)
in
    #"Sem Valor Vazio\"""" % URL_SORT


def troca_fonte(expr):
    """Troca File.Contents("<caminho local>") por Web.Contents("<url>") quando o arquivo esta no mapa."""
    def sub(m):
        caminho = m.group(1)
        nome = re.split(r"[\\/]", caminho)[-1]
        return 'Web.Contents("%s")' % URL[nome] if nome in URL else m.group(0)
    return re.sub(r'File\.Contents\("([^"]+)"\)', sub, expr)


def main():
    pasta, nome = sys.argv[1], sys.argv[2]
    bim = os.path.join(pasta, nome + ".SemanticModel", "model.bim")
    bak = os.path.join(pasta, "_backup_modelo_caminho_local")
    os.makedirs(bak, exist_ok=True)
    if not os.path.exists(os.path.join(bak, "model.bim")):
        shutil.copy2(bim, os.path.join(bak, "model.bim"))
    with open(bim, encoding="utf-8") as f:
        d = json.load(f)
    resumo = []
    for t in d["model"]["tables"]:
        p = t["partitions"][0]["source"]
        expr = p.get("expression")
        if not expr or p.get("type") != "m":
            continue
        txt = "\n".join(expr) if isinstance(expr, list) else expr
        if t["name"] == "ft_PRECOS":
            novo = M_PRECOS
            manter = {"EAN", "PREÇO SUGERIDO", "PREÇO OFERTA"}
            antes = len(t["columns"])
            t["columns"] = [c for c in t["columns"] if c["name"] in manter or c.get("type") == "rowNumber"]
            resumo.append("ft_PRECOS: refeita; colunas %d -> %d" % (antes, len(t["columns"])))
        elif t["name"] == "ft_CUSTOS":
            novo = M_CUSTOS
            resumo.append("ft_CUSTOS: refeita a partir da aba CUSTOS")
        else:
            novo = troca_fonte(txt)
            if novo != txt:
                resumo.append("%s: fonte local -> SharePoint" % t["name"])
        p["expression"] = novo.split("\n")
    with open(bim, "w", encoding="utf-8") as f:
        json.dump(d, f, indent=2, ensure_ascii=False)
    print("\n".join(resumo))
    restantes = [t["name"] for t in d["model"]["tables"] if "File.Contents" in json.dumps(t["partitions"])]
    print("tabelas que ainda usam File.Contents:", restantes or "nenhuma")


if __name__ == "__main__":
    main()
