-- =========================================================================
-- 06_carga_gold_periodo_iqvia
-- Objetivo : gravar no container gold as duas tabelas de UM periodo (CETAS):
--            vendas_mensal      : mes x produto x regiao intermediaria x area
--                                 trabalhada x rede x bandeira, com QT_UNIDADE e
--                                 RS_PC. A geografia NAO esta no nivel de brick:
--                                 em ago/2026 isso daria 25 milhoes de linhas por
--                                 mes; por regiao sao 4,5 milhoes. Atende as
--                                 paginas de mercado, share, categorias, produtos
--                                 e fornecedores. O brick (filtro de 2 paginas)
--                                 fica para uma tabela propria, se o formulario
--                                 mostrar que e necessario.
--            vendas_loja_mensal : mes x loja x produto x geografia, so lojas da
--                                 rede (bandeira diferente de "Concorrentes").
--                                 Atende a pagina Lojas e as medidas de contagem
--                                 de lojas, que nao podem ser pre-somadas.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 01 a 05; papel "Storage Blob Data Contributor" na
--            stintercronbi para quem roda.
-- Reexecuta: NAO para o mesmo periodo. O CETAS nao sobrescreve. Para refazer um
--            periodo, apague no portal as pastas
--              gold/vendas_mensal/ID_PERIODO=AAAAMM
--              gold/vendas_loja_mensal/ID_PERIODO=AAAAMM
--            e rode de novo.
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @periodo" (AAAAMM).
-- Fluxo mensal: este e o unico script a rodar quando chega um mes novo,
--            seguido do 08 (conciliacao).
-- Resultado: "Comandos concluidos com exito". Os arquivos Parquet aparecem em
--            gold/vendas_mensal/ID_PERIODO=AAAAMM/ e
--            gold/vendas_loja_mensal/ID_PERIODO=AAAAMM/.
-- Observacao: o DROP no fim de cada tabela externa remove so a definicao; os
--            arquivos ficam no gold.
-- =========================================================================

DECLARE @periodo INT = 202608;   -- <<< unica linha a alterar (AAAAMM)

DECLARE @p VARCHAR(6) = CAST(@periodo AS VARCHAR(6));
DECLARE @sql NVARCHAR(MAX);

SET @sql = N'
CREATE EXTERNAL TABLE gold_vendas_mensal_' + @p + N'
WITH (LOCATION = ''vendas_mensal/ID_PERIODO=' + @p + N'/'', DATA_SOURCE = ds_gold, FILE_FORMAT = ff_parquet)
AS
SELECT f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA,
       SUM(f.QT_UNIDADE) AS QT_UNIDADE, SUM(f.RS_PC) AS RS_PC
FROM vw_fat_demanda f
LEFT JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
LEFT JOIN vw_gold_dim_geografia g ON g.ID_BRICK_RPE = f.ID_GEOGRAFIA_RPE
WHERE f.ID_PERIODO = ' + @p + N'
GROUP BY f.ID_PRODUTO, g.CD_UF, g.DS_REGIAO, g.DS_REGIAO_INTERMEDIARIA, g.FL_AREA_TRABALHADA, d.DS_REDE, d.DS_BANDEIRA';
EXEC (@sql);
EXEC (N'DROP EXTERNAL TABLE gold_vendas_mensal_' + @p);

SET @sql = N'
CREATE EXTERNAL TABLE gold_vendas_loja_mensal_' + @p + N'
WITH (LOCATION = ''vendas_loja_mensal/ID_PERIODO=' + @p + N'/'', DATA_SOURCE = ds_gold, FILE_FORMAT = ff_parquet)
AS
SELECT f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE,
       SUM(f.QT_UNIDADE) AS QT_UNIDADE, SUM(f.RS_PC) AS RS_PC
FROM vw_fat_demanda f
JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
WHERE f.ID_PERIODO = ' + @p + N' AND d.DS_BANDEIRA <> ''Concorrentes''
GROUP BY f.ID_PDV, f.ID_PRODUTO, f.ID_GEOGRAFIA_RPE';
EXEC (@sql);
EXEC (N'DROP EXTERNAL TABLE gold_vendas_loja_mensal_' + @p);
