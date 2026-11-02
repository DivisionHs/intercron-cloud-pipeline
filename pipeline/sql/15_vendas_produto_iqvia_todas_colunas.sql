-- =========================================================================
-- 15_vendas_produto_iqvia_todas_colunas
-- Objetivo : trazer, para os produtos de um laboratorio (padrao: ASSIFARMA) ou para um
--            EAN dele, todas as colunas dos dados brutos do IQVIA: a linha do fato de
--            demanda (periodo, quantidade, valores PC e PF) com todas as colunas das
--            dimensoes ligadas a ela (produto, ponto de venda, geografia, canal,
--            provedor e periodo). O resultado 1 lista so os EANs do laboratorio.
-- Banco    : iqvia (pool Interno).
-- Antes    : script 00 (views vw_fat_demanda e vw_dim_*).
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar so as linhas "DECLARE".
-- CUSTO    : o Synapse serverless cobra pelo volume lido. O fato bruto e grande
--            (cerca de 39 GB de TXT por mes antes da conversao para Parquet), por isso a
--            consulta le so os periodos entre @de e @ate (padrao: um mes). Ampliar o
--            periodo aumenta o custo na mesma proporcao. Nao tirar o filtro de periodo.
-- Resultado: ate @n linhas, das maiores vendas (RS_PC) para as menores. Cada linha e uma
--            combinacao periodo x ponto de venda x canal x geografia. As colunas se
--            repetem entre dimensoes (ex.: ID_PDV do fato e da dimensao); isso e esperado.
-- Para total mensal sem detalhe de ponto de venda, usar o script 14 (venda do periodo)
-- ou a vw_gold_vendas_mensal, que e agregada e muito mais barata.
-- Observacao: vw_dim_periodo e vw_dim_provedor entram com todas as colunas (*), porque o
--            script 00 nao as declara; a chave de periodo e ID_PERIODO. Se o Synapse
--            reclamar de nome de coluna, trocar o JOIN de periodo pelo nome correto.
-- =========================================================================

-- Laboratorio: so produtos com DS_LABORATORIO = 'ASSIFARMA' (texto exato da IQVIA, sem os
-- ajustes do painel: na vw_gold_dim_produto, 19 produtos com esse laboratorio viram CROQUES;
-- aqui eles entram, porque o nome na IQVIA e ASSIFARMA).
DECLARE @lab VARCHAR(100) = 'ASSIFARMA';      -- <<< laboratorio
DECLARE @ean VARCHAR(20) = '';                -- <<< EAN (deixe '' para todos os EANs do laboratorio)
DECLARE @de  INT = 202608;                    -- <<< primeiro periodo (AAAAMM)
DECLARE @ate INT = 202608;                    -- <<< ultimo periodo (AAAAMM)
DECLARE @n   INT = 2000;                      -- <<< maximo de linhas

-- Resultado 1 (barato, so a dimensao): todos os EANs do laboratorio
SELECT DISTINCT
    p.CD_EAN,
    p.ID_PRODUTO,
    p.CD_FCC,
    p.DS_PRODUTO_LONGO,
    p.DS_MARCA,
    p.DS_LABORATORIO
FROM vw_dim_produto p
WHERE UPPER(LTRIM(RTRIM(p.DS_LABORATORIO))) = UPPER(@lab)
ORDER BY p.DS_MARCA, p.DS_PRODUTO_LONGO;

-- Resultado 2: todas as colunas do fato e das dimensoes, so dos produtos do laboratorio
SELECT TOP (@n)
    f.*,
    pr.*,
    pdv.*,
    geo.*,
    can.*,
    prv.*,
    per.*
FROM vw_fat_demanda f
JOIN vw_dim_produto pr        ON pr.ID_PRODUTO = f.ID_PRODUTO
LEFT JOIN vw_dim_pdv pdv      ON pdv.ID_PDV = f.ID_PDV
LEFT JOIN vw_dim_geografia geo ON geo.ID_BRICK_RPE = f.ID_GEOGRAFIA_RPE
LEFT JOIN vw_dim_canal can    ON can.ID_CANAL = f.ID_CANAL
LEFT JOIN vw_dim_provedor prv ON prv.ID_PROVEDOR = f.ID_PROVEDOR
LEFT JOIN vw_dim_periodo per  ON per.ID_PERIODO = f.ID_PERIODO
WHERE f.ID_PERIODO BETWEEN @de AND @ate
  AND UPPER(LTRIM(RTRIM(pr.DS_LABORATORIO))) = UPPER(@lab)
  AND (@ean = '' OR pr.CD_EAN LIKE '%' + @ean)
ORDER BY f.RS_PC DESC;
