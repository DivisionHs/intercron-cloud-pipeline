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

## Wireframes do Painel IQVIA (25/11 a 30/11/2026)
| Arquivo | Função |
|---|---|
| `gerar_wireframe_iqvia_v1.js` a `_v5.js`, `_alt_p1a3.js`, `_p3_v1.js` | Versões anteriores do deck (histórico) |
| `gerar_wireframe_iqvia_v6.js` | Versão atual: 5 páginas de painel, slide de nome do painel, "Para decidir na reunião" e "Encerramento" do deck. A página de fechamento dentro do painel é melhoria futura (código em `Mind/01-Projetos/Intercron/Wireframes/Ideia-futura-pagina-de-fechamento-no-painel/pagina6-fechamento-no-painel.js.txt`). Saídas: `node gerar_wireframe_iqvia_v6.js <arquivo.pptx>`; com `COM_ESTUDO=1` gera a versão de trabalho (matriz de cobertura, colunas não usadas, mapeamento nativo). Precisa de pptxgenjs 3.12 em `NODE_PATH` |
| `medidas_painel.py`, `medidas_wireframe.py`, `dax.py`, `cruzar_lojas.py` | Consultas de leitura ao modelo publicado (medidas definidas inline) e o cruzamento do código da loja IQVIA com a `dim_loja` do Campanha (95,7%). As consultas DAX usadas nos números estão em `Mind/01-Projetos/Intercron/Wireframes/consultas-dax-v6/` |

Documentação completa: `Mind/01-Projetos/Intercron/Painel-Mercado-e-Marca-Propria-Decisoes-e-Estado-2026-11-30.md`.

## Wireframe do painel unificado, Desempenho das Redes + Campanha de Vendas (30/11/2026)
| Arquivo | Função |
|---|---|
| `gerar_wireframe_unificado_v5.js` | Deck v5: padrão do painel, cinco páginas com dados reais, pastas hoje e a partir de 2027, acesso das redes, decisões e próximos passos. `node gerar_wireframe_unificado_v5.js <arquivo.pptx>`; com `COM_ESTUDO=1` acrescenta o slide interno do visual nativo de cada elemento. Só visuais nativos do Power BI. Lê os números de `Mind/01-Projetos/Intercron/Base-Nova-Build/wireframe_v5/*.json` (fora do Git). Precisa de pptxgenjs 3.12 em `NODE_PATH` |
| Scripts `12` e `13` da base nova (em `Mind/01-Projetos/Intercron/Base-Nova-Build/scripts/`) | Geram esses JSON, somente leitura da `BASE_CAMPANHAS.xlsx` no OneDrive da Intercron. Precisam de `openpyxl` |

Documentação: `Mind/01-Projetos/Intercron/Painel-Unificado-Novas-Telas-v5-Proposta-2026-11-30.md`.

### Atualização de 01/12/2026: gerar_wireframe_unificado_v5.js
- Capa sem texto de versão de trabalho; faixa das páginas 1 e 2 diz 'Dados de ... completos'; ranking da página 1 com barras mais curtas.
- Nova função pagina4b (Página 4, continuação: tendência por rede, visão dos sócios) com explicação e slide; usa os mesmos JSON de Base-Nova-Build/wireframe_v5. Variáveis opcionais SEM_P4B, SEM_TAB4B e SEM_CHART4B só servem para depuração.
