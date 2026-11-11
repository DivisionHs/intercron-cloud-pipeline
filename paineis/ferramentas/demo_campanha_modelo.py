"""
Gera o MODELO SEMANTICO (TMDL) do painel de demonstracao da nova base do Campanha de Vendas (dados ficticios).
Fontes (consultas M): pasta Aprovados (vendas), pasta Entrada (nomes dos arquivos), ultimo relatorio de validacao, dim_redes.csv.
Calendario de domingo a sabado (Dim_Semana) e tabela de entregas (rede x semana) em DAX.
Saida: C:\\intercron-cloud-pipeline\\paineis\\demo-campanha\\Demo-Campanha.SemanticModel
Uso: py demo_campanha_modelo.py
"""
import os
import shutil
import sys
import uuid

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = r"C:\intercron-cloud-pipeline\paineis\demo-campanha"
SM = os.path.join(RAIZ, "Demo-Campanha.SemanticModel")
PASTA_DEMO = r"C:\Users\davih\Meu Drive\Mind\01-Projetos\Intercron\Campanha-de-Vendas-Base-Nova\Demo"
IQVIA_SM = r"C:\intercron-cloud-pipeline\paineis\painel-iqvia\Painel-IQVIA.SemanticModel"


def gravar(caminho, texto):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)


def tag():
    return str(uuid.uuid4())


def coluna(nome, tipo, origem=None, fmt=None, ordem=None, calculada=False):
    q = f"'{nome}'" if any(c in nome for c in " ()-ºáéíóúãõçÁÉÍÓÚ") else nome
    t = f"\tcolumn {q}\n\t\tdataType: {tipo}\n"
    if fmt:
        t += f"\t\tformatString: {fmt}\n"
    t += f"\t\tlineageTag: {tag()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: {origem or nome}\n"
    if ordem:
        t += f"\t\tsortByColumn: {ordem}\n"
    return t + "\n"


def tabela_m(nome, colunas, m):
    corpo = "\n".join("\t\t\t\t" + l for l in m.strip().splitlines())
    return (f"table {nome}\n\tlineageTag: {tag()}\n\n" + "".join(colunas)
            + f"\tpartition {nome} = m\n\t\tmode: import\n\t\tsource =\n{corpo}\n\n\tannotation PBI_ResultType = Table\n")


def tabela_calc(nome, colunas, dax):
    corpo = "\n".join("\t\t\t" + l for l in dax.strip().splitlines())
    return (f"table {nome}\n\tlineageTag: {tag()}\n\n" + "".join(colunas)
            + f"\tpartition {nome} = calculated\n\t\tmode: import\n\t\tsource =\n{corpo}\n")


XLSX = 'Table.SelectRows(Arquivos, each [Extension] = ".xlsx" and not Text.StartsWith([Name], "~$"))'
COD = 'Text.BeforeDelimiter([Name], "_", {0, RelativePosition.FromEnd})'
DATA = 'Date.FromText(Text.AfterDelimiter(Text.BeforeDelimiter([Name], ".", {0, RelativePosition.FromEnd}), "_", {0, RelativePosition.FromEnd}), [Format = "yyyy-MM-dd", Culture = "en-US"])'

M_VENDAS = f"""
let
    Arquivos = Folder.Files(PastaDemo & "\\Aprovados"),
    Xlsx = {XLSX},
    ComDados = Table.AddColumn(Xlsx, "Dados", each Table.PromoteHeaders(Excel.Workbook([Content], null, true){{[Item = "MODELO", Kind = "Sheet"]}}[Data], [PromoteAllScalars = true])),
    Base = Table.SelectColumns(ComDados, {{"Name", "Dados"}}),
    Expandido = Table.ExpandTableColumn(Base, "Dados", {{"Descrição", "EAN", "Venda (R$)", "Volume (unid)"}}),
    ComCodigo = Table.AddColumn(Expandido, "Código", each {COD}, type text),
    ComDomingo = Table.AddColumn(ComCodigo, "Domingo", each {DATA}, type date),
    Renomeado = Table.RenameColumns(ComDomingo, {{{{"Name", "Arquivo"}}, {{"Descrição", "Produto"}}, {{"Venda (R$)", "Venda"}}, {{"Volume (unid)", "Volume"}}}}),
    Tipos = Table.TransformColumnTypes(Renomeado, {{{{"Arquivo", type text}}, {{"Produto", type text}}, {{"EAN", type text}}, {{"Venda", type number}}, {{"Volume", type number}}}}, "en-US")
in
    Tipos
"""

M_ENTRADA = f"""
let
    Arquivos = Folder.Files(PastaDemo & "\\Entrada"),
    Xlsx = {XLSX},
    ComCodigo = Table.AddColumn(Xlsx, "Código", each {COD}, type text),
    ComData = Table.AddColumn(ComCodigo, "Data no nome", each {DATA}, type date),
    ComDomingo = Table.AddColumn(ComData, "Domingo", each Date.StartOfWeek([Data no nome], Day.Sunday), type date),
    Selecionado = Table.SelectColumns(ComDomingo, {{"Name", "Código", "Data no nome", "Domingo"}}),
    Renomeado = Table.RenameColumns(Selecionado, {{{{"Name", "Arquivo"}}}})
in
    Renomeado
"""


def m_relatorio(aba, tipos, renomear):
    return f"""
let
    Arquivos = Table.SelectRows(Folder.Files(PastaDemo & "\\Relatorio"), each [Extension] = ".xlsx" and not Text.StartsWith([Name], "~$")),
    MaisRecente = Table.FirstN(Table.Sort(Arquivos, {{{{"Date modified", Order.Descending}}}}), 1),
    Aba = Excel.Workbook(MaisRecente{{0}}[Content], true, true){{[Item = "{aba}", Kind = "Sheet"]}}[Data],
    Renomeado = Table.RenameColumns(Aba, {renomear}),
    Tipos = Table.TransformColumnTypes(Renomeado, {tipos}, "en-US")
in
    Tipos
"""


M_RESUMO = m_relatorio("RESUMO",
                       '{{"Código", type text}, {"Arquivo", type text}, {"Domingo", type date}, {"Linhas", Int64.Type}, {"Venda total", type number}, {"Situação", type text}, {"Erros", Int64.Type}, {"Avisos", Int64.Type}}',
                       '{{"Rede", "Código"}, {"Semana (domingo)", "Domingo"}, {"Venda total (R$)", "Venda total"}}')
M_DETALHE = m_relatorio("DETALHE",
                        '{{"Código", type text}, {"Arquivo", type text}, {"Gravidade", type text}, {"Assunto", type text}, {"Detalhe", type text}}',
                        '{{"Rede", "Código"}}')
M_REDES = """
let
    Fonte = Csv.Document(File.Contents(PastaDemo & "\\dim_redes.csv"), [Delimiter = ";", Encoding = 65001, QuoteStyle = QuoteStyle.None]),
    Cabecalho = Table.PromoteHeaders(Fonte, [PromoteAllScalars = true]),
    Tipos = Table.TransformColumnTypes(Cabecalho, {{"Código do arquivo", type text}, {"Rede", type text}, {"Bandeira", type text}})
in
    Tipos
"""

DAX_SEMANA = """
VAR inicio = DATE ( 2025, 1, 1 )
VAR fim = DATE ( 2027, 12, 31 )
VAR dom0 = inicio - ( WEEKDAY ( inicio, 1 ) - 1 )
VAR n = INT ( ( fim - dom0 ) / 7 ) + 1
VAR base = SELECTCOLUMNS ( GENERATESERIES ( 0, n - 1 ), "Domingo", dom0 + [Value] * 7 )
VAR t1 = ADDCOLUMNS ( base, "Sábado", [Domingo] + 6 )
VAR t2 = ADDCOLUMNS ( t1, "Ano", YEAR ( [Sábado] ), "Mês nº", MONTH ( [Sábado] ) )
VAR t3 = ADDCOLUMNS (
    t2,
    "Semana do ano", INT ( ( [Sábado] - DATE ( [Ano], 1, 1 ) ) / 7 ) + 1,
    "Semana do mês", INT ( ( DAY ( [Sábado] ) - 1 ) / 7 ) + 1,
    "Mês", SWITCH ( [Mês nº], 1, "Janeiro", 2, "Fevereiro", 3, "Março", 4, "Abril", 5, "Maio", 6, "Junho", 7, "Julho", 8, "Agosto", 9, "Setembro", 10, "Outubro", 11, "Novembro", 12, "Dezembro" ),
    "Mês abrev", SWITCH ( [Mês nº], 1, "Jan", 2, "Fev", 3, "Mar", 4, "Abr", 5, "Mai", 6, "Jun", 7, "Jul", 8, "Ago", 9, "Set", 10, "Out", 11, "Nov", 12, "Dez" )
)
RETURN
    ADDCOLUMNS (
        t3,
        "Semana", "S" & FORMAT ( [Semana do ano], "00" ) & "/" & [Ano],
        "Período", FORMAT ( [Domingo], "dd/mm" ) & " a " & FORMAT ( [Sábado], "dd/mm" ),
        "Mês e ano", [Mês abrev] & "/" & RIGHT ( [Ano], 2 ),
        "Ordem semana", [Ano] * 100 + [Semana do ano],
        "Ordem mês", [Ano] * 100 + [Mês nº]
    )
"""

DAX_ENTREGAS = """
VAR semanas = FILTER ( SELECTCOLUMNS ( Dim_Semana, "Domingo", Dim_Semana[Domingo] ),
    [Domingo] >= MIN ( ft_VENDA_REDES[Domingo] ) && [Domingo] <= MAX ( ft_VENDA_REDES[Domingo] ) )
VAR redes = SELECTCOLUMNS ( dim_Redes, "Código", dim_Redes[Código do arquivo] )
RETURN
    ADDCOLUMNS (
        CROSSJOIN ( semanas, redes ),
        "Status",
            VAR d = [Domingo]
            VAR c = [Código]
            RETURN
                IF ( COUNTROWS ( FILTER ( ft_VENDA_REDES, ft_VENDA_REDES[Domingo] = d && ft_VENDA_REDES[Código] = c ) ) > 0, "Aprovado",
                    IF ( COUNTROWS ( FILTER ( ft_ENTRADA, ft_ENTRADA[Domingo] = d && ft_ENTRADA[Código] = c ) ) > 0, "Reprovado", "Não enviado" ) )
    )
"""

# ---------------------------------------------------------------- medidas (nome, DAX, formato, pasta)
GREEN, RED, AMBAR, CINZA = "#1E8E3E", "#D93025", "#B7791F", "#6B6B6B"
MEDIDAS = [
    ("Vendas R$", "SUM ( ft_VENDA_REDES[Venda] )", "#,0.00", "1 Vendas"),
    ("Volume (unid)", "SUM ( ft_VENDA_REDES[Volume] )", "#,0", "1 Vendas"),
    ("Produtos vendidos", "DISTINCTCOUNT ( ft_VENDA_REDES[EAN] )", "#,0", "1 Vendas"),
    ("Vendas R$ semana anterior",
     "VAR d = MAX ( Dim_Semana[Domingo] ) RETURN CALCULATE ( [Vendas R$], REMOVEFILTERS ( Dim_Semana ), Dim_Semana[Domingo] = d - 7 )", "#,0.00", "1 Vendas"),
    ("Variação vs semana anterior %", "DIVIDE ( [Vendas R$] - [Vendas R$ semana anterior], [Vendas R$ semana anterior] )", "+0.0%;-0.0%;0.0%", "1 Vendas"),
    ("Variação texto",
     "VAR v = [Variação vs semana anterior %] RETURN IF ( ISBLANK ( v ), \"Sem semana anterior\", IF ( v >= 0, \"▲ \", \"▼ \" ) & FORMAT ( ABS ( v ), \"0.0%\" ) & \" vs semana anterior\" )", "", "1 Vendas"),
    ("Variação cor", f"VAR v = [Variação vs semana anterior %] RETURN IF ( ISBLANK ( v ), \"{CINZA}\", IF ( v >= 0, \"{GREEN}\", \"{RED}\" ) )", "", "1 Vendas"),
    ("Rótulo semana selecionada",
     "VAR d = MAX ( Dim_Semana[Domingo] ) RETURN MAXX ( FILTER ( ALL ( Dim_Semana ), Dim_Semana[Domingo] = d ), [Semana] & \" (\" & [Período] & \")\" )", "", "1 Vendas"),
    ("Redes esperadas", "COUNTROWS ( Entregas )", "0", "2 Entregas"),
    ("Redes com arquivo aprovado", "CALCULATE ( COUNTROWS ( Entregas ), Entregas[Status] = \"Aprovado\" )", "0", "2 Entregas"),
    ("Entregas reprovadas", "CALCULATE ( COUNTROWS ( Entregas ), Entregas[Status] = \"Reprovado\" )", "0", "2 Entregas"),
    ("Entregas não enviadas", "CALCULATE ( COUNTROWS ( Entregas ), Entregas[Status] = \"Não enviado\" )", "0", "2 Entregas"),
    ("Redes pendentes", "[Redes esperadas] - [Redes com arquivo aprovado]", "0", "2 Entregas"),
    ("Entrega texto", "[Redes com arquivo aprovado] & \" de \" & [Redes esperadas] & \" redes\"", "", "2 Entregas"),
    ("% de entrega", "DIVIDE ( [Redes com arquivo aprovado], [Redes esperadas] )", "0%", "2 Entregas"),
    ("Status da entrega", "SELECTEDVALUE ( Entregas[Status] )", "", "2 Entregas"),
    ("Status cor fundo",
     "SWITCH ( SELECTEDVALUE ( Entregas[Status] ), \"Aprovado\", \"#C6EFCE\", \"Reprovado\", \"#FFC7CE\", \"Não enviado\", \"#FFEB9C\" )", "", "2 Entregas"),
    ("Status cor texto",
     "SWITCH ( SELECTEDVALUE ( Entregas[Status] ), \"Aprovado\", \"#1E6B3A\", \"Reprovado\", \"#9C1C28\", \"Não enviado\", \"#7A5B00\" )", "", "2 Entregas"),
    ("Arquivos aprovados", "CALCULATE ( COUNTROWS ( Validacao_Resumo ), Validacao_Resumo[Situação] = \"APROVADO\" )", "0", "3 Validação"),
    ("Arquivos com atenção", "CALCULATE ( COUNTROWS ( Validacao_Resumo ), Validacao_Resumo[Situação] = \"ATENÇÃO\" )", "0", "3 Validação"),
    ("Arquivos reprovados", "CALCULATE ( COUNTROWS ( Validacao_Resumo ), Validacao_Resumo[Situação] = \"REPROVADO\" )", "0", "3 Validação"),
    ("Situação cor fundo",
     "SWITCH ( SELECTEDVALUE ( Validacao_Resumo[Situação] ), \"APROVADO\", \"#C6EFCE\", \"ATENÇÃO\", \"#FFEB9C\", \"REPROVADO\", \"#FFC7CE\" )", "", "3 Validação"),
    ("Situação cor texto",
     "SWITCH ( SELECTEDVALUE ( Validacao_Resumo[Situação] ), \"APROVADO\", \"#1E6B3A\", \"ATENÇÃO\", \"#7A5B00\", \"REPROVADO\", \"#9C1C28\" )", "", "3 Validação"),
    ("Venda conferida (relatório)", "CALCULATE ( SUM ( Validacao_Resumo[Venda total] ), Validacao_Resumo[Situação] <> \"REPROVADO\" )", "#,0.00", "4 Conferência"),
    ("Diferença painel x relatório", "[Vendas R$] - [Venda conferida (relatório)]", "#,0.00;-#,0.00;0.00", "4 Conferência"),
    ("Conferência texto",
     "IF ( ISBLANK ( [Venda conferida (relatório)] ), \"Sem arquivo aprovado\", IF ( ABS ( [Diferença painel x relatório] ) < 0.01, \"Confere\", \"Divergente\" ) )", "", "4 Conferência"),
    ("Conferência cor fundo",
     "SWITCH ( [Conferência texto], \"Confere\", \"#C6EFCE\", \"Divergente\", \"#FFC7CE\", \"#EEEEEE\" )", "", "4 Conferência"),
    ("Conferência cor texto",
     "SWITCH ( [Conferência texto], \"Confere\", \"#1E6B3A\", \"Divergente\", \"#9C1C28\", \"#5B6B82\" )", "", "4 Conferência"),
]

# ---------------------------------------------------------------- montagem
if os.path.isdir(SM):
    shutil.rmtree(SM)
os.makedirs(os.path.join(SM, "definition", "tables"))
os.makedirs(os.path.join(SM, "definition", "cultures"))
gravar(os.path.join(SM, "definition.pbism"), open(os.path.join(IQVIA_SM, "definition.pbism"), encoding="utf-8").read())
gravar(os.path.join(SM, "definition", "database.tmdl"), open(os.path.join(IQVIA_SM, "definition", "database.tmdl"), encoding="utf-8").read())
gravar(os.path.join(SM, "definition", "cultures", "pt-BR.tmdl"), 'cultureInfo pt-BR\n\n\tlinguisticMetadata =\n\t\t\t{\n\t\t\t  "Version": "2.0.0",\n\t\t\t  "Language": "pt-BR"\n\t\t\t}\n\t\tcontentType: json\n')
gravar(os.path.join(SM, ".platform"), '{\n  "$schema": "https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json",\n'
       f'  "metadata": {{"type": "SemanticModel", "displayName": "Demo Campanha de Vendas"}},\n  "config": {{"version": "2.0", "logicalId": "{tag()}"}}\n}}\n')

T = os.path.join(SM, "definition", "tables")
gravar(os.path.join(T, "ft_VENDA_REDES.tmdl"), tabela_m("ft_VENDA_REDES", [
    coluna("Arquivo", "string"), coluna("Produto", "string"), coluna("EAN", "string"), coluna("Venda", "double", fmt="#,0.00"),
    coluna("Volume", "double", fmt="#,0"), coluna("Código", "string"), coluna("Domingo", "dateTime", fmt="dd/mm/yyyy")], M_VENDAS))
gravar(os.path.join(T, "ft_ENTRADA.tmdl"), tabela_m("ft_ENTRADA", [
    coluna("Arquivo", "string"), coluna("Código", "string"), coluna("Data no nome", "dateTime", fmt="dd/mm/yyyy"),
    coluna("Domingo", "dateTime", fmt="dd/mm/yyyy")], M_ENTRADA))
gravar(os.path.join(T, "Validacao_Resumo.tmdl"), tabela_m("Validacao_Resumo", [
    coluna("Código", "string"), coluna("Arquivo", "string"), coluna("Domingo", "dateTime", fmt="dd/mm/yyyy"), coluna("Linhas", "int64", fmt="0"),
    coluna("Venda total", "double", fmt="#,0.00"), coluna("Situação", "string"), coluna("Erros", "int64", fmt="0"), coluna("Avisos", "int64", fmt="0")], M_RESUMO))
gravar(os.path.join(T, "Validacao_Detalhe.tmdl"), tabela_m("Validacao_Detalhe", [
    coluna("Código", "string"), coluna("Arquivo", "string"), coluna("Gravidade", "string"), coluna("Assunto", "string"), coluna("Detalhe", "string")], M_DETALHE))
gravar(os.path.join(T, "dim_Redes.tmdl"), tabela_m("dim_Redes", [
    coluna("Código do arquivo", "string"), coluna("Rede", "string"), coluna("Bandeira", "string")], M_REDES))
gravar(os.path.join(T, "Dim_Semana.tmdl"), tabela_calc("Dim_Semana", [
    coluna("Domingo", "dateTime", "[Domingo]", "dd/mm/yyyy"), coluna("Sábado", "dateTime", "[Sábado]", "dd/mm/yyyy"), coluna("Ano", "int64", "[Ano]", "0"),
    coluna("Mês nº", "int64", "[Mês nº]", "0"), coluna("Semana do ano", "int64", "[Semana do ano]", "0"), coluna("Semana do mês", "int64", "[Semana do mês]", "0"),
    coluna("Mês", "string", "[Mês]", ordem="'Mês nº'"), coluna("Mês abrev", "string", "[Mês abrev]"), coluna("Semana", "string", "[Semana]", ordem="'Ordem semana'"),
    coluna("Período", "string", "[Período]"), coluna("Mês e ano", "string", "[Mês e ano]", ordem="'Ordem mês'"),
    coluna("Ordem semana", "int64", "[Ordem semana]", "0"), coluna("Ordem mês", "int64", "[Ordem mês]", "0")], DAX_SEMANA))
gravar(os.path.join(T, "Entregas.tmdl"), tabela_calc("Entregas", [
    coluna("Domingo", "dateTime", "[Domingo]", "dd/mm/yyyy"), coluna("Código", "string", "[Código]"), coluna("Status", "string", "[Status]")], DAX_ENTREGAS))
med = [f"table Medidas\n\tlineageTag: {tag()}\n"]
for nome, expr, fmt, pasta in MEDIDAS:
    med.append(f"\tmeasure '{nome}' = {expr}\n" + (f"\t\tformatString: {fmt}\n" if fmt else "") + f"\t\tdisplayFolder: {pasta}\n\t\tlineageTag: {tag()}\n")
med.append(f"\tcolumn Coluna\n\t\tdataType: string\n\t\tisHidden\n\t\tlineageTag: {tag()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: Coluna\n\n"
           "\tpartition Medidas = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n\t\t\t\t    Fonte = #table({\"Coluna\"}, {})\n\t\t\t\tin\n\t\t\t\t    Fonte\n")
gravar(os.path.join(T, "Medidas.tmdl"), "\n".join(med))

gravar(os.path.join(SM, "definition", "expressions.tmdl"),
       f'expression PastaDemo = "{PASTA_DEMO}" meta [IsParameterQuery = true, Type = "Text", IsParameterQueryRequired = true]\n\tlineageTag: {tag()}\n\n\tannotation PBI_ResultType = Text\n')
CR = "dim_Redes.'Código do arquivo'"
rel = [("ft_VENDA_REDES.'Código'", CR), ("ft_VENDA_REDES.Domingo", "Dim_Semana.Domingo"),
       ("Entregas.'Código'", CR), ("Entregas.Domingo", "Dim_Semana.Domingo"),
       ("Validacao_Resumo.'Código'", CR), ("Validacao_Resumo.Domingo", "Dim_Semana.Domingo"),
       ("Validacao_Detalhe.'Código'", CR)]
gravar(os.path.join(SM, "definition", "relationships.tmdl"),
       "\n".join(f"relationship {tag()}\n\tfromColumn: {a}\n\ttoColumn: {b}\n" for a, b in rel))
ordem = ["ft_VENDA_REDES", "ft_ENTRADA", "Validacao_Resumo", "Validacao_Detalhe", "dim_Redes", "Dim_Semana", "Entregas", "Medidas"]
gravar(os.path.join(SM, "definition", "model.tmdl"),
       "model Model\n\tculture: pt-BR\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: pt-BR\n\tvalueFilterBehavior: independent\n"
       "\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\nannotation __PBI_TimeIntelligenceEnabled = 0\n\n"
       "annotation PBI_QueryOrder = [\"PastaDemo\"," + ",".join(f'"{n}"' for n in ordem[:5]) + "]\n\nannotation PBI_ProTooling = [\"DevMode\"]\n\n"
       + "".join(f"ref table {n}\n" for n in ordem) + "ref expression PastaDemo\n\nref cultureInfo pt-BR\n")
print("Modelo gerado em", SM, "| medidas:", len(MEDIDAS))
