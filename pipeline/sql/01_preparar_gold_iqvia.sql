-- =========================================================================
-- 01_preparar_gold_iqvia
-- Objetivo : criar o formato de arquivo e a fonte de dados que os CETAS usam
--            para gravar no container gold.
-- Banco    : iqvia (pool Interno). Conferir o dropdown "Usar o banco de dados".
-- Antes    : container "gold" criado na stintercronbi; papel "Storage Blob Data
--            Contributor" para quem for rodar os CETAS (script 06 e 09).
-- Reexecuta: SIM. So cria se ainda nao existir.
-- Rodar    : arquivo inteiro.
-- Resultado: "Comandos concluidos com exito".
-- =========================================================================

IF NOT EXISTS (SELECT 1 FROM sys.external_file_formats WHERE name = 'ff_parquet')
    EXEC('CREATE EXTERNAL FILE FORMAT ff_parquet WITH (FORMAT_TYPE = PARQUET)');
GO

IF NOT EXISTS (SELECT 1 FROM sys.external_data_sources WHERE name = 'ds_gold')
    EXEC('CREATE EXTERNAL DATA SOURCE ds_gold WITH (LOCATION = ''https://stintercronbi.dfs.core.windows.net/gold'')');
GO
