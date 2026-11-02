-- =========================================================================
-- 09a_testar_laco_periodos_iqvia
-- Objetivo : testar, SEM tocar em nenhum dado, o laco do script 09: WHILE,
--            PRINT, TRY/CATCH com THROW, EXEC de texto montado e a virada de
--            dezembro para janeiro. Nao le o bronze nem grava no gold.
-- Banco    : iqvia (pool Interno).
-- Reexecuta: SIM.
-- Rodar    : arquivo inteiro, antes do primeiro lote do 09 (ou quando mudar a
--            logica do laco).
-- Resultado: aba Mensagens com quatro periodos, em ordem:
--              Periodo 202411, 202412, 202501, 202502 (cada um com "ok").
--            A virada 202412 -> 202501 prova que o incremento de mes esta certo.
-- =========================================================================

DECLARE @de  INT = 202411;
DECLARE @ate INT = 202502;
DECLARE @periodo INT = @de;
DECLARE @p VARCHAR(6);

WHILE @periodo <= @ate
BEGIN
    SET @p = CAST(@periodo AS VARCHAR(6));
    BEGIN TRY
        EXEC (N'DECLARE @teste INT = ' + @p);
        PRINT 'Periodo ' + @p + ' ok';
    END TRY
    BEGIN CATCH
        PRINT 'FALHOU no periodo ' + @p + ': ' + ERROR_MESSAGE();
        THROW;
    END CATCH

    SET @periodo = CASE WHEN @periodo % 100 = 12 THEN (@periodo / 100 + 1) * 100 + 1 ELSE @periodo + 1 END;
END
