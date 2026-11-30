# Ferramentas de painel PBIP

Primeira versão (04/11/2026), feitas no painel IQVIA. Cada script tem uma função.

| Arquivo | Função |
|---|---|
| `medidas_painel.py` | Definição única das medidas (nome, DAX, formato, pasta). Alimenta o teste e o TMDL |
| `testar_medidas_dax.py` | Testa as medidas no modelo publicado por consulta DAX (`DEFINE MEASURE`), sem alterar o modelo |
| `gerar_pbip.py` | Gera o projeto PBIP (modelo TMDL e relatório PBIR) a partir da definição baixada do modelo. Específico do painel IQVIA: serve de modelo para os próximos |
| `validar_pbip.py` | Valida os JSON do relatório contra os esquemas oficiais (pasta `schemas/`) |
| `validar_tmdl_no_servico.py` | Cria um modelo temporário só com a definição no workspace, confere que o serviço aceita e apaga |

Definição do modelo publicado: `GET /v1/workspaces/{id}/semanticModels/{id}/getDefinition?format=TMDL` e `reports/{id}/getDefinition` na API do Fabric (token do `az`, recurso `https://api.fabric.microsoft.com`). Os caminhos dos scripts apontam para a pasta de trabalho da sessão; ajustar `AQUI`, `DEF` e `RAIZ` ao reutilizar.

## Página 3 (06/11/2026)

| Arquivo | Função |
|---|---|
| `medidas_pagina3.py` | Medidas de cor do Pareto e da matriz e o resumo do Pareto (6 medidas) |
| `testar_pagina3.py` | Testa essas medidas por DAX (setembro/26), inclusive a matriz no contexto real (`SUMMARIZECOLUMNS`) |
| `refazer_pagina3.py` | Refaz a página 3 no layout do wireframe, acrescenta as medidas ao TMDL e liga os 8 filtros entre as páginas 1 e 3 |

Observação: `pbir_visuais.cartao_bloco` ganhou o parâmetro `casas` (casas decimais; 0 para contagens). Para checar uma medida de texto ou de cor, testar por DAX antes de gravar no TMDL. Em Git Bash, o `az` precisa de `MSYS_NO_PATHCONV=1` quando o argumento começa com `/`.

## Conversão para PBIP e migração do Acompanhamento Semanal (16/11/2026)
- `pbix_para_pbip.py <pbix> <pasta_extraida_pbi_tools> <saida> <nome>`: converte um `.pbix` (relatório em PBIR) em projeto PBIP, sem alterar o arquivo. Extrair antes com `pbi-tools extract ... -modelSerialization Raw` em caminho curto.
- `migrar_acompanhamento_semanal_sharepoint.py <pasta_do_pbip> <nome>`: troca as fontes locais do PBIP do Acompanhamento Semanal pelo SharePoint e refaz `ft_PRECOS` e `ft_CUSTOS`; guarda o modelo anterior em `_backup_modelo_caminho_local/`.

## PBIP unificado (20/11/2026)
| Arquivo | Função |
|---|---|
| `gerar_pbip_unificado.py` | Gera `unificado-redes-campanha` (Desempenho das Redes + Campanha de Vendas em um PBIP, 3 páginas, modelo TMDL a partir dos .xlsx da base nova). Validar com `PBIP_RAIZ` e `PBIP_NOME` em `validar_pbip.py` |

`gerar_pbip_unificado.py` (20/11/2026): ajustes após as três aberturas pelo Davi (botões com caixa de texto e botão transparente, medidas de meses fechados, rótulo de campanha, barras ordenadas). Rodar apaga e recria a pasta do projeto (README do projeto é restaurado à mão).
