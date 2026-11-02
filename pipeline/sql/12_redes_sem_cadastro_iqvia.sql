-- =========================================================================
-- 12_redes_sem_cadastro_iqvia
-- Objetivo : listar cada combinacao BANDEIRA (da IQVIA) x REDE (da planilha bd_LOJAS)
--            com a venda e a situacao, para a Intercron decidir se cada uma e
--            metrica (de proposito), erro de cadastro ou desconhecimento.
--            Regras de leitura da situacao:
--              OK                                  bandeira = rede, rede cadastrada
--              REDE SEM CADASTRO NO bd_LOJAS       bandeira de rede, mas a loja nao
--                                                  esta na planilha (rede em branco)
--              CONFERIR: nome diferente            bandeira e rede com nomes diferentes
--              CONFERIR: concorrente com rede      bandeira "Concorrentes" com rede
--              CONCORRENTES (esperado)             fora da rede, sem rede
--              BANDEIRA EM BRANCO                  PDV sem bandeira na IQVIA
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 02, 03 e 07 (views vw_gold_vendas_mensal e vw_gold_dim_pdv).
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar so as duas linhas "DECLARE @de / @ate" (AAAAMM).
--            @ate e o mes mostrado na coluna venda_ultimo_mes.
-- Resultado: uma linha por combinacao, da maior para a menor venda no intervalo.
--            pdvs_na_iqvia conta todos os PDVs da dimensao (nao so os que venderam).
--            Salvar o resultado em CSV ou Excel para levar a reuniao.
-- Observacao: bandeira "Concorrentes" e a regra do painel antigo para quem nao e da
--            rede; bandeira em branco conta como "diferente de Concorrentes" no DAX
--            do painel antigo, por isso aparece em separado aqui.
-- =========================================================================

DECLARE @de  INT = 202509;   -- <<< primeiro periodo (AAAAMM)
DECLARE @ate INT = 202608;   -- <<< ultimo periodo (AAAAMM)

WITH v AS (
    SELECT
        DS_BANDEIRA,
        DS_REDE,
        SUM(RS_PC)                                      AS venda_periodo,
        SUM(CASE WHEN ID_PERIODO = @ate THEN RS_PC END) AS venda_ultimo_mes
    FROM vw_gold_vendas_mensal
    WHERE ID_PERIODO BETWEEN @de AND @ate
    GROUP BY DS_BANDEIRA, DS_REDE
),
p AS (
    SELECT
        CAST(DS_BANDEIRA AS VARCHAR(200)) COLLATE Latin1_General_100_CI_AS_SC_UTF8 AS DS_BANDEIRA,
        CAST(DS_REDE     AS VARCHAR(200)) COLLATE Latin1_General_100_CI_AS_SC_UTF8 AS DS_REDE,
        COUNT(*) AS pdvs_na_iqvia
    FROM vw_gold_dim_pdv
    GROUP BY DS_BANDEIRA, DS_REDE
)
SELECT
    x.b                              AS DS_BANDEIRA,
    x.r                              AS DS_REDE,
    p.pdvs_na_iqvia,
    v.venda_ultimo_mes,
    v.venda_periodo,
    CAST(100.0 * v.venda_periodo / NULLIF(SUM(v.venda_periodo) OVER (), 0) AS DECIMAL(9, 4)) AS pct_do_total,
    CASE
        WHEN x.b IS NULL                                  THEN 'BANDEIRA EM BRANCO'
        WHEN x.b = 'Concorrentes' AND x.r IS NULL         THEN 'CONCORRENTES (esperado)'
        WHEN x.b = 'Concorrentes'                         THEN 'CONFERIR: concorrente com rede'
        WHEN x.r IS NULL                                  THEN 'REDE SEM CADASTRO NO bd_LOJAS'
        WHEN UPPER(x.b) <> UPPER(x.r)                     THEN 'CONFERIR: nome diferente'
        ELSE 'OK'
    END                              AS situacao
FROM v
FULL OUTER JOIN p
    ON  ISNULL(v.DS_BANDEIRA, '') = ISNULL(p.DS_BANDEIRA, '')
    AND ISNULL(v.DS_REDE, '')     = ISNULL(p.DS_REDE, '')
CROSS APPLY (
    SELECT COALESCE(v.DS_BANDEIRA, p.DS_BANDEIRA) AS b,
           COALESCE(v.DS_REDE,     p.DS_REDE)     AS r
) x
ORDER BY ISNULL(v.venda_periodo, 0) DESC, x.b, x.r;
