-- =========================================================================
-- 04_conferir_dimensoes_gold_iqvia
-- Objetivo : checar as planilhas manuais e as dimensoes gold antes de gravar
--            qualquer coisa. So leitura, nao grava nada.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 02 e 03.
-- Reexecuta: SIM.
-- Rodar    : arquivo inteiro. Devolve UM resultado, uma linha por verificacao.
-- Como ler : compare a coluna "valor" com a coluna "esperado".
--            - chaves repetidas devem ser 0 nas duas planilhas;
--            - PDV sem rede: os "concorrentes" (CNPJ 0) nao tem rede, entao
--              alguns sao normais; muitos indicam loja nova fora do bd_LOJAS;
--            - produtos sem categoria: valor alto indica produto novo do IQVIA
--              que ainda nao esta no bd_CATEGORIAS.
-- =========================================================================

SELECT 'bd_lojas: CNPJ repetidos' AS verificacao, COUNT_BIG(*) AS valor, '0' AS esperado
FROM (SELECT CNPJ FROM vw_man_lojas GROUP BY CNPJ HAVING COUNT(*) > 1) a
UNION ALL
SELECT 'bd_categorias: CD_FCC repetidos', COUNT_BIG(*), '0'
FROM (SELECT CD_FCC FROM vw_man_categorias GROUP BY CD_FCC HAVING COUNT(*) > 1) b
UNION ALL
SELECT 'PDV: total', COUNT_BIG(*), 'cerca de 1.330'
FROM vw_gold_dim_pdv
UNION ALL
SELECT 'PDV: sem rede', COUNT_BIG(*), 'poucos'
FROM vw_gold_dim_pdv WHERE DS_REDE IS NULL
UNION ALL
SELECT 'Produtos: total', COUNT_BIG(*), 'cerca de 222 mil'
FROM vw_gold_dim_produto
UNION ALL
SELECT 'Produtos: sem categoria', COUNT_BIG(*), 'zero ou poucos'
FROM vw_gold_dim_produto WHERE CATEGORIA IS NULL;
