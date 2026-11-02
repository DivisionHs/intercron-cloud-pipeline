-- =========================================================================
-- 14_buscar_produto_iqvia
-- Objetivo : achar um produto na dimensao do IQVIA por pedaco do nome e da marca e
--            devolver o EAN (CD_EAN), o codigo FCC e o nome como o IQVIA escreve.
--            Mostra tambem a venda do periodo, para saber qual variante vende.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 02, 03 e 07 (views vw_gold_dim_produto e vw_gold_vendas_mensal).
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar so as linhas "DECLARE" (os termos do produto).
--            @termo1 = palavra do produto; @termo2 e @termo3 = grafias da marca
--            (a busca aceita qualquer uma das duas); @termo4 = filtro extra opcional,
--            por exemplo '500' para o tamanho (deixe '' para listar todas as variantes).
--            A busca olha o nome longo, o nome curto, a marca e o laboratorio, sem
--            diferenciar maiusculas de minusculas (o IQVIA grava em maiusculas e sem acento).
-- Resultado: 1) uma linha por variante encontrada, da que mais vende para a que menos
--               vende no periodo, com CD_EAN como texto (nao perde zero a esquerda;
--               ao salvar em Excel, formatar a coluna como texto).
--            2) so se @ean estiver preenchido: todas as colunas do produto na
--               vw_gold_dim_produto (as da IQVIA mais CATEGORIA, FORNECEDOR_MARCA_EXCLUSIVA,
--               CLASSIFICACAO e as demais regras do painel).
--            3) so se o resultado 1 vier vazio: as marcas e laboratorios que existem
--               para o produto, para descobrir como a marca esta escrita.
-- Observacao: CD_EAN pode vir vazio ou zerado em alguns produtos da IQVIA.
-- =========================================================================

DECLARE @termo1 VARCHAR(100) = 'TERMOM';             -- <<< produto (pega TERMOMETRO e TERMOM abreviado)
DECLARE @termo2 VARCHAR(100) = 'BIOPRESS';           -- <<< marca, grafia 1
DECLARE @termo3 VARCHAR(100) = 'BIO PRESS';          -- <<< marca, grafia 2
DECLARE @termo4 VARCHAR(100) = 'PINK';               -- <<< filtro extra (cor ou modelo), ou ''
DECLARE @ean    VARCHAR(20)  = '';                   -- <<< EAN exato (ex.: '7908079514684'); se preenchido, ignora os termos acima
DECLARE @de  INT = 202509;                      -- <<< primeiro periodo (AAAAMM)
DECLARE @ate INT = 202608;                      -- <<< ultimo periodo (AAAAMM)

-- Resultado 1: as variantes do produto
WITH v AS (
    SELECT
        ID_PRODUTO,
        SUM(RS_PC)                                      AS venda_periodo,
        SUM(CASE WHEN ID_PERIODO = @ate THEN RS_PC END) AS venda_ultimo_mes
    FROM vw_gold_vendas_mensal
    WHERE ID_PERIODO BETWEEN @de AND @ate
    GROUP BY ID_PRODUTO
)
SELECT
    p.CD_EAN,
    p.CD_FCC,
    p.ID_PRODUTO,
    p.DS_PRODUTO_LONGO,
    p.DS_PRODUTO,
    p.DS_MARCA,
    p.DS_LABORATORIO,
    p.DS_NEC_1,
    p.CATEGORIA,
    v.venda_ultimo_mes,
    v.venda_periodo
FROM vw_gold_dim_produto p
CROSS APPLY (
    SELECT UPPER(CONCAT(p.DS_PRODUTO_LONGO, ' ', p.DS_PRODUTO, ' ', p.DS_MARCA, ' ', p.DS_LABORATORIO)) AS texto
) t
LEFT JOIN v ON v.ID_PRODUTO = p.ID_PRODUTO
WHERE (
        @ean <> ''
        AND p.CD_EAN LIKE '%' + @ean          -- aceita EAN com zeros a esquerda (GTIN de 14 digitos)
      )
   OR (
        @ean = ''
        AND t.texto LIKE '%' + UPPER(@termo1) + '%'
        AND (t.texto LIKE '%' + UPPER(@termo2) + '%' OR t.texto LIKE '%' + UPPER(@termo3) + '%')
        AND (@termo4 = '' OR t.texto LIKE '%' + UPPER(@termo4) + '%')
      )
ORDER BY v.venda_periodo DESC, p.DS_PRODUTO_LONGO;

-- Resultado 2: todas as colunas do produto (so quando @ean estiver preenchido)
IF @ean <> ''
    SELECT p.*
    FROM vw_gold_dim_produto p
    WHERE p.CD_EAN LIKE '%' + @ean;

-- Resultado 3: so serve se o resultado 1 vier vazio (como a marca esta escrita)
SELECT
    p.DS_MARCA,
    p.DS_LABORATORIO,
    COUNT(*) AS qtde_produtos
FROM vw_gold_dim_produto p
CROSS APPLY (
    SELECT UPPER(CONCAT(p.DS_PRODUTO_LONGO, ' ', p.DS_PRODUTO)) AS texto
) t
WHERE t.texto LIKE '%' + UPPER(@termo1) + '%'
GROUP BY p.DS_MARCA, p.DS_LABORATORIO
ORDER BY qtde_produtos DESC;
