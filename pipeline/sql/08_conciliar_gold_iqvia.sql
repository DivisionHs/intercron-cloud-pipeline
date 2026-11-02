-- =========================================================================
-- 08_conciliar_gold_iqvia
-- Objetivo : provar que a gold fecha com o bronze em cada periodo do
--            intervalo: mesmas unidades e mesmo valor (RS_PC). So leitura,
--            nao grava nada.
-- Banco    : iqvia (pool Interno).
-- Antes    : scripts 06 e 07 (ou 09) para os periodos do intervalo.
-- Reexecuta: SIM.
-- Rodar    : arquivo inteiro. Trocar so as linhas "DECLARE @de" e "@ate"
--            (AAAAMM). Para um periodo so, usar o mesmo valor nas duas.
-- Resultado: UMA linha por periodo, com dois blocos:
--            todas as vendas  (bronze x gold_vendas_mensal)
--            so lojas da rede (bronze x gold_vendas_loja_mensal)
--            Em cada bloco, dif_unid precisa ser 0 e dif_rs precisa ser
--            praticamente 0 (rs_pc e FLOAT: sobra no maximo ruido da ultima
--            casa decimal). Periodo sem gravar na gold aparece com gold NULL.
--            Se algum periodo nao bater, nao siga para a proxima etapa.
-- Tempo    : leitura do bronze de cada periodo; um intervalo de 7 meses
--            deve ficar bem abaixo do limite de 30 minutos.
-- =========================================================================

DECLARE @de  INT = 202506;   -- <<< primeiro periodo (AAAAMM)
DECLARE @ate INT = 202512;   -- <<< ultimo periodo (AAAAMM)

DECLARE @filtro VARCHAR(40) = 'BETWEEN ' + CAST(@de AS VARCHAR(6)) + ' AND ' + CAST(@ate AS VARCHAR(6));
DECLARE @sql NVARCHAR(MAX) = N'
WITH b AS (
    SELECT ID_PERIODO, SUM(QT_UNIDADE) AS u, SUM(RS_PC) AS v
    FROM vw_fat_demanda WHERE ID_PERIODO ' + @filtro + N' GROUP BY ID_PERIODO
), g AS (
    SELECT ID_PERIODO, SUM(QT_UNIDADE) AS u, SUM(RS_PC) AS v
    FROM vw_gold_vendas_mensal WHERE ID_PERIODO ' + @filtro + N' GROUP BY ID_PERIODO
), br AS (
    SELECT f.ID_PERIODO, SUM(f.QT_UNIDADE) AS u, SUM(f.RS_PC) AS v
    FROM vw_fat_demanda f
    JOIN vw_gold_dim_pdv d ON d.ID_PDV = f.ID_PDV
    WHERE f.ID_PERIODO ' + @filtro + N' AND d.DS_BANDEIRA <> ''Concorrentes''
    GROUP BY f.ID_PERIODO
), gl AS (
    SELECT ID_PERIODO, SUM(QT_UNIDADE) AS u, SUM(RS_PC) AS v
    FROM vw_gold_vendas_loja_mensal WHERE ID_PERIODO ' + @filtro + N' GROUP BY ID_PERIODO
)
SELECT b.ID_PERIODO,
       b.u AS unid_bronze, g.u AS unid_gold, b.u - g.u AS dif_unid,
       b.v AS rs_bronze,   g.v AS rs_gold,   ROUND(b.v - g.v, 2) AS dif_rs,
       br.u AS unid_rede_bronze, gl.u AS unid_rede_gold, br.u - gl.u AS dif_unid_rede,
       br.v AS rs_rede_bronze,   gl.v AS rs_rede_gold,   ROUND(br.v - gl.v, 2) AS dif_rs_rede
FROM b
LEFT JOIN g  ON g.ID_PERIODO  = b.ID_PERIODO
LEFT JOIN br ON br.ID_PERIODO = b.ID_PERIODO
LEFT JOIN gl ON gl.ID_PERIODO = b.ID_PERIODO
ORDER BY b.ID_PERIODO';
EXEC (@sql);
