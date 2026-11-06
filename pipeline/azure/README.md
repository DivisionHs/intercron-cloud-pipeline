# Configuração do Azure fora do Synapse

| Arquivo | O que é |
|---|---|
| `politica_ciclo_vida_lake.json` | Política de ciclo de vida da conta `stintercronbi`, **criada em 04/11/2026**: apaga `bronze/iqvia/entrada/txt/` 10 dias depois da gravação, `bronze/iqvia/entrada/zip/` 45 dias e `bronze/iqvia/staging/` e `gold/staging/` 7 dias. Não toca em `parquet/`, dimensões, gold por mês, `reversao/`, `estado/`, `auditoria/`, `logs/`, `manuais/` nem `robo/`. |

Aplicar (ou reaplicar):

```text
az storage account management-policy create --account-name stintercronbi --resource-group Rg-intercron-bi --policy "@pipeline/azure/politica_ciclo_vida_lake.json"
```

Desfazer: `az storage account management-policy delete --account-name stintercronbi --resource-group Rg-intercron-bi`. O soft delete de blobs (7 dias) continua ligado, então o que a política apagar pode ser recuperado por 7 dias.

## Alerta de falha de pipeline (criado e testado em 06/11/2026)

Recursos no grupo `Rg-intercron-bi`: grupo de ações `ag-iqvia-falha` (e-mail; os endereços ficam só no vault, não neste repositório) e regra de métrica `alerta-iqvia-pipeline-falha` sobre o workspace `synapse-intercron-bi`. Dispara quando qualquer pipeline do workspace termina com falha: métrica `IntegrationPipelineRunsEnded`, total maior que 0, com `Result` igual a `Failed`; janela e frequência de 5 minutos, severidade 2. Usa os provedores `Microsoft.Insights` e `AlertsManagement`.

Recriar (em Git Bash, usar `MSYS_NO_PATHCONV=1` por causa dos caminhos que começam com `/`):

```text
az monitor action-group create -g Rg-intercron-bi -n ag-iqvia-falha --short-name iqviafalha --action email NOME ENDERECO
az monitor metrics alert create -n alerta-iqvia-pipeline-falha -g Rg-intercron-bi --scopes <ID do workspace synapse-intercron-bi> --condition "total IntegrationPipelineRunsEnded > 0 where Result includes Failed" --window-size 5m --evaluation-frequency 5m --severity 2 --action <ID do ag-iqvia-falha>
```

Teste de ponta a ponta (06/11): pipeline temporário com uma atividade `Fail` falhou às 12:36 (Brasília), a métrica registrou às 12:37 e o e-mail "Activated Severity: 2" chegou por volta de 12:40. O pipeline temporário foi apagado. Para adicionar destinatário: `az monitor action-group update -g Rg-intercron-bi -n ag-iqvia-falha --add-action email NOME ENDERECO`.

A `reversao/` não entra na política porque os arquivos movidos para ela mantêm a data de gravação original (uma regra por idade apagaria a reversão logo depois de criada). Ela vai ter um passo próprio no job, por nome de pasta (manter as 2 pastas de mês mais recentes), a fazer depois da execução real de 20 a 29/11.
