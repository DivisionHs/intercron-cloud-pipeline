"""Medidas de cor da pagina 3 (Pareto 80/20 e matriz produto x rede). Mesmo formato: (nome, DAX, formato, pasta).
Cores devolvidas como texto hexadecimal; o visual usa a medida como 'valor do campo' (formatacao condicional)."""
from medidas_painel import P

PASTA = "13 Página 3: cores"
ESCURO = "#1F3A5F"   # produto dentro dos 80% do faturamento / rede que vende o produto
CLARO = "#A9B8CF"    # produto fora dos 80%
CELULA_CLARA = "#E3E9F2"  # oportunidade (a rede nao vende o produto)

M3 = []


def add(nome, expr, fmt, pasta=PASTA):
    M3.append((nome, expr, fmt, pasta))


# Produto entra no destaque quando o acumulado ANTES dele ainda nao chegou a 80% (o produto que cruza os 80% tambem fica destacado)
add("Pareto cor MP",
    f"VAR total = CALCULATE([Marca Própria], REMOVEFILTERS({P}[DS_PRODUTO_LONGO])) "
    f"VAR antes = [Pareto % acumulado MP] - DIVIDE([Marca Própria], total) "
    f"RETURN IF(ISBLANK([Pareto % acumulado MP]), BLANK(), IF(antes < 0.8, \"{ESCURO}\", \"{CLARO}\"))",
    "", PASTA)
# Celula da matriz produto x rede: so existe quando produto e rede estao em escopo (os totais ficam em branco, para nao mostrar "1" enganoso)
add("Vende MP na matriz",
    "IF(ISINSCOPE(vw_gold_vendas_mensal[DS_REDE]) && ISINSCOPE(vw_gold_dim_produto[DS_PRODUTO_LONGO]), IF([Marca Própria] > 0, 1, 0))",
    "0", PASTA)
add("Vende cor MP", f"IF(ISBLANK([Vende MP na matriz]), BLANK(), IF([Vende MP na matriz] = 1, \"{ESCURO}\", \"{CELULA_CLARA}\"))", "", PASTA)
add("Vende cor texto MP", "IF(ISBLANK([Vende MP na matriz]), BLANK(), IF([Vende MP na matriz] = 1, \"#FFFFFF\", \"#5B6B82\"))", "", PASTA)

# Resumo do Pareto: quantos produtos da marca propria somam 80% (mesma regra da cor: o produto que cruza os 80% conta)
from medidas_wireframe import TAB_MP
_N80 = (f"VAR t = FILTER({TAB_MP}, [v] > 0) VAR total = SUMX(t, [v]) "
        f"VAR comAcum = ADDCOLUMNS(t, \"@acum\", VAR x = [v] RETURN DIVIDE(SUMX(FILTER(t, [v] >= x), [v]), total), \"@parte\", DIVIDE([v], total)) "
        f"VAR n80 = COUNTROWS(FILTER(comAcum, [@acum] - [@parte] < 0.8)) VAR nTot = COUNTROWS(t) ")
add("Produtos até 80% da MP", _N80 + "RETURN IF(nTot = 0, BLANK(), n80)", "0", PASTA)
add("Pareto resumo MP",
    _N80 + "RETURN IF(nTot = 0, BLANK(), FORMAT(n80, \"#,0\") & \" de \" & FORMAT(nTot, \"#,0\") & \" produtos (\" & FORMAT(DIVIDE(n80, nTot), \"0%\") & \") somam 80% da marca própria\")",
    "", PASTA)

# ---- Pareto por faixas de 5% dos produtos (20 colunas, sem rolagem): produtos da marca propria ordenados do maior para o menor,
# cada faixa mostra quanto pesa no faturamento e o acumulado. A base (TAB_MP) e sempre em R$, entao as medidas sao percentuais.
FAIXAS = [(i, f"{(i - 1) * 5} a {i * 5}%") for i in range(1, 21)]
TAB_FAIXAS = 'DATATABLE("Faixa", INTEGER, "Faixa de produtos", STRING, {' + ", ".join('{%d, "%s"}' % (i, r) for i, r in FAIXAS) + '})'
_FX = (f"VAR faixa = SELECTEDVALUE(Tab_Faixas[Faixa]) VAR t = FILTER({TAB_MP}, [v] > 0) VAR n = COUNTROWS(t) VAR total = SUMX(t, [v]) "
       f"VAR r = ADDCOLUMNS(t, \"@rk\", RANKX(t, [v], , DESC, SKIP)) ")
add("Faixa MP % do total",
    _FX + "RETURN IF(OR(ISBLANK(faixa), n = 0), BLANK(), DIVIDE(SUMX(FILTER(r, [@rk] > (faixa - 1) * n / 20 && [@rk] <= faixa * n / 20), [v]), total))",
    "0.0%", PASTA)
add("Faixa MP % acumulado",
    _FX + "RETURN IF(OR(ISBLANK(faixa), n = 0), BLANK(), DIVIDE(SUMX(FILTER(r, [@rk] <= faixa * n / 20), [v]), total))",
    "0.0%", PASTA)
add("Faixa MP cor",
    _FX + f"VAR antes = DIVIDE(SUMX(FILTER(r, [@rk] <= (faixa - 1) * n / 20), [v]), total) "
    f"RETURN IF(OR(ISBLANK(faixa), n = 0), BLANK(), IF(antes < 0.8, \"{ESCURO}\", \"{CLARO}\"))",
    "", PASTA)


# ---- dicas de ferramenta da pagina 3 (texto pronto)
from medidas_crescimento import PREFIXO, abrev
_BANDA = "FILTER(r, [@rk] > (faixa - 1) * n / 20 && [@rk] <= faixa * n / 20)"
add("Dica faixa produtos",
    _FX + f"RETURN IF(OR(ISBLANK(faixa), n = 0), BLANK(), FORMAT(COUNTROWS({_BANDA}), \"#,0\") & \" produtos nesta faixa\")", "", PASTA)
add("Dica faixa faturamento",
    _FX + f"VAR rs = SUMX({_BANDA}, [v]) RETURN IF(OR(ISBLANK(faixa), n = 0), BLANK(), \"R$ \" & {abrev('rs')})", "", PASTA)
add("Dica célula matriz",
    "IF(ISINSCOPE(vw_gold_vendas_mensal[DS_REDE]) && ISINSCOPE(vw_gold_dim_produto[DS_PRODUTO_LONGO]), "
    f"IF([Marca Própria] > 0, {PREFIXO} & {abrev('[Marca Própria]')}, \"Oportunidade: a rede ainda não vende\"))", "", PASTA)
