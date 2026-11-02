-- =========================================================================
-- 05_dimensionar_periodo_gold_iqvia
-- Objetivo : medir, para UM periodo, quantas linhas o bronze tem e quantas a
--            gold vai ter, antes de gravar. So leitura, nao grava nada.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 02 e 03.
-- Reexecuta: SIM.
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @periodo" (AAAAMM).
-- Resultado: UM resultado com tres linhas. A gold deve ter MUITO menos linhas
--            que o bronze. Veja na aba Mensagens o "total de dados processados":
--            serve de referencia de custo para os CETAS do script 06.
-- Observacao: este script le o bronze de um mes inteiro e pode levar alguns
--            minutos.
-- =========================================================================

DECLARE @periodo INT = 202608;   -- <<< unica linha a alterar (AAAAMM)

DECLARE @p VARCHAR(6) = CAST(@periodo AS VARCHAR(6));
DECLARE @sql NVARCHAR(MAX) = N'
SELECT ''bronze: linhas do periodo'' AS medida, COUNT_BIG(*) AS valor
FROM vw_fat_demanda WHERE ID_PERIODO = ' + @p + N'
UNION ALL
SELECT ''gold vendas_mensal: linhas previstas'', COUNT_BIG(*) FROM (
    SELECT f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA
    FROM vw_fat_demanda f
    LEFT JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
    LEFT JOIN vw_gold_dim_geografia g ON g.ID_BRICK_RPE = f.ID_GEOGRAFIA_RPE
    WHERE f.ID_PERIODO = ' + @p + N'
    GROUP BY f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA
) x
UNION ALL
SELECT ''gold vendas_loja_mensal: linhas previstas'', COUNT_BIG(*) FROM (
    SELECT f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE
    FROM vw_fat_demanda f
    JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
    WHERE f.ID_PERIODO = ' + @p + N' AND d.DS_BANDEIRA <> ''Concorrentes''
    GROUP BY f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE
) y';
EXEC (@sql);
