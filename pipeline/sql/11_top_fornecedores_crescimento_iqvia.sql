-- =========================================================================
-- 11_top_fornecedores_crescimento_iqvia
-- Objetivo : listar os 15 fornecedores que mais cresceram no ultimo ano em
--            valor de venda (RS_PC) do mercado geral: ultimos 12 meses contra
--            os 12 meses anteriores. Uma unica leitura da gold.
-- Banco    : iqvia (pool Interno).
-- Antes    : gold completa (scripts 06/09) e views do script 07.
-- Reexecuta: SIM (so le). Nao grava nada.
-- Rodar    : arquivo inteiro. Ajuste so as 3 linhas "AJUSTE" abaixo.
-- Saida    : posicao, fornecedor, rs_ano_anterior, rs_ultimo_ano, cresc_rs,
--            cresc_pct, share do mercado no ultimo ano.
-- Observ.  : "fornecedor" aqui e DS_LABORATORIO (fabricante, ja com a regra
--            ASSIFARMA/CROQUES). Para o fornecedor de marca exclusiva da
--            pagina Fornecedores ME, troque @campo por FORNECEDOR_MARCA_EXCLUSIVA
--            (produtos sem categoria ficam em "SEM CADASTRO").
--            Crescimento em % de base muito pequena distorce: por isso o
--            ranking e por R$ absoluto e @base_minima corta bases irrelevantes.
-- =========================================================================

DECLARE @campo        VARCHAR(60) = 'DS_LABORATORIO';   -- AJUSTE: ou FORNECEDOR_MARCA_EXCLUSIVA
DECLARE @ult_ini      INT = 202509;                     -- AJUSTE: inicio do ultimo ano
DECLARE @ult_fim      INT = 202608;                     -- AJUSTE: fim do ultimo ano
DECLARE @ant_ini      INT = 202409;                     -- inicio do ano anterior
DECLARE @ant_fim      INT = 202508;                     -- fim do ano anterior
DECLARE @base_minima  FLOAT = 0;                        -- AJUSTE: R$ minimo no ano anterior (0 = sem corte)

IF @campo NOT IN ('DS_LABORATORIO', 'FORNECEDOR_MARCA_EXCLUSIVA')
    THROW 50000, 'Campo invalido: use DS_LABORATORIO ou FORNECEDOR_MARCA_EXCLUSIVA.', 1;

DECLARE @sql NVARCHAR(MAX) = N'
WITH f AS (
    SELECT
        COALESCE(d.' + @campo + N', ''SEM CADASTRO'') AS fornecedor,
        SUM(CASE WHEN v.ID_PERIODO BETWEEN @ant_ini AND @ant_fim THEN v.RS_PC ELSE 0 END) AS rs_ano_anterior,
        SUM(CASE WHEN v.ID_PERIODO BETWEEN @ult_ini AND @ult_fim THEN v.RS_PC ELSE 0 END) AS rs_ultimo_ano
    FROM vw_gold_vendas_mensal v
    JOIN vw_gold_dim_produto d ON d.ID_PRODUTO = v.ID_PRODUTO
    WHERE v.ID_PERIODO BETWEEN @ant_ini AND @ult_fim
    GROUP BY COALESCE(d.' + @campo + N', ''SEM CADASTRO'')
),
t AS (SELECT SUM(rs_ultimo_ano) AS total_ultimo_ano FROM f)
SELECT TOP 15
    ROW_NUMBER() OVER (ORDER BY (f.rs_ultimo_ano - f.rs_ano_anterior) DESC) AS posicao,
    f.fornecedor,
    CAST(f.rs_ano_anterior AS DECIMAL(18,2))                       AS rs_ano_anterior,
    CAST(f.rs_ultimo_ano AS DECIMAL(18,2))                         AS rs_ultimo_ano,
    CAST(f.rs_ultimo_ano - f.rs_ano_anterior AS DECIMAL(18,2))     AS cresc_rs,
    CAST(CASE WHEN f.rs_ano_anterior > 0
              THEN (f.rs_ultimo_ano / f.rs_ano_anterior - 1) * 100 END AS DECIMAL(18,1)) AS cresc_pct,
    CAST(f.rs_ultimo_ano / t.total_ultimo_ano * 100 AS DECIMAL(18,2)) AS share_pct
FROM f CROSS JOIN t
WHERE f.rs_ano_anterior >= @base_minima
ORDER BY (f.rs_ultimo_ano - f.rs_ano_anterior) DESC;';

EXEC sp_executesql @sql,
    N'@ant_ini INT, @ant_fim INT, @ult_ini INT, @ult_fim INT, @base_minima FLOAT',
    @ant_ini, @ant_fim, @ult_ini, @ult_fim, @base_minima;
