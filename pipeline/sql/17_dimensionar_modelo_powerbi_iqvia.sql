-- =========================================================================
-- 17_dimensionar_modelo_powerbi_iqvia
-- Objetivo : medir o tamanho que o modelo do Power BI teria ao importar a
--            gold, para escolher o grao da tabela de fatos ANTES de construir:
--            (1) linhas da gold por periodo (os 24 meses) e
--            (2) para UM periodo, quantas linhas teria a tabela se o grao
--            fosse menos detalhado. So leitura, nao grava nada.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 06/09 (periodos gravados) e 07 (views da gold) e 03
--            (dimensao de produto).
-- Reexecuta: SIM.
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @periodo" (AAAAMM).
-- Resultado: DOIS resultados.
--            1) uma linha por periodo com as linhas da gold (e o total);
--            2) as linhas de cada grao candidato, para o periodo escolhido.
--            Referencia: 24 periodos x linhas do periodo = linhas do modelo.
-- Observacao: o resultado 2 le um mes da gold e junta com a dimensao de
--            produto; veja na aba Mensagens o "total de dados processados".
-- =========================================================================

DECLARE @periodo INT = 202608;   -- <<< unica linha a alterar (AAAAMM)

-- Resultado 1: linhas da gold por periodo
SELECT ID_PERIODO, COUNT_BIG(*) AS linhas_gold
FROM vw_gold_vendas_mensal
GROUP BY ID_PERIODO
ORDER BY ID_PERIODO;

-- Resultado 2: graos candidatos para o periodo escolhido
DECLARE @p VARCHAR(6) = CAST(@periodo AS VARCHAR(6));
DECLARE @sql NVARCHAR(MAX) = N'
SELECT ''A. grao atual: produto x UF x regiao x regiao intermediaria x area x rede x bandeira'' AS grao, COUNT_BIG(*) AS linhas
FROM vw_gold_vendas_mensal WHERE ID_PERIODO = ' + @p + N'
UNION ALL
SELECT ''B. produto x regiao intermediaria x rede x bandeira'', COUNT_BIG(*) FROM (
    SELECT ID_PRODUTO, DS_REGIAO_INTERMEDIARIA, DS_REDE, DS_BANDEIRA
    FROM vw_gold_vendas_mensal WHERE ID_PERIODO = ' + @p + N'
    GROUP BY ID_PRODUTO, DS_REGIAO_INTERMEDIARIA, DS_REDE, DS_BANDEIRA
) b
UNION ALL
SELECT ''C. produto x rede x bandeira (sem geografia)'', COUNT_BIG(*) FROM (
    SELECT ID_PRODUTO, DS_REDE, DS_BANDEIRA
    FROM vw_gold_vendas_mensal WHERE ID_PERIODO = ' + @p + N'
    GROUP BY ID_PRODUTO, DS_REDE, DS_BANDEIRA
) c
UNION ALL
SELECT ''D. marca x laboratorio x categoria x regiao intermediaria x rede x bandeira (sem produto)'', COUNT_BIG(*) FROM (
    SELECT p.DS_MARCA, p.DS_LABORATORIO, p.CATEGORIA, f.DS_REGIAO_INTERMEDIARIA, f.DS_REDE, f.DS_BANDEIRA
    FROM vw_gold_vendas_mensal f
    JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
    WHERE f.ID_PERIODO = ' + @p + N'
    GROUP BY p.DS_MARCA, p.DS_LABORATORIO, p.CATEGORIA, f.DS_REGIAO_INTERMEDIARIA, f.DS_REDE, f.DS_BANDEIRA
) d
UNION ALL
SELECT ''E. marca x laboratorio x categoria x regiao (macro) x rede x bandeira (sem produto)'', COUNT_BIG(*) FROM (
    SELECT p.DS_MARCA, p.DS_LABORATORIO, p.CATEGORIA, f.DS_REGIAO, f.DS_REDE, f.DS_BANDEIRA
    FROM vw_gold_vendas_mensal f
    JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
    WHERE f.ID_PERIODO = ' + @p + N'
    GROUP BY p.DS_MARCA, p.DS_LABORATORIO, p.CATEGORIA, f.DS_REGIAO, f.DS_REDE, f.DS_BANDEIRA
) e
UNION ALL
SELECT ''F. produtos distintos com venda no periodo'', COUNT_BIG(DISTINCT ID_PRODUTO)
FROM vw_gold_vendas_mensal WHERE ID_PERIODO = ' + @p + N'
UNION ALL
SELECT ''G. regioes intermediarias distintas'', COUNT_BIG(DISTINCT DS_REGIAO_INTERMEDIARIA)
FROM vw_gold_vendas_mensal WHERE ID_PERIODO = ' + @p;
EXEC (@sql);
