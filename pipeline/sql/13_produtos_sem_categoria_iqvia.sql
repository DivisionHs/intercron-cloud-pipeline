-- =========================================================================
-- 13_produtos_sem_categoria_iqvia
-- Objetivo : listar os produtos que vendem e nao tem categoria na planilha
--            bd_CATEGORIAS (chave CD_FCC), dos que mais vendem para os que menos
--            vendem, para a Intercron classificar primeiro os que mais pesam.
--            Traz, como pista para quem vai classificar, laboratorio, marca e o
--            primeiro nivel de classificacao da propria IQVIA (DS_NEC_1).
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 02, 03 e 07 (views vw_gold_dim_produto e vw_gold_vendas_mensal).
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar so as linhas "DECLARE @de / @ate / @n".
--            @ate e o mes da coluna venda_ultimo_mes; @de e @ate definem o periodo
--            da coluna venda_periodo (padrao: ultimos 12 meses); @n e quantos
--            produtos listar.
-- Resultado: ate @n linhas, da maior para a menor venda no periodo, com a coluna
--            CATEGORIA (preencher) em branco para a Intercron preencher.
--            Salvar em Excel (CD_FCC e CD_EAN como texto, para nao virar notacao
--            cientifica) e mandar so se a Intercron pedir a lista.
-- Observacao: os totais de 12.846 produtos e 5.549 com venda em ago/2026 sairam da
--            comparacao entre a dimensao de produto e a planilha bd_CATEGORIAS.
-- =========================================================================

DECLARE @de  INT = 202509;   -- <<< primeiro periodo (AAAAMM)
DECLARE @ate INT = 202608;   -- <<< ultimo periodo (AAAAMM)
DECLARE @n   INT = 100;      -- <<< quantos produtos listar

WITH v AS (
    SELECT
        ID_PRODUTO,
        SUM(RS_PC)                                      AS venda_periodo,
        SUM(CASE WHEN ID_PERIODO = @ate THEN RS_PC END) AS venda_ultimo_mes
    FROM vw_gold_vendas_mensal
    WHERE ID_PERIODO BETWEEN @de AND @ate
    GROUP BY ID_PRODUTO
)
SELECT TOP (@n)
    p.CD_FCC,
    p.CD_EAN,
    p.DS_PRODUTO_LONGO,
    p.DS_MARCA,
    p.DS_LABORATORIO,
    p.DS_NEC_1,
    v.venda_ultimo_mes,
    v.venda_periodo,
    CAST(100.0 * v.venda_periodo / NULLIF(SUM(v.venda_periodo) OVER (), 0) AS DECIMAL(9, 4)) AS pct_dos_sem_categoria,
    CAST(NULL AS VARCHAR(200)) AS CATEGORIA_preencher
FROM vw_gold_dim_produto p
JOIN v ON v.ID_PRODUTO = p.ID_PRODUTO
WHERE p.CATEGORIA IS NULL
ORDER BY v.venda_periodo DESC;
