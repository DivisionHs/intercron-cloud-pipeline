-- =========================================================================
-- 19_mercado_mat_por_produto_bandeira_iqvia
-- Objetivo : extrair o MAT (12 meses moveis) de valor e volume por bandeira e produto,
--            comparando o MAT do mes de referencia com o MAT de um ano antes. Reproduz a
--            aba QUERY da planilha "Mercado_MAT" que a Intercron monta todo mes.
--            Exemplo: mes final 202609 = MAT 09/26 (202510 a 202609) contra MAT 09/25
--            (202410 a 202509).
-- Colunas  : Bandeira, Ean, Laboratorio, Marca, Nec 3, Produto Desc Longa, Setor nec Aberto,
--            MAT mm/aa VALOR (atual e anterior), MAT mm/aa VOL (atual e anterior).
--            Os nomes das colunas de MAT mudam sozinhos conforme o mes final.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 03 (vw_gold_dim_produto) e 07 (vw_gold_vendas_mensal), com a gold dos
--            24 meses da janela publicada.
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @fim" (AAAAMM do ultimo mes
--            fechado do pacote). Os 24 meses precisam existir na gold.
-- Valor    : RS_PC (preco ao consumidor). Volume: QT_UNIDADE.
-- Resultado: uma linha por bandeira e produto (cerca de 465 mil linhas em set/2026).
--            Fornecedor e grupo nao fazem parte da extracao: sao colunas que a Intercron
--            acrescenta a mao. DS_LABORATORIO ja traz o ajuste das marcas CROQUES (script 03).
--            CD_EAN e texto: ao salvar em Excel, formatar a coluna como texto, senao vira
--            notacao cientifica. Para tantas linhas, exportar pelo script Python ou salvar
--            como CSV no Studio.
-- Conferido: em 03/11/2026, com @fim = 202609, a soma da extracao bateu com a soma direta
--            da vw_gold_vendas_mensal (valor e volume dos dois MATs).
-- =========================================================================

DECLARE @fim INT = 202609;   -- <<< unica linha a alterar (AAAAMM do MAT atual)

DECLARE @d DATE = DATEFROMPARTS(@fim / 100, @fim % 100, 1);
DECLARE @atual_ini INT = YEAR(DATEADD(MONTH, -11, @d)) * 100 + MONTH(DATEADD(MONTH, -11, @d));
DECLARE @ant_ini   INT = YEAR(DATEADD(MONTH, -23, @d)) * 100 + MONTH(DATEADD(MONTH, -23, @d));
DECLARE @ant_fim   INT = YEAR(DATEADD(MONTH, -12, @d)) * 100 + MONTH(DATEADD(MONTH, -12, @d));
DECLARE @rot_atual VARCHAR(20) = 'MAT ' + RIGHT('0' + CAST(MONTH(@d) AS VARCHAR(2)), 2) + '/' + RIGHT(CAST(YEAR(@d) AS VARCHAR(4)), 2);
DECLARE @rot_ant   VARCHAR(20) = 'MAT ' + RIGHT('0' + CAST(MONTH(@d) AS VARCHAR(2)), 2) + '/' + RIGHT(CAST(YEAR(@d) - 1 AS VARCHAR(4)), 2);

DECLARE @sql NVARCHAR(MAX) = N'
SELECT
    ISNULL(f.DS_BANDEIRA, '''')  AS [Bandeira],
    p.CD_EAN                     AS [Ean],
    p.DS_LABORATORIO             AS [Laboratorio],
    p.DS_MARCA                   AS [Marca],
    p.DS_NEC_3                   AS [Nec 3],
    p.DS_PRODUTO_LONGO           AS [Produto Desc Longa],
    p.DS_SETOR_NEC_ABERTO        AS [Setor nec Aberto],
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@atual_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N' THEN f.RS_PC END)      AS ' + QUOTENAME(@rot_atual + ' VALOR') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@ant_fim AS VARCHAR(6)) + N' THEN f.RS_PC END)      AS ' + QUOTENAME(@rot_ant + ' VALOR') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@atual_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N' THEN f.QT_UNIDADE END) AS ' + QUOTENAME(@rot_atual + ' VOL') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@ant_fim AS VARCHAR(6)) + N' THEN f.QT_UNIDADE END) AS ' + QUOTENAME(@rot_ant + ' VOL') + N'
FROM vw_gold_vendas_mensal f
JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
WHERE f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N'
GROUP BY ISNULL(f.DS_BANDEIRA, ''''), p.CD_EAN, p.DS_LABORATORIO, p.DS_MARCA,
         p.DS_NEC_3, p.DS_PRODUTO_LONGO, p.DS_SETOR_NEC_ABERTO
ORDER BY p.DS_LABORATORIO, p.DS_MARCA';

EXEC (@sql);
