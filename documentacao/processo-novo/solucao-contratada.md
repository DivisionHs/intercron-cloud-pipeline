# Solução contratada: arquitetura e escopo assinado

> Referência de "o que foi prometido e assinado" com a Intercron, para consultar durante o desenvolvimento do pipeline novo. Contexto de como o projeto surgiu está em `documentacao/origem-e-contexto.md`; diagnóstico das dores do processo antigo está em `processo-antigo/como-era-feito.md`.

## Arquitetura técnica

- **Provedor:** Microsoft Azure, região **Brazil South** (decisão deliberada de não migrar para East US mesmo sendo mais barata: o custo técnico total do projeto é baixo o suficiente para a diferença regional não importar, e a troca reabriria o processo de liberação de acesso junto ao TI terceirizado, que já tinha travado o projeto por semanas).
- **Armazenamento:** Azure Data Lake Storage Gen2 (Storage Account `stintercronbi`, com namespace hierárquico habilitado), redundância LRS desde 03/11/2026 (era GRS desde 05/10/2026; trocada por custo, porque no GRS cada GB gravado é cobrado como transferência de replicação). Proteção: soft delete de 7 dias para exclusão acidental, pasta de reversão para erro de carga e pacotes originais disponíveis no IQVIA para refazer os dados; não há cópia em outra região.
- **Processamento/consulta:** Azure Synapse Analytics, pool **Serverless SQL** (pay-per-query, sem capacidade reservada), que também cobre orquestração nativa sem precisar de um Data Factory separado.
- **Camadas (Medallion Architecture) via views SQL:**
  - **Bronze:** dado bruto convertido para Parquet, particionado por `ID_PERIODO` em estrutura de pasta Hive (padrão usado pelo próprio Synapse Serverless para "partition pruning" nativo).
  - **Silver:** views sobre o bronze, com as correções de schema necessárias (campos de chave como texto, para não perder zero à esquerda; `FLOAT` em vez de `DECIMAL` nos campos de preço, por limitação do Synapse Serverless lendo Parquet; reconstituição do `ID_PERIODO` via `filepath()`, já que o valor migra para o nome da pasta depois do particionamento).
  - **Gold:** tabelas materializadas via `CREATE EXTERNAL TABLE AS SELECT` (CETAS), usadas para resumos agregados (ex.: visão mensal) que evitam ter que ler a tabela fato inteira em consultas de alto nível.
- **Visualização:** Power BI, com licença **Premium por Usuário (PPU)** já confirmada e em uso pela Intercron, necessária para suportar o volume de linhas do IQVIA sem o limite de capacidade Shared/Pro.
- **IQVIA, decisão final sobre a entrega:** o plano original previa receber os dados automaticamente via **Azure Data Share**. Essa opção foi investigada a fundo (formato Parquet, particionamento por mês, schema, snapshot automático) e **confirmada como definitivamente inviável**: nenhuma das 12 redes da Intercron tem sistema em nuvem integrado, então não há como a IQVIA alimentar um Data Share. A solução definitiva é um **pipeline próprio** (download manual/semiautomático do portal, descompactação do ZIP multi-parte, conversão para Parquet particionado), amparado pela cláusula 2.1 do contrato, que prevê explicitamente "pipeline próprio ou solução tecnicamente equivalente previamente aprovada". O cronograma original (Semanas 2 e 3 da Fase 1) foi mantido mesmo com esse esforço de engenharia adicional.
- **Sem gateway de rede:** com Synapse Serverless e Data Lake Gen2 acessíveis publicamente (protegidos por Azure AD e firewall), o Power BI Service conecta direto na nuvem, sem necessidade de VNet, private endpoint ou gateway.
- **Custo de infraestrutura:** estimativa validada via API oficial de preços da Microsoft, entre aproximadamente R$40,64 e R$47,88 por mês em regime permanente, bem abaixo do teto de R$600/mês acordado com a Intercron. O teto tem alertas de orçamento configurados em 50%, 80% e 100%, sem bloqueio automático de consumo (próprio de assinatura corporativa pay-as-you-go); se o consumo passar de 80%, o financeiro da Intercron é avisado formalmente antes de qualquer decisão.

## Escopo contratual

- **Fase 1:** reconstrução do fluxo de IQVIA, Sell-in e Sell-out (mais dimensões relacionadas).
- **Fase 2:** XMLs de nota fiscal e cálculo de Royalties, com auditabilidade (notas canceladas e bonificações tratadas corretamente).
- **Combo (Fases 1+2): R$11.900**, pago em 3 parcelas de R$3.966,67 (atreladas a início do projeto, homologação e entrega final), cronograma de **5 a 7 semanas**.
- **Critério de homologação (libera as parcelas):**
  - Fase 1: pipeline Azure extraindo dados automaticamente, Data Warehouse (camadas Bronze/Silver/Gold) populado com a base histórica, e relatórios Power BI validados batendo com as planilhas antigas.
  - Fase 2: leitura automática da caixa de e-mail de XMLs funcionando, e painel de auditoria batendo 100% com vendas líquidas e devoluções.
- Reconstrução dos 5 painéis legados (Super Dia D, Projetos, Desempenho das Redes, Campanha de Vendas, Acompanhamento Semanal) e o diagnóstico/reativação feitos entre setembro e outubro de 2026 ficaram **fora** do escopo original do Combo, reconhecidos por escrito pela própria Intercron, e foram cobrados separadamente até serem absorvidos pela primeira competência do retainer.

## Retainer mensal

- **Valor:** R$9.000,00 por mês, mês a mês, cobrando por **competência vencida** (a nota de um mês só é emitida no fim desse mês, sempre acompanhada do relatório de atividades exigido por contrato; sem esse relatório, o prazo de pagamento nem começa a contar).
- **Capacidade:** 15 horas semanais de capacidade dedicada à Intercron, distribuídas de forma flexível ao longo da semana conforme prioridade (mais horas num dia de sprint, menos num dia de rotina).
- **O que cobre:** manutenção e checagem das bases antes de cada atualização programada, monitoramento dos agendamentos de atualização (corrigindo ciclos que falharem), reunião semanal de alinhamento (registro de prioridades e entregas em board/planilha compartilhada, não só verbal), e pedidos pontuais de porte moderado (ex.: ajuste em medida DAX ou visual já existente, correção de erro de dado em produção, nova view SQL simples sobre base já conectada, reexecução de atualização que falhou, pequeno filtro ou coluna nova).
- **SLA:** falha crítica (painel fora do ar, dado errado publicado em produção) recebe resposta e início de tratamento no mesmo dia útil. Ajuste ou pedido pontual moderado é atendido dentro do ciclo semanal corrente ou no seguinte, por ordem de prioridade.
- **Cláusula 2.6.4 (escopo maior dentro do retainer):** qualquer iniciativa de maior porte (nova fonte de dado, painel novo do zero, reestruturação grande de um painel existente, novo pipeline ou container de infraestrutura) **continua dentro do valor fixo de R$9.000/mês**, sem cobrança adicional. O que muda é só o ritmo de execução: sprint estruturada, cronograma próprio apresentado com antecedência, e as atividades recorrentes do retainer ficam temporariamente em segundo plano enquanto esse escopo maior é entregue, por prioridade combinada com a Intercron. Importante para o dia a dia do desenvolvimento: um pedido grande da Intercron não é motivo automático de orçamento novo, é motivo de replanejar a sprint.
- **Cláusula 4.4 (gatilho de cobrança do retainer):** a cobrança do retainer começa no **início efetivo da execução das atividades do escopo do retainer**, registrado por escrito, podendo ser anterior ao aceite final das Fases 1 e 2 do Combo, vedada cobrança retroativa. Isso evita que o financeiro da Intercron possa reter o pagamento do retainer até o fim do projeto principal inteiro, mesmo com o trabalho do retainer já sendo entregue mês a mês.
- **Cláusula 7/15 (garantia):** garantia de 90 dias pós-homologação de cada fase do Combo é preservada; o retainer é o instrumento que formaliza a continuidade e a sustentação depois dessa garantia.
- **Prazo mínimo de permanência:** hoje não existe. O retainer é mês a mês, cancelável com 15 dias de aviso prévio e sem multa (cláusulas 4.4.4 e 16.3). A proposta de um prazo mínimo (3 a 6 meses) foi deliberadamente adiada para ser retomada em janeiro de 2027, usando o histórico de entregas de outubro/2026 a janeiro/2027 como argumento.

## Outros pontos contratuais relevantes para o dia a dia

- **Cláusula 13 (limitação de responsabilidade):** teto de responsabilidade igual ao valor do contrato (R$11.900) para danos diretos e erro técnico ordinário. As exceções da cláusula 13.2 (quebra de confidencialidade, violação de LGPD, dolo ou culpa grave, propriedade intelectual de terceiros) ficam **sem teto**, por serem casos graves.
- **Cláusula 9.10 (uso em portfólio, antiga 9.3):** qualquer menção pública ao projeto (LinkedIn, site, case) exige autorização **específica** por uso (ferramenta, finalidade, dados, destinatários e condições de retenção), não uma autorização genérica única.
- **Cláusula 12:** documentação técnica completa prevista contratualmente, garantindo que nunca há retenção de acesso ou conhecimento por parte da consultoria (ponto que também justifica a existência desta própria pasta de documentação).
- **Cláusula 18 (Foro):** Comarca de São Paulo.
- **Assinatura:** contrato unificado ("Contrato de Prestação de Serviços de BI, Automação e Engenharia de Dados"), assinado eletronicamente via plataforma Contraktor, considerado celebrado na data da última assinatura, **09/10/2026**. Assinado por Davi Henrick Souza de Jesus (Nexus, como representante legal, na forma do Contrato Social, sem necessidade de certificado digital A1/e-CNPJ) e pela Intercron (Pamella Dias e Neilton Neves dos Santos, Presidente).

## Infraestrutura já provisionada (status em 09/10/2026)

- Grupo de recursos dedicado `rg-intercron-bi`, Brazil South, com a conta `power.bi@intercron.com.br` como Owner.
- Storage Account `stintercronbi` com Data Lake Gen2 habilitado, container `bronze` criado e populado com os dados do IQVIA já convertidos (dimensões e os dois fatos, particionados por `ID_PERIODO`).
- Synapse workspace `synapse-intercron-bi`, pool Serverless, banco lógico `iqvia`, com as views de camada silver já criadas e corrigidas (schema de chaves como texto, tipos de preço, relacionamento `ID_GEOGRAFIA_RPE` ↔ `ID_BRICK_RPE` documentado para criação manual no Power BI).
- Power BI já conectado ao Synapse Serverless e validado com parte das tabelas; camada gold (CETAS) desenhada mas ainda não totalmente implementada, pendente para acelerar consultas agregadas sem filtro.
- Scripts Python de conversão/particionamento do IQVIA e de upload para o Data Lake já existem e foram testados, incluindo os dois cenários alternativos (arquivo único ou já particionado) preparados para uma eventual entrega futura via Data Share que hoje está descartada.

## Atualização de 02/11/2026: pipeline mensal automatizado (detalhe em `diario/2026-11-02.md`)

- **Entrega do IQVIA:** FTP (ZIP único, mesmo conteúdo do portal). O Synapse copia o ZIP para o Data Lake (cerca de 46 min) e o descompacta (cerca de 9 min) com a atividade Copiar dados (ZipDeflate, ZIP64).
- **Processamento:** um contêiner sob demanda (Azure Container Instances, 4 vCPU e 12 GB, cobrança só enquanto roda, cerca de R$ 2,31 por hora) com identidade gerenciada converte o TXT em Parquet por mês com DuckDB (cerca de 10 min), compara com o banco por impressão digital do conteúdo, mescla as dimensões com o histórico, publica no bronze e refaz a gold em staging, trocando por mês com pasta de reversão. Cadeia de setembro, sem o Power BI: cerca de 73 min.
- **Regra de dados:** todo mês chega um pacote com 24 meses (o último mês fechado mais 23); entra 1 mês e sai 1. O banco **acumula o histórico**: mês alterado é trocado inteiro, mês igual não é tocado, mês que saiu da janela nunca é excluído; dimensões mescladas por chave.
- **Orquestração:** `pl_mensal_iqvia` (gatilho mensal, dias 20 a 29, 06:00), `pl_pacote_iqvia` e `pl_pacote_iqvia_processar` no Synapse; marcador de mês processado no lake; falha do job derruba o pipeline.
- **Custo:** dentro do teto de R$ 600/mês acordado; o custo mensal real será medido e informado à Intercron.
- **Estado em 02/11/2026:** setembro/2026 publicado e conferido (25 meses, bronze e gold com diferença zero); teste completo da automação em andamento.
