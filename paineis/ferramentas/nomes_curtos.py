"""Regra do 'Produto curto' (coluna calculada em vw_gold_dim_produto): tira o '.0' dos numeros e abrevia palavras repetidas dos nomes
do IQVIA, para caber em uma linha da matriz. O nome completo continua no modelo e nas dicas de ferramenta."""
ABREV = [("ROUPA INTIMA", "ROUPA INT."), ("PAPEL HIGIENICO", "PAPEL HIG."), ("SORO FISIOLOGICO", "SORO FISIOL."),
         ("PACOTE ECONOMICO", "PAC. ECON."), ("PACOTAO", "PAC."), ("CAPSULAS", "CAPS"), ("COMPRIMIDO", "CPR"),
         ("EFERVESCENTE", "EFERV."), ("LIQUIDO", "LIQ."), ("TOPICO", "TOP."), ("FRALDA", "FR."), ("GERIATRICA", "GERIAT."),
         ("CONFORT", "CONF."), ("TAMANHO", "TAM."), ("ADULTO", "AD."), ("UNISSEX", "UNISS."), ("DESCARTAVEL", "DESC."),
         ("VITAMINA", "VIT."), ("LARANJA", "LAR."), ("COLAGENO", "COLAG."), ("HIALURONICO", "HIALUR."), ("MAGNESIO", "MAG."),
         ("SOFTGEL", "SOFTG."), ("EXTRA GRANDE", "EXTRA G"), ("GRANDE", "G")]


def expr_curto(col="vw_gold_dim_produto[DS_PRODUTO_LONGO]"):
    e = f'" " & {col} & " "'
    e = f'SUBSTITUTE({e}, ".0 ", " ")'          # 60.0 -> 60 (so quando o ".0" fecha o numero)
    for a, b in ABREV:
        e = f'SUBSTITUTE({e}, " {a} ", " {b} ")'
    return f"TRIM({e})"
