"""
Definicao unica das medidas do painel IQVIA novo (replica as regras do DESEMPENHO IQVIA, adaptadas ao modelo novo).
Usada para (1) testar por DAX no modelo publicado e (2) gerar o TMDL do PBIP.
"""
F = "vw_gold_vendas_mensal"
P = "vw_gold_dim_produto"
D = "vw_gold_dim_periodo"
PCT = "0.00%;-0.00%;0.00%"
VAL = "#,0.00"
PP = "#,0.00"
UN = "#,0"

def deslocar(expr, meses):
    """Mesma medida no periodo deslocado (-12 = ano anterior, -1 = mes anterior). Vale para um ou varios meses
    selecionados. Nao usa funcoes de inteligencia de tempo: DT_PERIODO e mensal e o modelo nao tem tabela de datas continua."""
    return (f"VAR datas = SELECTCOLUMNS(VALUES({D}[DT_PERIODO]), \"DT_PERIODO\", EDATE({D}[DT_PERIODO], {meses})) "
            f"RETURN CALCULATE({expr}, REMOVEFILTERS({D}), TREATAS(datas, {D}[DT_PERIODO]))")


SRX = (f"{P}[DS_SETOR_NEC_ABERTO] <> \"RX_PROMOVIDO\", {P}[DS_SETOR_NEC_ABERTO] <> \"RX_TRADE\", "
       f"{P}[DS_SETOR_NEC_ABERTO] <> \"RX_GENERICO\"")

M = []  # (nome, expressao, formato, pasta)


def add(nome, expr, fmt, pasta):
    M.append((nome, expr, fmt, pasta))


# 1 Base: R$ e unidades
for col, pre, fmt in (("RS_PC", "R$", VAL), ("QT_UNIDADE", "Un", UN)):
    add(f"{pre} Mercado", f"CALCULATE(SUM({F}[{col}]), ALL({F}[DS_REDE]), ALL({F}[DS_BANDEIRA]))", fmt, "1 Base")
    add(f"{pre} Rede Assifarma", f"CALCULATE(SUM({F}[{col}]), {F}[DS_BANDEIRA] <> \"Concorrentes\")", fmt, "1 Base")
    add(f"{pre} Marca Própria",
        f"CALCULATE(SUM({F}[{col}]), {F}[DS_BANDEIRA] <> \"Concorrentes\", {P}[DS_LABORATORIO] = \"ASSIFARMA\")", fmt, "1 Base")

# 2 Valor selecionado (R$ ou unidades, pelo seletor)
for n in ("Mercado", "Rede Assifarma", "Marca Própria"):
    add(n, f"SWITCH(SELECTEDVALUE(Tab_Medidas[ID], 1), 1, [R$ {n}], 2, [Un {n}])", VAL, "2 Valor selecionado")

# 3 Comparativos
for n in ("Mercado", "Rede Assifarma", "Marca Própria"):
    add(f"{n} Ano Ant", deslocar(f"[{n}]", -12), VAL, "3 Comparativos")
    add(f"{n} Mês Ant", deslocar(f"[{n}]", -1), VAL, "3 Comparativos")
    add(f"{n} % Var Ano Ant",
        f"VAR ant = [{n} Ano Ant] RETURN IF(ISBLANK(ant) || ant = 0, BLANK(), DIVIDE([{n}], ant) - 1)", PCT, "3 Comparativos")
    add(f"{n} % Var Mês Ant",
        f"VAR ant = [{n} Mês Ant] RETURN IF(ISBLANK(ant) || ant = 0, BLANK(), DIVIDE([{n}], ant) - 1)", PCT, "3 Comparativos")
    add(f"{n} Dif Ano Ant", f"[{n}] - [{n} Ano Ant]", VAL, "3 Comparativos")
    add(f"{n} Dif Mês Ant", f"[{n}] - [{n} Mês Ant]", VAL, "3 Comparativos")

# 4 Participação (share)
for n, expr in (("% Share Assifarma", "DIVIDE([Rede Assifarma], [Mercado])"),
                ("% Share MP", "DIVIDE([Marca Própria], [Rede Assifarma])")):
    add(n, expr, PCT, "4 Participação")
    add(f"{n} Ano Ant", deslocar(f"[{n}]", -12), PCT, "4 Participação")
    add(f"{n} Mês Ant", deslocar(f"[{n}]", -1), PCT, "4 Participação")
    add(f"{n} Dif p.p. Ano Ant", f"([{n}] - [{n} Ano Ant]) * 100", PP, "4 Participação")
    add(f"{n} Dif p.p. Mês Ant", f"([{n}] - [{n} Mês Ant]) * 100", PP, "4 Participação")

# 5 Sem receita (S/RX): corte so no denominador, como no painel antigo
add("Rede Assifarma S/RX", f"CALCULATE([Rede Assifarma], {SRX})", VAL, "5 Sem receita")
n = "% Share MP S/RX"
add(n, "DIVIDE([Marca Própria], [Rede Assifarma S/RX])", PCT, "5 Sem receita")
add(f"{n} Ano Ant", deslocar(f"[{n}]", -12), PCT, "5 Sem receita")
add(f"{n} Mês Ant", deslocar(f"[{n}]", -1), PCT, "5 Sem receita")
add(f"{n} Dif p.p. Ano Ant", f"([{n}] - [{n} Ano Ant]) * 100", PP, "5 Sem receita")
add(f"{n} Dif p.p. Mês Ant", f"([{n}] - [{n} Mês Ant]) * 100", PP, "5 Sem receita")

# 6 Lojas
add("Lojas", "DISTINCTCOUNT(vw_gold_vendas_loja_mensal[ID_PDV])", "0", "6 Lojas")

TAB_MEDIDAS = 'DATATABLE("ID", INTEGER, "Tipo", STRING, {{1, "R$ Faturamento"}, {2, "Unidades"}})'
