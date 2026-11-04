# Artefatos do Synapse: automação mensal do IQVIA

Definições (JSON) geradas por `gerar_artefatos.py` e enviadas ao workspace `synapse-intercron-bi` por REST. O workspace não usa git; estes arquivos são o backup versionado.

| Artefato | Função |
|---|---|
| `pl_mensal_iqvia` | Lista o FTP, filtra os ZIP do Varejo (`RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_*.zip`; o arquivo CANAIS não entra) e chama o pipeline do pacote para cada um |
| `pl_pacote_iqvia` | Descobre o mês pelo nome do ZIP, vê o marcador `bronze/iqvia/estado/processados/AAAAMM.ok` e se o ZIP está parado há 2 h; se for novo, chama o de baixo |
| `pl_pacote_iqvia_processar` | Copia o ZIP do FTP, confere o tamanho, descompacta, grava `job_parametros.json` (publicar = true), liga o contêiner `aci-iqvia-job`, espera e falha se o job terminar com erro |
| `ds_ftp_iqvia_arquivo`, `ds_bronze_zip_arquivo`, `ds_bronze_marcador` | Conjuntos de dados auxiliares |
| `tg_mensal_iqvia` | Gatilho mensal, dias 20 a 29, **06:00 e 14:00** (Brasília). **Criado e ligado em 03/11/2026; passou de uma para duas conferências por dia em 04/11/2026** (estado `Started`; primeiro disparo em 20/11/2026, 06:00). Os pacotes já processados (marcador `estado/processados/AAAAMM.ok`) são pulados, então nos dias sem pacote novo a execução só lista o FTP e confere o marcador |

Três pipelines porque o Synapse não aceita `Until` dentro de `If` dentro de `ForEach`.

## Enviar ao Synapse (nesta ordem, um por vez)

```text
az rest --method put --resource https://dev.azuresynapse.net --url "https://synapse-intercron-bi.dev.azuresynapse.net/<datasets|pipelines|triggers>/<nome>?api-version=2020-12-01" --body "@artefatos/<tipo>/<nome>.json" --headers "Content-Type=application/json"
```

Ordem: datasets, `pl_pacote_iqvia_processar`, `pl_pacote_iqvia`, `pl_mensal_iqvia`, gatilho. A primeira chamada depois de uma pausa às vezes dá tempo esgotado de conexão; repetir resolve.

## Ligar o gatilho (só depois do teste completo)

```text
az rest --method post --resource https://dev.azuresynapse.net --url "https://synapse-intercron-bi.dev.azuresynapse.net/triggers/tg_mensal_iqvia/start?api-version=2020-12-01"
```

## Pendências de permissão (feitas pelo Davi; a automação não concede permissões)

1. Rodar `../sql/18_acesso_identidade_job_iqvia.sql` no Synapse Studio (parte 1 no `master`, parte 2 no `iqvia`).
2. Dar à identidade do workspace (`synapse-intercron-bi`, principalId `10b70a9e-f99f-4303-8ebd-cbb3bb513cd0`) o papel **Contributor** só no contêiner `aci-iqvia-job`.

## Teste feito em 02/11/2026

`pl_mensal_iqvia` rodou com sucesso em 43 s: listou o FTP, o filtro achou 1 ZIP, o marcador de 202609 existia e o mês foi pulado. A parte de baixo (`pl_pacote_iqvia_processar`) só pode ser testada depois das duas permissões acima.

## Teste do ramo "marcador existe" em 03/11/2026

Com o gatilho já ligado, `pl_mensal_iqvia` foi executado uma vez (execução `b19b6206`, 18:26 de Brasília): **Succeeded em 0,7 min**. O marcador `202609.ok` existia, `processa_se_novo` deu falso, nenhum `pl_pacote_iqvia_processar` foi criado, o contêiner `aci-iqvia-job` não foi religado e o marcador não foi regravado. Custo de centavos (8 atividades de orquestração, nada gravado no lake). O script `41_verificar_execucao_mensal.py` indica "NÃO CONCLUÍDO" nesse caso, porque cobra marcador regravado, o que só vale para execução completa.

## Alerta de falha por e-mail (pendente)

Não criado: o provedor `Microsoft.Insights` não está registrado na assinatura e o login do CLI é Owner só no grupo de recursos. O registro (`az provider register --namespace Microsoft.Insights`) depende do TI da Intercron. Depois: grupo de ações `ag-iqvia-falha` e regra de métrica `IntegrationPipelineRunsEnded` (Result = Failed) no workspace.
