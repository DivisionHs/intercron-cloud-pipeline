# SQL do Synapse Serverless (banco `iqvia`)

Scripts do projeto Intercron, na ordem em que rodam. Cada arquivo tem uma função só e roda **inteiro**, com cabeçalho dizendo objetivo, pré-requisitos, se pode rodar de novo e o que esperar. O pool é sempre **Interno** e o banco é sempre **`iqvia`** (conferir o dropdown "Usar o banco de dados" em cada script novo; o Studio volta para o `master`).

Nomes no Synapse Studio: o mesmo do arquivo, sem a extensão, e **Publicar tudo** depois de salvar.

| # | Arquivo | O que faz | Roda de novo? |
|---|---|---|---|
| 00 | `00_criar_database_e_views_iqvia.sql` | Cria o banco `iqvia` e as views do bronze (fatos e dimensões do IQVIA). Já aplicado em 05/10/2026. | Não (já feito) |
| 01 | `01_preparar_gold_iqvia.sql` | Formato Parquet e fonte de dados do container `gold`. | Sim |
| 02 | `02_criar_views_planilhas_manuais_iqvia.sql` | Views dos CSV de lojas por rede e categorias de produto. | Sim |
| 03 | `03_criar_views_dimensoes_gold_iqvia.sql` | Dimensões gold: período, PDV (com rede), produto (com regras) e geografia. | Sim |
| 04 | `04_conferir_dimensoes_gold_iqvia.sql` | Checagem das planilhas e dimensões. Um resultado só. | Sim |
| 05 | `05_dimensionar_periodo_gold_iqvia.sql` | Tamanho de um período no bronze e na gold, antes de gravar. | Sim |
| 06 | `06_carga_gold_periodo_iqvia.sql` | Grava as duas tabelas gold de um período (CETAS). **Script do fluxo mensal.** | **Não**, por período |
| 07 | `07_criar_views_gold_iqvia.sql` | Views que o Power BI lê sobre as pastas da gold. | Sim |
| 08 | `08_conciliar_gold_iqvia.sql` | Prova que a gold fecha com o bronze em cada período de um intervalo (`@de` e `@ate`), uma linha por período. | Sim |
| 09a | `09a_testar_laco_periodos_iqvia.sql` | Testa o laço do 09 sem ler nem gravar dado. | Sim |
| 09 | `09_carga_historica_gold_iqvia.sql` | Laço que grava os períodos anteriores, em lotes. | **Não**, por período |
| 10 | `10_validar_numeros_chave_iqvia.sql` | Mercado, Assifarma e MP por período, para comparar com os cartões do painel antigo. | Sim |
| 11 | `11_top_fornecedores_crescimento_iqvia.sql` | Top 15 fornecedores (laboratório ou fornecedor de marca exclusiva) que mais cresceram: últimos 12 meses contra os 12 anteriores. Só leitura. | Sim |
| 12 | `12_redes_sem_cadastro_iqvia.sql` | Cada combinação bandeira (IQVIA) x rede (bd_LOJAS) com venda do período e a situação (ok, rede sem cadastro, nome diferente, concorrente com rede). Para a Intercron decidir o que é métrica, erro ou desconhecimento. Só leitura. | Sim |
| 13 | `13_produtos_sem_categoria_iqvia.sql` | Os produtos que vendem e não têm categoria na bd_CATEGORIAS, dos que mais vendem para os que menos vendem (padrão: 100 produtos, últimos 12 meses), com laboratório, marca e DS_NEC_1 como pista. Só leitura. | Sim |
| 14 | `14_buscar_produto_iqvia.sql` | Busca um produto na dimensão do IQVIA por pedaço do nome e da marca e devolve o EAN (`CD_EAN`), o FCC e o nome como o IQVIA escreve, com a venda do período para ver qual variante vende. Só leitura. | Sim |
| 15 | `15_vendas_produto_iqvia_todas_colunas.sql` | Para um EAN, todas as colunas do fato de demanda do IQVIA (período, quantidade, PC, PF) ligadas a todas as colunas das dimensões de produto, ponto de venda, geografia, canal, provedor e período. Lê só os períodos informados (padrão: um mês) por causa do custo. Só leitura. | Sim |
| 16 | `16_produtos_do_laboratorio_iqvia.sql` | Lista os produtos de um laboratório (padrão: ASSIFARMA) na dimensão do IQVIA, só com `CD_EAN`, `DS_PRODUTO_LONGO`, `DS_MARCA`, `DS_LABORATORIO`, `CATEGORIA` (bd_CATEGORIAS) e `DS_NEC_3`. Lê só a dimensão (barato). Só leitura. | Sim |
| 17 | `17_dimensionar_modelo_powerbi_iqvia.sql` | Mede o tamanho do modelo do Power BI antes de construí-lo: (1) linhas da gold por período (24 meses) e (2) para um período, as linhas de cada grão candidato da tabela de fatos (com e sem produto, com e sem região intermediária). Só leitura. | Sim |
| 18 | `18_acesso_identidade_job_iqvia.sql` | Acesso da identidade do job mensal (contêiner) ao banco `iqvia`: login e usuário, leitura, criar tabelas externas, `ALTER ANY EXTERNAL DATA SOURCE` e `FILE FORMAT`. Rodado por um administrador (a automação não concede permissões). | Sim |
| 19 | `19_mercado_mat_por_produto_bandeira_iqvia.sql` | Extrai o MAT (12 meses móveis) de valor (`RS_PC`) e volume (`QT_UNIDADE`) por bandeira e produto, do mês final contra o mesmo mês do ano anterior (aba QUERY da planilha Mercado_MAT). Troca só `@fim` (AAAAMM); os nomes das colunas de MAT seguem o mês. Só leitura. | Sim |
| 20 | `20_mercado_ytd_por_produto_bandeira_iqvia.sql` | Extrai o acumulado do ano (YTD) de unidades e valor (`RS_PC`, "Real CPP") por bandeira e produto, do mês final contra o mesmo acumulado do ano anterior, com EAN, produto, setor NEC aberto e laboratório. Troca só `@fim` (AAAAMM). Só leitura. | Sim |
| 21 | `21_valores_referencia_painel_iqvia.sql` | Mercado, rede Assifarma e marca própria por período (R$ `RS_PC` e unidades `QT_UNIDADE`), uma linha por período (padrão 202409 a 202609), para conferir os cartões do painel novo. Troca só o `BETWEEN`. Resultado e tabelas em `documentacao/processo-novo/painel-iqvia-valores-de-referencia.md`. Só leitura. | Sim |

## Fluxo da primeira montagem

`01` → `02` → `03` → `04` → `05` → `06` (um período) → `07` → `08`. Só com o `08` fechando (bronze = gold) roda o `09`, em lotes de 3 a 5 períodos.

## Fluxo mensal (mês novo)

> Desde 02/11/2026 o fluxo mensal é automático (pipeline do Synapse e job no contêiner): o `06` deu lugar ao `37` (gold em staging, com conferência) e ao `38` (troca por mês com reversão), em `../robo/`. O texto abaixo vale para execução manual.

Depois que o bronze receber o mês novo: trocar `@periodo` no `06`, rodar, e rodar o `08` com o mesmo período. As views do `07` já enxergam o período novo.

## Pré-requisitos de ambiente

- Container `gold` na conta `stintercronbi`.
- Papel **Storage Blob Data Contributor** no usuário que roda o `06` e o `09`.
- CSV em `bronze/iqvia/manuais/`: `bd_lojas.csv` (CNPJ;BANDEIRA) e `bd_categorias.csv` (CD_FCC;CATEGORIA;FORNECEDOR_MARCA_EXCLUSIVA;TIPO_FRALDA), gerados das planilhas da Intercron em `Bases Compartilhadas\para_data_lake\`.

## O que a gold contém e por quê

Derivada do raio-x do painel Desempenho IQVIA, não desenhada ao contrário. Ver a nota do vault `01-Projetos/Intercron/Raio-x-Desempenho-IQVIA-para-camada-gold.md`.

- `vendas_mensal`: mês × produto × região intermediária × área trabalhada × rede × bandeira, com `QT_UNIDADE` e `RS_PC`. Em ago/2026 são 4,5 milhões de linhas por mês (no nível de brick seriam 25 milhões, só 27% menos que o bronze). O brick fica fora; se o formulário mostrar que é necessário, entra em uma tabela própria.
- `vendas_loja_mensal`: mês × loja × produto × geografia, só lojas da rede. Existe porque as contagens de lojas não somam.
- Rankings (`TOPN`, `RANKX`) continuam no Power BI.

## Avisos

- O editor do Studio sublinha `CREATE OR ALTER VIEW` em vermelho. É só o verificador de sintaxe; o motor aceita.
- Os CETAS não sobrescrevem. Para refazer um período, apague as duas pastas `ID_PERIODO=AAAAMM` no `gold` e rode de novo.
- O `06`, o `05`, o `08` e o `09` usam SQL dinâmico (`EXEC`) e o `09` usa um laço `WHILE`. Se o Studio recusar algum deles, o fallback é rodar o `06` uma vez por período.

## Histórico

- 13/10/2026: o script único `01_criar_gold_e_views_iqvia.sql`, a correção `01a_...` e o `02_carga_historica_...` com 24 blocos copiados foram substituídos por esta sequência de arquivos pequenos, cada um com uma função.

- 13/10/2026: a gold `vendas_mensal` passou do nível de brick para região intermediária (de 25 para 4,5 milhões de linhas por mês). Scripts 05, 06, 07 e 09 ajustados; o 202608 foi regravado.

- 13/10/2026: o bronze tem 24 meses (202409 a 202608), e não 25; o histórico do 09 vai de 202409 a 202607 (23 períodos), com o 202608 feito pelo 06.
