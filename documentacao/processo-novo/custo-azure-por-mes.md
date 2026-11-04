# Custo do Azure por mês

Registro do custo real do ambiente do projeto (grupo de recursos `Rg-intercron-bi`, região Brazil South) e da estimativa para o mês normal. Fonte dos valores reais: Gerenciamento de Custos do Azure, no escopo do grupo de recursos (o escopo da assinatura dá acesso negado para o login do projeto). Valores em reais, como cobrados.

**Metas:** teto de **R$ 300 por mês** definido pelo responsável do projeto, dentro do orçamento `intercron-bi-mensal` de **R$ 600 por mês** configurado pela Intercron (alertas por e-mail em R$ 300, R$ 480 e R$ 600). Testes não devem levar o mês perto de R$ 200.

**Comunicação da troca para LRS (03/11/2026):** não será avisada à Intercron antes. Fica documentada aqui e no diário de 03/11, e o responsável do projeto comenta na reunião de segunda-feira (09/11/2026).

**Previsão do Azure em novembro (04/11/2026):** subiu de R$ 176 para R$ 229 sem gasto novo (o custo real do mês passou de R$ 123,74 para R$ 126,36). O modelo repete os picos de 02/11 (R$ 45,83) e 03/11 (cerca de R$ 80) como se fossem recorrentes (picos projetados de cerca de R$ 42 em 10/11, R$ 11 em 17/11 e R$ 43 em 30/11, nada planejado). A leitura do mês é a do bloco "Projeção de novembro" abaixo, de R$ 155 a R$ 170, e o número do gráfico deve ser ignorado.

**Política de ciclo de vida (04/11/2026):** criada na conta `stintercronbi` para `entrada/txt` (10 dias), `entrada/zip` (45 dias) e `staging` do bronze e da gold (7 dias). A `reversao/` fica de fora (os arquivos mantêm a data original, então regra por idade não serve) e terá um passo próprio no job depois da execução de 20 a 29/11. Sem limpeza, cada mês acrescentaria cerca de 89 GB (R$ 9 a R$ 15 a mais por mês, acumulando). Detalhe em `pipeline/azure/README.md` e no diário de 04/11.

## Custo real por mês

| Mês | Custo | Observação |
|---|---|---|
| Outubro/2026 | R$ 74,62 | Armazenamento R$ 64,28 e Synapse R$ 10,35. Picos: 05 e 06/10 (R$ 16,63 juntos, carga inicial), 13/10 (R$ 40,23, coincide com a carga histórica da gold) e 20/10 (R$ 10,88, causa não apurada). Nos demais dias, cerca de R$ 0,24 por dia. |
| Novembro/2026 (parcial até 03/11) | R$ 123,74 | R$ 45,83 em 02/11 e R$ 77,66 em 03/11 (horário do Azure, UTC). Previsão linear do Azure: R$ 174,80, que não separa o trabalho de testes do regime normal. |

### Novembro (parcial) por serviço e medidor

| Medidor | Quantidade | Custo |
|---|---|---|
| Transferência de geo-replicação (armazenamento GRS) | 126,3 GB | R$ 93,69 |
| Synapse, movimentação de dados (cópia do ZIP e descompactação) | 7,47 horas de DIU | R$ 10,03 |
| Leituras no armazenamento (bloco e Data Lake) | | R$ 7,93 |
| Synapse serverless, dados processados | 97 GB | R$ 4,71 |
| Escritas no armazenamento (GRS) | | R$ 3,21 |
| Contêiner (vCPU e memória) | 4,48 h de vCPU | R$ 2,59 |
| Capacidade guardada (GRS) | | R$ 0,59 |
| Orquestração do Synapse e demais | | cerca de R$ 0,42 |

Preços unitários extraídos desses números (Brazil South, camada Hot): geo-replicação **R$ 0,742 por GB gravado**; capacidade guardada em GRS **R$ 0,35 por GB por mês**; serverless cerca de R$ 48 por TB processado; movimentação de dados cerca de R$ 1,34 por hora de DIU.

## Causa do custo de novembro

A conta `stintercronbi` tem redundância **GRS** (trocada de LRS em 05/10/2026, depois de uma pergunta sobre backup do ambiente). No GRS, **cada GB gravado é replicado para a região secundária e cobrado como transferência**. Na decisão de 05/10 o custo do GRS foi estimado só pela capacidade guardada, sem esse item, e a estimativa de custo de 10/09 (R$ 40 a R$ 48 por mês) também não o incluía. Em 02 e 03/11 foram gravados 126 GB (ZIP, TXT descompactados, Parquet, staging, trocas por mês, reversões e gold, em testes e na carga de setembro).

## Histórico da decisão de redundância (LRS para GRS)

- **Criação (05/10/2026):** conta criada como LRS, com soft delete de 7 dias.
- **Pergunta (05/10/2026, por volta das 17:20, horário de Brasília):** o responsável de TI da Intercron perguntou ao responsável do projeto, por mensagem, se o ambiente do Azure tinha algum tipo de backup. A mensagem foi levada ao projeto pelo próprio responsável; o canal em que ela chegou (mensagem ou e-mail) não ficou registrado.
- **Recomendação (05/10/2026, às 17:21):** trocar para GRS, com o argumento de que a diferença de preço era de cerca de US$ 0,03 por GB por mês, ou menos de R$ 4 por mês para os cerca de 21 GB da época. Esse cálculo olhou só a capacidade guardada e não considerou que cada GB gravado no GRS é replicado e cobrado como transferência.
- **Execução (05/10/2026, depois das 17:36):** troca feita no portal (Gerenciamento de dados, Redundância), sem marcar a replicação de prioridade geográfica. O log de atividades do Azure voltou vazio, então a data foi confirmada pelos medidores de custo: em 05/10 já aparecem escritas cobradas como GRS ao lado das escritas LRS do mesmo dia, e a capacidade GRS aparece a partir de 08/10.
- **Resposta dada à Intercron:** soft delete cobre exclusão acidental, o GRS cobre a queda de uma região inteira, e o histórico do IQVIA desde jun/2024 continua disponível na plataforma deles como cópia independente.
- **Troca para LRS (03/11/2026, 11:51 hora de Brasília):** executada por linha de comando (`az storage account update --sku Standard_LRS`) a pedido do responsável do projeto, sem nenhum pipeline ou contêiner em execução. Conferido depois: redundância `Standard_LRS`, região secundária removida, leitura do baseline e das pastas do bronze normal, e consulta da gold no Synapse com o mesmo resultado de antes (4.508.918 linhas em 202609). Para voltar ao GRS: o mesmo comando com `Standard_GRS`, com uma transferência única de cerca de R$ 75 para replicar o que estiver guardado.
- **Reavaliação (03/11/2026):** com a carga completa e os testes, o volume gravado chegou a 126 GB em dois dias e a geo-replicação passou a ser o maior custo do mês. Ver a recomendação de voltar para LRS abaixo.

## Estimativa do mês normal (uma execução do pacote mensal)

Gravação por execução, com os tamanhos do lake em 03/11: ZIP 12,8 GB, TXT 39,1 GB e staging 14,6 GB (**66,5 GB**, sempre gravados), mais, se meses forem publicados, Parquet novo 15,4 GB, cópia de reversão 15,4 GB e gold com staging, publicação e reversão cerca de 6,6 GB (**37,4 GB**). Total entre **66 e 104 GB** por execução. O IQVIA revisa cerca de 1,2% das linhas dos meses em comum, então na prática todo mês tem troca, e o cenário de 104 GB é o esperado.

| Item (por mês) | GRS (hoje) | LRS |
|---|---|---|
| Geo-replicação: 104 GB x R$ 0,742 | R$ 77 (R$ 49 se nada for publicado) | R$ 0 |
| Movimentação de dados no Synapse (cópia e descompactação) | R$ 5 | R$ 5 |
| Serverless e leituras (gold, conferências) | R$ 10 a R$ 20 | R$ 10 a R$ 20 |
| Contêiner | R$ 1 a R$ 3 | R$ 1 a R$ 3 |
| Escritas no armazenamento | R$ 3 | R$ 2 |
| Capacidade guardada, com limpeza de `entrada/` (cerca de 42 GB) | R$ 15 | R$ 8 |
| **Total estimado** | **R$ 110 a R$ 125** | **R$ 26 a R$ 38** |

Ainda não entram: consultas dos usuários e atualizações do Power BI sobre a gold (não medidas) e testes extras.

**Capacidade sem limpeza:** hoje há cerca de 107 GB guardados (ZIP 12,8; TXT 39,1; Parquet do fato 15,4; staging 14,6; reversão do bronze 20,4; gold e reversão da gold 6,3). Se o ZIP e os TXT de cada mês ficarem em `entrada/`, a conta cresce cerca de 52 GB por mês, ou cerca de R$ 18 a mais por mês em GRS, acumulando. A política de retenção de `entrada/`, do staging e da reversão está pendente de decisão (ver diário de 02/11).

## Projeção de novembro

Gasto até 03/11 (R$ 123,74), mais a capacidade guardada nos 27 dias restantes (cerca de 107 GB), mais a execução do pacote de novembro (20 a 29/11, sem a parcela de capacidade):

| Cenário | Execução de novembro | Capacidade restante | Mês fecha em |
|---|---|---|---|
| GRS mantido, sem limpeza | R$ 68 a R$ 108 | cerca de R$ 33 | **cerca de R$ 225 a R$ 265** |
| LRS adotado antes da execução | R$ 18 a R$ 30 | cerca de R$ 17 | **cerca de R$ 160 a R$ 170** |

A previsão linear do Azure (R$ 174,80) não considera a execução de novembro com a gravação de cerca de 100 GB, por isso fica abaixo do cenário GRS. O que já foi cobrado não é revertido. Todas as faixas são estimativas, não garantias: o Azure cobra o que for gravado e consultado.

## Alavancas para reduzir

1. **Trocar a redundância para LRS (FEITO em 03/11/2026).** Zera a geo-replicação e reduz a capacidade em cerca de metade. Perde a cópia em outra região (a proteção contra exclusão continua: soft delete de 7 dias e pasta de reversão). Voltar depois para GRS cobra a replicação única de tudo o que estiver guardado (cerca de 100 GB x R$ 0,742, ou R$ 75). Decisão do responsável do projeto e da Intercron. **Conferido na documentação da Microsoft (03/11/2026):** remover a geo-redundância (GRS para LRS) não tem cobrança; a troca pelo portal não causa indisponibilidade, e contas com namespace hierárquico podem ter uma pausa de menos de 30 segundos; os dados da região secundária são apagados; adicionar geo-redundância de novo cobra uma transferência única. A cobrança extra de 30 dias vale só para contas com leitura na região secundária (RA-GRS), e esta conta é GRS simples. A documentação não exclui contas com Data Lake, mas também não traz uma frase explícita de suporte; fazer a troca com nenhum job rodando e conferir o resultado depois.
   Os R$ 93,69 de novembro já foram cobrados e **continuam no custo do mês**: a troca não devolve nada, só evita que o item se repita.
2. **Política de retenção de `entrada/`:** apagar o ZIP e os TXT depois de processados com sucesso, com prazo definido (o ZIP permanece no FTP do IQVIA; o prazo de retenção do FTP ainda não foi confirmado).
3. **Conta separada em LRS só para a área transitória** (ZIP, TXT e staging, cerca de 66 GB dos 104 GB por execução), mantendo GRS no bronze final e na gold. Corta cerca de R$ 49 por mês de geo-replicação, mas exige mudar datasets e permissões. Alternativa se o LRS geral não for aceito.
4. **Avisos intermediários no orçamento:** hoje só há alertas em R$ 300, R$ 480 e R$ 600; acrescentar R$ 150 e R$ 200 dá aviso antes do teto.

## Regra para testes

Antes de qualquer teste que grave volume no lake ou rode o contêiner, estimar o custo pelos GB que serão gravados (R$ 0,742 por GB no GRS) e informar o responsável do projeto.

## Registro mensal (atualizar no fechamento de cada mês)

| Mês | Custo real | Estimado | Diferença e causa |
|---|---|---|---|
| Out/2026 | R$ 74,62 | | |
| Nov/2026 | (em andamento: R$ 123,74 em 03/11) | R$ 225 a R$ 265 (GRS); R$ 160 a R$ 170 (LRS antes da execução) | |

