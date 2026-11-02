-- =========================================================================
-- 16_produtos_do_laboratorio_iqvia
-- Objetivo : listar os produtos de um laboratorio na dimensao do IQVIA, com so seis
--            colunas: EAN, nome longo do produto, marca, laboratorio, CATEGORIA (da planilha
--            bd_CATEGORIAS, chave CD_FCC) e DS_NEC_3 (classificacao NEC nivel 3 da IQVIA).
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 00, 02 e 03 (vw_dim_produto e vw_gold_dim_produto).
-- Laboratorio: a busca usa o nome bruto da IQVIA (vw_dim_produto); a CATEGORIA vem da
--            vw_gold_dim_produto. Produto sem linha na bd_CATEGORIAS aparece com CATEGORIA
--            vazia.
-- Reexecuta: SIM. So leitura, le so a dimensao de produto (barato, sem o fato).
-- Rodar    : arquivo inteiro. Trocar so a linha "DECLARE @lab".
-- Resultado: uma linha por produto do laboratorio, ordenada por marca e nome. Vale o nome
--            exato da IQVIA (DS_LABORATORIO = 'ASSIFARMA'), sem os ajustes do painel.
--            CD_EAN e texto: ao salvar em Excel, formatar a coluna como texto, senao
--            vira notacao cientifica.
-- =========================================================================

DECLARE @lab VARCHAR(100) = 'ASSIFARMA';   -- <<< laboratorio

SELECT DISTINCT
    p.CD_EAN,
    p.DS_PRODUTO_LONGO,
    p.DS_MARCA,
    p.DS_LABORATORIO,
    g.CATEGORIA,
    g.DS_NEC_3
FROM vw_dim_produto p
JOIN vw_gold_dim_produto g ON g.ID_PRODUTO = p.ID_PRODUTO
WHERE UPPER(LTRIM(RTRIM(p.DS_LABORATORIO))) = UPPER(@lab)
ORDER BY p.DS_MARCA, p.DS_PRODUTO_LONGO;
