-- =========================================================================
-- 10_validar_numeros_chave_iqvia
-- Objetivo : calcular na gold, por periodo, os tres numeros que o cartao da
--            pagina Mercado Geral | IQVIA mostra, para comparar com o painel
--            antigo (criterio de aceite da Fase 1):
--              faturamento_geral     = todas as vendas (RS_PC)
--              faturamento_assifarma = bandeira diferente de "Concorrentes"
--              faturamento_mp        = laboratorio ASSIFARMA (apos a excecao
--                                      CROQUES) dentro da rede
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 06/09 gravando os periodos e o 07 criando as views.
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Trocar os dois numeros do BETWEEN (AAAAMM).
-- Resultado: uma linha por periodo, em ordem. Abra o painel antigo no mesmo
--            mes (pagina Mercado Geral | IQVIA) e compare os tres cartoes.
-- Observacao: ISNULL na bandeira porque, no DAX do painel, bandeira em branco
--            conta como "diferente de Concorrentes".
-- =========================================================================

SELECT
  f.ID_PERIODO,
  SUM(f.RS_PC) AS faturamento_geral,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' THEN f.RS_PC END) AS faturamento_assifarma,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' AND p.DS_LABORATORIO = 'ASSIFARMA' THEN f.RS_PC END) AS faturamento_mp
FROM vw_gold_vendas_mensal f
JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
WHERE f.ID_PERIODO BETWEEN 202409 AND 202412
GROUP BY f.ID_PERIODO
ORDER BY f.ID_PERIODO;
