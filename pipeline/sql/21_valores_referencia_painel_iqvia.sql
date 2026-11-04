-- =========================================================================
-- 21_valores_referencia_painel_iqvia
-- Objetivo : numeros de referencia do painel novo por periodo, para conferir os
--            cartoes da pagina Visao geral (R$ e unidades), na gold atual:
--              mercado   = todas as vendas
--              rede      = bandeira diferente de "Concorrentes" (em branco conta como rede)
--              mp        = laboratorio ASSIFARMA (apos a excecao CROQUES) dentro da rede
--            Faturamento = RS_PC; unidades = QT_UNIDADE.
-- Banco    : iqvia (pool Interno).
-- Reexecuta: SIM. So leitura.
-- Rodar    : arquivo inteiro. Troca so o BETWEEN (AAAAMM). Uma linha por periodo.
-- Depois   : variacoes, shares e acumulados saem dessas linhas (ver
--            documentacao/processo-novo/painel-iqvia-valores-de-referencia.md).
-- Custo    : le duas colunas da gold e a dimensao de produto (cerca de 1 a 2 GB processados).
-- =========================================================================

SELECT
  f.ID_PERIODO,
  SUM(f.RS_PC)                                                                                   AS rs_mercado,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' THEN f.RS_PC END)                      AS rs_rede,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' AND p.DS_LABORATORIO = 'ASSIFARMA' THEN f.RS_PC END) AS rs_mp,
  SUM(f.QT_UNIDADE)                                                                              AS un_mercado,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' THEN f.QT_UNIDADE END)                 AS un_rede,
  SUM(CASE WHEN ISNULL(f.DS_BANDEIRA,'') <> 'Concorrentes' AND p.DS_LABORATORIO = 'ASSIFARMA' THEN f.QT_UNIDADE END) AS un_mp
FROM vw_gold_vendas_mensal f
JOIN vw_gold_dim_produto p ON p.ID_PRODUTO = f.ID_PRODUTO
WHERE f.ID_PERIODO BETWEEN 202409 AND 202609
GROUP BY f.ID_PERIODO
ORDER BY f.ID_PERIODO;
