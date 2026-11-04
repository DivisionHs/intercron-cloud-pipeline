# Configuração do Azure fora do Synapse

| Arquivo | O que é |
|---|---|
| `politica_ciclo_vida_lake.json` | Política de ciclo de vida da conta `stintercronbi`, **criada em 04/11/2026**: apaga `bronze/iqvia/entrada/txt/` 10 dias depois da gravação, `bronze/iqvia/entrada/zip/` 45 dias e `bronze/iqvia/staging/` e `gold/staging/` 7 dias. Não toca em `parquet/`, dimensões, gold por mês, `reversao/`, `estado/`, `auditoria/`, `logs/`, `manuais/` nem `robo/`. |

Aplicar (ou reaplicar):

```text
az storage account management-policy create --account-name stintercronbi --resource-group Rg-intercron-bi --policy "@pipeline/azure/politica_ciclo_vida_lake.json"
```

Desfazer: `az storage account management-policy delete --account-name stintercronbi --resource-group Rg-intercron-bi`. O soft delete de blobs (7 dias) continua ligado, então o que a política apagar pode ser recuperado por 7 dias.

A `reversao/` não entra na política porque os arquivos movidos para ela mantêm a data de gravação original (uma regra por idade apagaria a reversão logo depois de criada). Ela vai ter um passo próprio no job, por nome de pasta (manter as 2 pastas de mês mais recentes), a fazer depois da execução real de 20 a 29/11.
