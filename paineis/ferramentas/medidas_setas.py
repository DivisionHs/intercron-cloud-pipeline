"""Medidas de setas e cores (variacao com ▲ ▼ e cor) e oportunidades por rede, para a pagina 1 do wireframe."""
from medidas_painel import F, P, UN

PASTA = "12 Setas e cores"
VERDE, VERMELHO, CINZA = "#1E8E3E", "#D93025", "#6B6B6B"
S = []  # (nome, expr, formato, pasta); formato None = medida de texto


def add(nome, expr, fmt=None, pasta=PASTA):
    S.append((nome, expr, fmt, pasta))


def seta(fonte, texto_periodo, pontos):
    fmt = '"+0.00;-0.00;0.00"' if pontos else '"+0.00%;-0.00%;0.00%"'
    sufixo = f'" p.p. {texto_periodo}"' if pontos else f'" {texto_periodo}"'
    return (f'VAR v = [{fonte}] RETURN IF(ISBLANK(v), "sem comparação", IF(v >= 0, "▲ ", "▼ ") & FORMAT(v, {fmt}) & {sufixo})')


def cor_de(fonte):
    return f'VAR v = [{fonte}] RETURN IF(ISBLANK(v), "{CINZA}", IF(v > 0, "{VERDE}", IF(v < 0, "{VERMELHO}", "{CINZA}")))'


for n in ("Mercado", "Rede Assifarma", "Marca Própria"):
    add(f"{n} Seta Mês", seta(f"{n} % Var Mês Ant", "vs mês anterior", False))
    add(f"{n} Seta Ano", seta(f"{n} % Var Ano Ant", "vs ano anterior", False))
    add(f"{n} Cor Mês", cor_de(f"{n} % Var Mês Ant"))
    add(f"{n} Cor Ano", cor_de(f"{n} % Var Ano Ant"))
for n in ("% Share MP", "% Share Assifarma"):
    add(f"{n} Seta Mês", seta(f"{n} Dif p.p. Mês Ant", "vs mês anterior", True))
    add(f"{n} Seta Ano", seta(f"{n} Dif p.p. Ano Ant", "vs ano anterior", True))
    add(f"{n} Cor Mês", cor_de(f"{n} Dif p.p. Mês Ant"))
    add(f"{n} Cor Ano", cor_de(f"{n} Dif p.p. Ano Ant"))

MP_FILTROS = f'{F}[DS_BANDEIRA] <> "Concorrentes", {P}[DS_LABORATORIO] = "ASSIFARMA"'
add("Oportunidades por rede",
    f'VAR nProd = COUNTROWS(FILTER(SUMMARIZE(CALCULATETABLE({F}, {MP_FILTROS}, REMOVEFILTERS({F}[DS_REDE])), {F}[ID_PRODUTO], "v", SUM({F}[RS_PC])), [v] > 0)) '
    f'VAR vendidos = COUNTROWS(FILTER(SUMMARIZE(CALCULATETABLE({F}, {MP_FILTROS}), {F}[ID_PRODUTO], "v", SUM({F}[RS_PC])), [v] > 0)) '
    f'RETURN IF(HASONEVALUE({F}[DS_REDE]) && NOT ISBLANK(SELECTEDVALUE({F}[DS_REDE])) && NOT ISBLANK([Rede Assifarma]), nProd - vendidos)',
    UN, "7 Wireframe: visão geral")

# formato dinamico dos tres totais: com "R$" quando o seletor esta em R$, sem quando esta em unidades
FORMATO_DINAMICO = 'IF(SELECTEDVALUE(Tab_Medidas[ID], 1) = 1, """R$ ""#,0.00", "#,0")'
