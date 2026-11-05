"""Medidas das paginas do wireframe v0 (alem das de medidas_painel.py). Mesmo formato: (nome, DAX, formato, pasta)."""
from medidas_painel import F, P, D, PCT, VAL, UN, deslocar

L = "vw_gold_vendas_loja_mensal"
W = []


def add(nome, expr, fmt, pasta):
    W.append((nome, expr, fmt, pasta))


# 7 Pagina 1 (wireframe)
add("Participação por rede",
    f"DIVIDE([Rede Assifarma], CALCULATE([Rede Assifarma], REMOVEFILTERS({F}[DS_REDE])))", PCT, "7 Wireframe: visão geral")
add("Base 100", "100", "0", "7 Wireframe: visão geral")
add("Índice atual (ano anterior = 100)",
    'SWITCH(SELECTEDVALUE(Tab_Comparativo[Item]), "Mercado", DIVIDE([Mercado], [Mercado Ano Ant]) * 100, '
    '"Rede Assifarma", DIVIDE([Rede Assifarma], [Rede Assifarma Ano Ant]) * 100, '
    '"Marca Própria", DIVIDE([Marca Própria], [Marca Própria Ano Ant]) * 100)', "#,0.0", "7 Wireframe: visão geral")
add("Produtos MP com venda", f"COUNTROWS(FILTER(VALUES({P}[ID_PRODUTO]), [Marca Própria] > 0))", UN, "7 Wireframe: visão geral")
MP_FILTROS = f"{F}[DS_BANDEIRA] <> \"Concorrentes\", {P}[DS_LABORATORIO] = \"ASSIFARMA\""
add("Oportunidades abertas",
    f"VAR pares = COUNTROWS(FILTER(SUMMARIZE(CALCULATETABLE({F}, {MP_FILTROS}), {F}[DS_REDE], {F}[ID_PRODUTO], \"v\", SUM({F}[RS_PC])), [v] > 0 && NOT ISBLANK({F}[DS_REDE]))) "
    f"VAR nRedes = COUNTROWS(FILTER(CALCULATETABLE(VALUES({F}[DS_REDE]), {F}[DS_BANDEIRA] <> \"Concorrentes\"), NOT ISBLANK({F}[DS_REDE]))) "
    f"VAR nProd = COUNTROWS(FILTER(SUMMARIZE(CALCULATETABLE({F}, {MP_FILTROS}, REMOVEFILTERS({F}[DS_REDE])), {F}[ID_PRODUTO], \"v\", SUM({F}[RS_PC])), [v] > 0)) "
    f"RETURN nRedes * nProd - pares",
    UN, "7 Wireframe: visão geral")
add("Vende o produto MP (1 = sim)", "IF([Marca Própria] > 0, 1, 0)", "0", "7 Wireframe: visão geral")

# 8 Mercado
add("Ranking Laboratório", f"RANKX(ALLSELECTED({P}[DS_LABORATORIO]), [Mercado], , DESC, DENSE)", "0", "8 Wireframe: mercado")

add("Ranking Categoria", f"RANKX(ALLSELECTED({P}[CATEGORIA]), [Mercado], , DESC, DENSE)", "0", "8 Wireframe: mercado")

# 9 Redes e marca exclusiva
add("Mercado ME", f"CALCULATE([Mercado], {P}[FL_MARCA_EXCLUSIVA] = \"SIM\")", VAL, "9 Wireframe: marca exclusiva")
add("Mercado ME % Var Ano Ant",
    "VAR ant = " + deslocar("[Mercado ME]", -12) + " RETURN IF(ISBLANK(ant) || ant = 0, BLANK(), DIVIDE([Mercado ME], ant) - 1)",
    PCT, "9 Wireframe: marca exclusiva")
add("Ranking ME", f"RANKX(ALLSELECTED({P}[DS_LABORATORIO]), [Mercado ME], , DESC, DENSE)", "0", "9 Wireframe: marca exclusiva")

# 10 Produtos (pareto)
TAB_MP = (f"CALCULATETABLE(SUMMARIZE({F}, {F}[ID_PRODUTO], \"v\", SUM({F}[RS_PC])), {F}[DS_BANDEIRA] <> \"Concorrentes\", "
          f"{P}[DS_LABORATORIO] = \"ASSIFARMA\", REMOVEFILTERS({P}[DS_PRODUTO_LONGO]))")
add("Ranking Produto MP",
    f"VAR atual = [Marca Própria] VAR tab = {TAB_MP} RETURN IF(ISBLANK(atual), BLANK(), RANKX(tab, [v], atual, DESC, DENSE))",
    "0", "10 Wireframe: produtos")
add("Pareto % acumulado MP",
    f"VAR atual = [Marca Própria] VAR tab = {TAB_MP} "
    f"RETURN IF(ISBLANK(atual), BLANK(), DIVIDE(SUMX(FILTER(tab, [v] >= atual), [v]), SUMX(tab, [v])))",
    PCT, "10 Wireframe: produtos")

# 11 Lojas
add("Venda Lojas (R$)", f"SUM({L}[RS_PC])", VAL, "11 Wireframe: lojas")
add("Venda por Loja (R$)", "DIVIDE([Venda Lojas (R$)], [Lojas])", VAL, "11 Wireframe: lojas")

TAB_COMPARATIVO = 'DATATABLE("Item", STRING, "Ordem", INTEGER, {{"Mercado", 1}, {"Rede Assifarma", 2}, {"Marca Própria", 3}})'
