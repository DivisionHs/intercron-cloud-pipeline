"""Medidas do grafico 'Crescimento contra o mesmo periodo do ano anterior' (pagina 1). Formato: (nome, DAX, formato, pasta).
Substitui o grafico de indice base 100 (Base 100 e 'Indice atual' ficam no modelo, sem uso na pagina)."""
PASTA = "14 Página 1: crescimento"
MERCADO_COR = "#6B7C93"   # o proprio mercado (referencia)
VERDE, VERMELHO, CINZA = "#1E8E3E", "#D93025", "#6B6B6B"
C = []


def add(nome, expr, fmt, pasta=PASTA):
    C.append((nome, expr, fmt, pasta))


add("Crescimento vs ano anterior",
    'SWITCH(SELECTEDVALUE(Tab_Comparativo[Item]), "Mercado", [Mercado % Var Ano Ant], "Rede Assifarma", [Rede Assifarma % Var Ano Ant], '
    '"Marca Própria", [Marca Própria % Var Ano Ant])', "+0.0%;-0.0%;0.0%")
# mercado em cinza-azulado; rede e marca propria em verde quando cresceram pelo menos como o mercado, vermelho quando menos
add("Crescimento cor",
    f'VAR grupo = SELECTEDVALUE(Tab_Comparativo[Item]) VAR v = [Crescimento vs ano anterior] VAR m = [Mercado % Var Ano Ant] '
    f'RETURN IF(ISBLANK(v), "{CINZA}", IF(grupo = "Mercado", "{MERCADO_COR}", IF(v >= m, "{VERDE}", "{VERMELHO}")))', "")


# ---- dicas de ferramenta (texto pronto: abreviado em Mi/Bi, com R$ quando o seletor esta em faturamento)
PREFIXO = 'IF(SELECTEDVALUE(Tab_Medidas[Tipo]) = "Unidades", "", "R$ ")'


def abrev(v):
    return (f'IF(ABS({v}) >= 1000000000, FORMAT({v} / 1000000000, "#,0.00") & " Bi", '
            f'IF(ABS({v}) >= 1000000, FORMAT({v} / 1000000, "#,0.00") & " Mi", FORMAT({v}, "#,0")))')


_GRUPO = 'VAR g = SELECTEDVALUE(Tab_Comparativo[Item]) '
add("Dica valor período",
    _GRUPO + 'VAR v = SWITCH(g, "Mercado", [Mercado], "Rede Assifarma", [Rede Assifarma], "Marca Própria", [Marca Própria]) '
    f'RETURN IF(ISBLANK(v), BLANK(), {PREFIXO} & {abrev("v")})', "")
add("Dica valor ano anterior",
    _GRUPO + 'VAR v = SWITCH(g, "Mercado", [Mercado Ano Ant], "Rede Assifarma", [Rede Assifarma Ano Ant], "Marca Própria", [Marca Própria Ano Ant]) '
    f'RETURN IF(ISBLANK(v), BLANK(), {PREFIXO} & {abrev("v")})', "")
