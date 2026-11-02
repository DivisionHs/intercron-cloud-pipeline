-- =========================================================================
-- Medir quantos MB o Synapse serverless processa numa consulta igual a de
-- um cartao do Power BI em DirectQuery (custo = dado processado, por TB).
--
-- Banco     : iqvia (serverless)
-- Rodar     : UM BLOCO POR VEZ, na ordem 1, 2, 3, 4, esperando alguns minutos
--             entre o bloco 2 e o 3 (a DMV pode demorar a refletir).
--             Nao rodar o arquivo inteiro de uma vez.
-- Resultado : diferenca do "daily" entre os blocos = MB processados pela
--             consulta. Comparar o bloco 2 (filtro por juncao com a dimensao,
--             como o Power BI faz) com o bloco 4 (filtro direto em
--             ID_PERIODO, que permite ler so a particao do mes).
-- Atencao   : a DMV conta tudo que rodou no dia; nao rodar outras consultas
--             no meio. Confirmar que ID_PERIODO tem o formato AAAAMM (202601).
-- Depois    : anotar os 3 numeros no diario do Intercron.
-- =========================================================================


-- BLOCO 1: valor de referencia antes (anotar o "daily").
SELECT * FROM sys.dm_external_data_processed;
GO


-- BLOCO 2: igual ao cartao Mercado em jan/26 com regiao, filtro pela dimensao.
SELECT SUM(v.RS_PC) AS Mercado
FROM vw_gold_vendas_mensal v
JOIN vw_gold_dim_periodo p ON p.ID_PERIODO = v.ID_PERIODO
WHERE CAST(p.DT_PERIODO AS DATE) = '2026-01-01'
  AND v.DS_REGIAO = 'SUDESTE';
GO


-- BLOCO 3: esperar alguns minutos e ler a DMV de novo (anotar o "daily").
-- A diferenca para o bloco 1 e o custo da consulta do bloco 2.
SELECT * FROM sys.dm_external_data_processed;
GO


-- BLOCO 4: mesma conta com o filtro direto na particao (so o mes lido).
-- Rodar, esperar alguns minutos, e rodar o bloco 1 de novo (anotar o "daily").
SELECT SUM(v.RS_PC) AS Mercado
FROM vw_gold_vendas_mensal v
WHERE v.ID_PERIODO = 202601
  AND v.DS_REGIAO = 'SUDESTE';
GO
