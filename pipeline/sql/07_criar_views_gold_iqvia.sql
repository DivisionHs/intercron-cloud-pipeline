-- =========================================================================
-- 07_criar_views_gold_iqvia
-- Objetivo : criar as duas views que leem as pastas Parquet do gold. O Power BI
--            le estas views, nao os arquivos. O ID_PERIODO vive no nome da pasta
--            (ID_PERIODO=AAAAMM) e e reconstituido por filepath(1), igual ao
--            bronze (ver script 00).
-- Banco    : iqvia (pool Interno).
-- Antes    : pelo menos UM periodo gravado com o script 06.
-- Reexecuta: SIM (CREATE OR ALTER). Basta rodar uma vez; periodos novos entram
--            sozinhos, pelo caractere curinga no caminho.
-- Rodar    : arquivo inteiro.
-- Depois   : script 08 (conciliacao).
-- =========================================================================

CREATE OR ALTER VIEW vw_gold_vendas_mensal AS
SELECT
    CAST(linhas.filepath(1) AS BIGINT) AS ID_PERIODO,
    linhas.*
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/gold/vendas_mensal/ID_PERIODO=*/*.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PRODUTO                BIGINT,
    CD_UF                     VARCHAR(20)  COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    DS_REGIAO                 VARCHAR(100) COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    DS_REGIAO_INTERMEDIARIA   VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    FL_AREA_TRABALHADA        VARCHAR(20)  COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    DS_REDE                   VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    DS_BANDEIRA               VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8,
    QT_UNIDADE                BIGINT,
    RS_PC                     FLOAT
) AS linhas;
GO

CREATE OR ALTER VIEW vw_gold_vendas_loja_mensal AS
SELECT
    CAST(linhas.filepath(1) AS BIGINT) AS ID_PERIODO,
    linhas.*
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/gold/vendas_loja_mensal/ID_PERIODO=*/*.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PDV             BIGINT,
    ID_PRODUTO         BIGINT,
    ID_GEOGRAFIA_RPE   BIGINT,
    QT_UNIDADE         BIGINT,
    RS_PC              FLOAT
) AS linhas;
GO
