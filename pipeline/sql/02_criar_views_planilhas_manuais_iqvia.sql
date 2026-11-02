-- =========================================================================
-- 02_criar_views_planilhas_manuais_iqvia
-- Objetivo : ler as duas planilhas de apoio da Intercron (convertidas em CSV)
--            como views. O painel antigo resolvia com LOOKUPVALUE:
--              DS_REDE   = bd_LOJAS[BANDEIRA] pelo CNPJ da loja
--              CATEGORIA, FORNECEDOR MARCA EXCLUSIVA, TIPO FRALDA = bd_CATEGORIAS
--              pelo CD_FCC do produto
-- Banco    : iqvia (pool Interno).
-- Antes    : CSV em bronze/iqvia/manuais/ (bd_lojas.csv e bd_categorias.csv),
--            gerados de bd_LOJAS.xlsx (aba bd_LOJAS) e bd_CATEGORIAS.xlsb (aba
--            Planilha1) e salvos em Bases Compartilhadas\para_data_lake\.
-- Reexecuta: SIM (CREATE OR ALTER). O editor sublinha "OR ALTER VIEW" em
--            vermelho; e so o verificador de sintaxe do Studio, o motor aceita.
-- Rodar    : arquivo inteiro.
-- Observacao: as colunas de texto declaram COLLATE UTF8 porque o banco iqvia nao
--            tem collation UTF8. Sem isso o Synapse avisa de erro de conversao.
-- Teste    : SELECT COUNT(*) FROM vw_man_lojas;       -- 1422
--            SELECT COUNT(*) FROM vw_man_categorias;  -- 255817
-- =========================================================================

CREATE OR ALTER VIEW vw_man_lojas AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/manuais/bd_lojas.csv',
    FORMAT = 'CSV', PARSER_VERSION = '2.0', HEADER_ROW = TRUE, FIELDTERMINATOR = ';'
)
WITH (
    CNPJ      BIGINT        1,
    BANDEIRA  VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8  2
) AS linhas;
GO

CREATE OR ALTER VIEW vw_man_categorias AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/manuais/bd_categorias.csv',
    FORMAT = 'CSV', PARSER_VERSION = '2.0', HEADER_ROW = TRUE, FIELDTERMINATOR = ';'
)
WITH (
    CD_FCC                      BIGINT        1,
    CATEGORIA                   VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8  2,
    FORNECEDOR_MARCA_EXCLUSIVA  VARCHAR(200) COLLATE Latin1_General_100_CI_AS_SC_UTF8  3,
    TIPO_FRALDA                 VARCHAR(100) COLLATE Latin1_General_100_CI_AS_SC_UTF8  4
) AS linhas;
GO
