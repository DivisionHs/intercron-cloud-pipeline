-- =========================================================================
-- 03_criar_views_dimensoes_gold_iqvia
-- Objetivo : criar as quatro dimensoes da camada gold, ja com as regras de
--            negocio que o painel antigo escondia no Power Query e no DAX:
--            periodo (mes, trimestre, semestre), PDV (com a rede), produto
--            (laboratorio ajustado, marca exclusiva, classificacao, categoria)
--            e geografia.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 00 (views do bronze) e 02 (views das planilhas manuais).
-- Reexecuta: SIM (CREATE OR ALTER). O editor sublinha "OR ALTER VIEW" em
--            vermelho; e so o verificador de sintaxe do Studio.
-- Rodar    : arquivo inteiro.
-- Depois   : script 04 (conferencia das dimensoes).
-- =========================================================================


-- vw_gold_dim_periodo: replica Mes, Trimestre e SEMESTRE que o painel
-- calculava. Fica de fora "Dias Mes" (vinha de Tabela_dias, outra planilha manual).
CREATE OR ALTER VIEW vw_gold_dim_periodo AS
SELECT
    p.*,
    MONTH(CAST(p.DT_PERIODO AS DATE))                AS NR_MES,
    DATEPART(QUARTER, CAST(p.DT_PERIODO AS DATE))    AS NR_TRIMESTRE,
    CASE WHEN DATEPART(QUARTER, CAST(p.DT_PERIODO AS DATE)) <= 2
         THEN '1SEM' ELSE '2SEM' END                 AS DS_SEMESTRE
FROM vw_dim_periodo p;
GO

-- vw_gold_dim_pdv: acrescenta DS_REDE (lookup por CNPJ).
-- A subconsulta agrupa por CNPJ para o join nunca duplicar linha de fato.
-- CD_CNPJ vem como texto (preserva zero a esquerda); bd_LOJAS tem CNPJ numerico.
CREATE OR ALTER VIEW vw_gold_dim_pdv AS
SELECT
    d.ID_PDV,
    d.DS_PDV,
    d.CD_CNPJ,
    d.DS_PROPRIO,
    d.DS_BANDEIRA,
    l.DS_REDE
FROM vw_dim_pdv d
LEFT JOIN (
    SELECT CNPJ, MAX(BANDEIRA) AS DS_REDE
    FROM vw_man_lojas
    GROUP BY CNPJ
) l ON l.CNPJ = TRY_CAST(d.CD_CNPJ AS BIGINT);
GO

-- vw_gold_dim_produto: regras que o Power Query e o DAX do painel aplicavam.
--   1) Laboratorio: nos 19 ID_PRODUTO listados, "ASSIFARMA" vira "CROQUES".
--   2) FL_MARCA_EXCLUSIVA = SIM se o laboratorio (ja corrigido) estiver na
--      lista de 19 laboratorios de marca exclusiva, senao NAO.
--   3) CLASSIFICACAO: MARCA PROPRIA / CONCORRENTES MP / CONCORRENTES.
--   4) CATEGORIA, FORNECEDOR_MARCA_EXCLUSIVA, TIPO_FRALDA via bd_categorias (CD_FCC).
CREATE OR ALTER VIEW vw_gold_dim_produto AS
WITH base AS (
    SELECT
        p.*,
        CASE WHEN p.ID_PRODUTO IN (
                 341586, 341587, 341588, 352013, 352014, 378822, 378823, 378824,
                 378825, 378826, 378827, 381750, 381751, 379667, 391240, 418896,
                 418897, 418898, 434607)
              AND p.DS_LABORATORIO = 'ASSIFARMA'
             THEN 'CROQUES' ELSE p.DS_LABORATORIO END AS DS_LABORATORIO_AJUSTADO
    FROM vw_dim_produto p
)
SELECT
    b.ID_PRODUTO, b.CD_FCC, b.CD_EAN, b.DS_PRODUTO, b.DS_PRODUTO_LONGO, b.DS_MARCA,
    b.DS_FAMILIA, b.DS_CORPORACAO,
    b.DS_LABORATORIO_AJUSTADO AS DS_LABORATORIO,
    b.DS_NEC_1, b.DS_NEC_2, b.DS_NEC_3, b.DS_NEC_4,
    b.DS_SETOR_NEC_ABERTO, b.DS_AREAS_DA_FARMACIA,
    b.FL_NOVO_PRODUTO, b.FL_PBM, b.FL_FARMACIA_POPULAR, b.FL_CRONICO, b.FL_CONTROLADO,
    CASE WHEN b.DS_LABORATORIO_AJUSTADO IN (
            '1000MEDIC', 'ALEXFARMA', 'BEMOL FARMA', 'D1000', 'DISLAB', 'DROGARIA GLOBO',
            'FARMA PONTE', 'FARMACIAS ASSOCIAD', 'FARMARCAS', 'GAUCHAFARMA', 'GRUPO CRUZEIRO',
            'GRUPO DPSP LAB', 'NISSEI', 'PAGUE MENOS', 'PANVEL', 'RAIA DROGASIL', 'UNIFABRA',
            'ASSIFARMA', 'DROGARIA ARAUJO SA')
         THEN 'SIM' ELSE 'NAO' END AS FL_MARCA_EXCLUSIVA,
    CASE
        WHEN b.DS_LABORATORIO_AJUSTADO = 'ASSIFARMA' THEN 'MARCA PROPRIA'
        WHEN b.DS_LABORATORIO_AJUSTADO IN (
            '1000MEDIC', 'ALEXFARMA', 'BEMOL FARMA', 'D1000', 'DISLAB', 'DROGARIA GLOBO',
            'FARMA PONTE', 'FARMACIAS ASSOCIAD', 'FARMARCAS', 'GAUCHAFARMA', 'GRUPO CRUZEIRO',
            'GRUPO DPSP LAB', 'NISSEI', 'PAGUE MENOS', 'PANVEL', 'RAIA DROGASIL', 'UNIFABRA',
            'DROGARIA ARAUJO SA') THEN 'CONCORRENTES MP'
        ELSE 'CONCORRENTES'
    END AS DS_CLASSIFICACAO,
    c.CATEGORIA,
    c.FORNECEDOR_MARCA_EXCLUSIVA,
    c.TIPO_FRALDA
FROM base b
LEFT JOIN (
    SELECT CD_FCC,
           MAX(CATEGORIA)                  AS CATEGORIA,
           MAX(FORNECEDOR_MARCA_EXCLUSIVA) AS FORNECEDOR_MARCA_EXCLUSIVA,
           MAX(TIPO_FRALDA)                AS TIPO_FRALDA
    FROM vw_man_categorias
    GROUP BY CD_FCC
) c ON c.CD_FCC = TRY_CAST(b.CD_FCC AS BIGINT);
GO

-- vw_gold_dim_geografia: igual a vw_dim_geografia (ja tem os campos usados:
-- DS_BRICK_RPE, DS_REGIAO, DS_REGIAO_INTERMEDIARIA, FL_AREA_TRABALHADA).
-- ID_BRICK_RPE e a mesma chave de ID_GEOGRAFIA_RPE nas tabelas fato.
CREATE OR ALTER VIEW vw_gold_dim_geografia AS
SELECT * FROM vw_dim_geografia;
GO
