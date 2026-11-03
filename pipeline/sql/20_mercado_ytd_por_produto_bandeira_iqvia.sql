-- =========================================================================
-- 20_mercado_ytd_por_produto_bandeira_iqvia
-- Objetivo : extrair o acumulado do ano (YTD, de janeiro ao mes de referencia) de
--            unidades e valor por bandeira e produto, comparando com o mesmo acumulado do
--            ano anterior. Exemplo: mes final 202609 = YTD 2026/09 (202601 a 202609) contra
--            YTD 2025/09 (202501 a 202509).
-- Colunas  : EAN, PRODUTO, SETOR NEC ABERTO, LABORATORIO, BANDEIRA e, para cada ano,
--            "YTD aaaa/mm Unidade" e "YTD aaaa/mm Real CPP" (ordem: ano anterior, ano atual).
--            Os nomes das colunas de YTD mudam sozinhos conforme o mes final.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 03 (vw_gold_dim_produto) e 07 (vw_gold_vendas_mensal), com a gold dos
--            meses do acumulado dos dois anos publicada.
-- Reexecuta: SIM. So leitura (le so a gold, cerca de 2 GB).
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @fim" (AAAAMM do ultimo mes
--            fechado do pacote).
-- Valor    : "Real CPP" = RS_PC (preco ao consumidor), a mesma medida de valor usada nas
--            planilhas Mercado_MAT. O significado de CPP nao esta documentado no projeto:
--            confirmar com o cliente se for outra medida (RS_PF, preco de fabrica, nao esta
--            na gold e exigiria ler o bronze).
-- Resultado: uma linha por bandeira e produto. DS_LABORATORIO ja traz o ajuste das marcas
--            CROQUES (script 03). CD_EAN e texto: ao salvar em Excel, formatar a coluna como
--            texto. Para muitas linhas, exportar pelo script Python ou salvar como CSV.
-- =========================================================================

DECLARE @fim INT = 202609;   -- <<< unica linha a alterar (AAAAMM do YTD atual)

DECLARE @ano INT = @fim / 100;
DECLARE @mes INT = @fim % 100;
DECLARE @atual_ini INT = @ano * 100 + 1;
DECLARE @ant_ini   INT = (@ano - 1) * 100 + 1;
DECLARE @ant_fim   INT = (@ano - 1) * 100 + @mes;
DECLARE @mm VARCHAR(2) = RIGHT('0' + CAST(@mes AS VARCHAR(2)), 2);
DECLARE @rot_atual VARCHAR(30) = 'YTD ' + CAST(@ano AS VARCHAR(4)) + '/' + @mm;
DECLARE @rot_ant   VARCHAR(30) = 'YTD ' + CAST(@ano - 1 AS VARCHAR(4)) + '/' + @mm;

DECLARE @sql NVARCHAR(MAX) = N'
SELECT
    p.CD_EAN                     AS [EAN],
    p.DS_PRODUTO_LONGO           AS [PRODUTO],
    p.DS_SETOR_NEC_ABERTO        AS [SETOR NEC ABERTO],
    p.DS_LABORATORIO             AS [LABORATORIO],
    ISNULL(f.DS_BANDEIRA, '''')  AS [BANDEIRA],
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@ant_fim AS VARCHAR(6)) + N' THEN f.QT_UNIDADE END) AS ' + QUOTENAME(@rot_ant + ' Unidade') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@ant_fim AS VARCHAR(6)) + N' THEN f.RS_PC END)      AS ' + QUOTENAME(@rot_ant + ' Real CPP') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@atual_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N' THEN f.QT_UNIDADE END) AS ' + QUOTENAME(@rot_atual + ' Unidade') + N',
    SUM(CASE WHEN f.ID_PERIODO BETWEEN ' + CAST(@atual_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N' THEN f.RS_PC END)      AS ' + QUOTENAME(@rot_atual + ' Real CPP') + N'
FROM vw_gold_vendas_mensal f
JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
WHERE f.ID_PERIODO BETWEEN ' + CAST(@ant_ini AS VARCHAR(6)) + N' AND ' + CAST(@ant_fim AS VARCHAR(6)) + N'
   OR f.ID_PERIODO BETWEEN ' + CAST(@atual_ini AS VARCHAR(6)) + N' AND ' + CAST(@fim AS VARCHAR(6)) + N'
GROUP BY p.CD_EAN, p.DS_PRODUTO_LONGO, p.DS_SETOR_NEC_ABERTO, p.DS_LABORATORIO, ISNULL(f.DS_BANDEIRA, '''')
ORDER BY p.DS_LABORATORIO, p.DS_PRODUTO_LONGO';

EXEC (@sql);
