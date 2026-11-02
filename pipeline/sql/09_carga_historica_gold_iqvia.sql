-- =========================================================================
-- 09_carga_historica_gold_iqvia
-- Objetivo : gravar no gold os periodos anteriores, um a um, repetindo o que o
--            script 06 faz para um periodo. Uso: carregar o historico em lotes.
-- Banco    : iqvia (pool Interno).
-- Antes    : script 08 fechando (bronze = gold) para o primeiro periodo.
-- Reexecuta: NAO para periodos ja gravados (o CETAS nao sobrescreve). Para
--            refazer um periodo, apague no portal as pastas
--              gold/vendas_mensal/ID_PERIODO=AAAAMM
--              gold/vendas_loja_mensal/ID_PERIODO=AAAAMM
-- Rodar    : arquivo inteiro. Trocar so as duas linhas "DECLARE @de / @ate"
--            (AAAAMM). Faca lotes de 3 a 5 periodos e observe o tempo do primeiro.
-- Periodos : conferir antes quais existem no bronze, com
--              SELECT DISTINCT ID_PERIODO FROM vw_fat_demanda ORDER BY ID_PERIODO;
--            O historico vai de 202409 a 202607, 23 periodos (o 202608 e feito pelo
--            script 06).
-- Se falhar: o laco para no primeiro erro (TRY/CATCH com THROW) e imprime o periodo. O periodo que estava rodando pode ter
--            deixado pasta pela metade; apague-a e rode de novo a partir dele.
-- Resultado: uma linha por periodo concluido (aba Mensagens) e as pastas no gold.
-- =========================================================================

DECLARE @de  INT = 202409;   -- <<< primeiro periodo do lote (AAAAMM)
DECLARE @ate INT = 202412;   -- <<< ultimo periodo do lote (AAAAMM)

DECLARE @periodo INT = @de;
DECLARE @p VARCHAR(6);
DECLARE @sql NVARCHAR(MAX);

WHILE @periodo <= @ate
BEGIN
    SET @p = CAST(@periodo AS VARCHAR(6));
    PRINT 'Iniciando periodo ' + @p;

    BEGIN TRY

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

    PRINT 'Periodo ' + @p + ' concluido';

    END TRY
    BEGIN CATCH
        PRINT 'FALHOU no periodo ' + @p + ': ' + ERROR_MESSAGE();
        THROW;
    END CATCH

    -- proximo mes (dezembro vira janeiro do ano seguinte)
    SET @periodo = CASE WHEN @periodo % 100 = 12 THEN (@periodo / 100 + 1) * 100 + 1 ELSE @periodo + 1 END;
END
