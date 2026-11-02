# Como o fluxo de dados era feito antes

> Documentação técnica do estado do fluxo de dados da Intercron antes do projeto Nexus. Serve de justificativa concreta para cada decisão de arquitetura tomada na solução nova (ver `processo-novo/solucao-contratada.md`). A subpasta `DESEMPENHO IQVIA/` contém extração técnica própria de um `.pbix` antigo e não foi alterada por esta documentação.

## Arquitetura antiga, por fonte de dado

### IQVIA (base de mercado farmacêutico)

- Entrega mensal pelo portal da IQVIA como um ZIP multi-parte clássico: 5 arquivos `.z01` a `.z05` (~2GB cada) mais um `.zip` final com o índice, somando cerca de 12GB compactados e ~38GB descompactados. A extração exige 7-Zip (ou lib equivalente), já que o `zipfile` padrão do Python não lê split-zip nativamente.
- Conteúdo: 6 tabelas dimensão (Canal, Provedor, Período, PDV, Produto, Geografia) e 2 tabelas fato (Demanda, com cerca de 800 milhões de linhas, e Contagem de PDV), em arquivos TXT/CSV com `;` como separador e **encoding CP1252** (não UTF-8).
- A tabela fato cobre sempre os últimos 24 meses em janela móvel: a cada entrega mensal o mês mais antigo sai da janela, e historicamente esse dado não era preservado quando caía fora.
- Processamento: tudo rodava numa **máquina física de um único colaborador**, sem redundância. O pipeline era inteiramente "vibe-coded" com IA (o próprio responsável pedia a um assistente de IA generativa um script Python e não entendia o funcionamento de ponta a ponta): o TXT da tabela fato era convertido para Parquet e guardado num banco **DuckDB local**, conectado ao Power BI via DSN ODBC. As dimensões eram importadas direto via TXT/CSV, sem conversão.
- O "ambiente Azure" vinculado à conta desse colaborador nunca foi de fato usado pelo pipeline do IQVIA, que era 100% local, o que gerou confusão real durante a investigação sobre o que estava provisionado ali e se era realmente necessário.

### Sell-in e Royalties (via XML)

- Dado chega via XMLs de nota fiscal soltos, recebidos num e-mail dedicado, tratados manualmente em Excel/Power Query.
- Volume real: cerca de 3.979 notas fiscais por mês. Produto identificado por EAN/GTIN, com uma "base de sortimento" de mais de 1.000 cadastros ativos, validada periodicamente.
- Sem auditabilidade: não havia tratamento automático de nota cancelada, devolução ou bonificação, e as regras de cálculo de royalty variam por fornecedor (não existe uma fórmula única). O processo manual em Excel consumia cerca de 10 dias por ciclo, cerca de 1 hora de trabalho por dia.
- A fórmula real de cálculo de royalty nunca foi documentada de forma independente: estava presa dentro do Power BI antigo e da experiência de quem saiu, a ponto de nem a própria Intercron saber dizer com certeza como era calculada.

### Sell-out

- Vem semanalmente de 10 redes farmacêuticas do grupo ASSIFARMA, mais de 1.250 lojas, com granularidade de SKU, loja, rede, região e período.
- Já relativamente padronizado entre os fornecedores (menos risco de reconciliação do que se temia inicialmente), também tratado via Excel/Power Query.

### Painéis Power BI

- Os visuais eram construídos em **HTML gerado por IA**, não com os visuais nativos do Power BI. Isso significa que o motor de renderização e cache nativo do Power BI não era usado: tudo era recalculado do zero a cada interação, gerando lentidão e travamentos.
- Consequência direta: só quem gerou aquele HTML específico conseguia dar manutenção nele, reproduzindo a mesma "síndrome do dono do código" vista no pipeline do IQVIA, agora na camada de visualização.
- Muitos painéis existiam, mas poucos eram de fato usados pelos times internos.
- Auditoria feita sobre o painel "DESEMPENHO IQVIA" (220 medidas DAX, cruzadas contra 332 visuais do relatório) encontrou: 55 medidas usadas diretamente em algum visual, 97 sem uso direto mas usadas como base de cálculo de outra medida (precisam ser mantidas), e **68 sem uso detectado em lugar nenhum**, quase um terço do modelo inteiro. Um padrão recorrente eram medidas com nome terminando em "_" (cópias de rascunho nunca removidas), quase todas órfãs.
- Vários relatórios legados (Super Dia D, Projetos, Campanha de Vendas, Acompanhamento Semanal) eram relatórios "thin", de conexão ao vivo, sem nenhum Power Query local: a engenharia de dados real vivia inteiramente dentro do dataset já publicado no workspace do Power BI Service, não no arquivo `.pbix` em si. Isso dificultava qualquer auditoria feita só a partir do arquivo local.
- Limite de licenciamento: publicar o modelo do IQVIA (mais de 800 milhões de linhas) numa capacidade Shared/Pro comum gerava o erro `ModelSizeExceedsSharedCapacityLimit`. Só Premium por Usuário (PPU) ou capacidade Premium/Fabric resolvem esse limite.

## Dores reais encontradas na investigação

Estas são as dores concretas, confirmadas por inspeção direta durante o projeto, que justificam a arquitetura nova:

1. **Painel corrompido sem backup em lugar nenhum.** O painel "Desempenho Redes", herdado do colaborador que saiu, não abria (corrompido ou excluído) e não havia cópia recuperável em nenhuma pasta de backup acessível. (Mais tarde encontrou-se um outro arquivo, com nome diferente, que cobria a mesma necessidade, mas o arquivo original de fato se perdeu de forma definitiva, sem nunca ter existido backup real.)

2. **Fontes de dado vinculadas à conta pessoal de um ex-funcionário.** Boa parte das planilhas que alimentavam os painéis legados estava hospedada no OneDrive **pessoal** do colaborador que saiu da empresa, não numa conta corporativa. Isso representa risco real de perda de acesso, já que a política padrão da Microsoft costuma desativar/excluir contas de ex-funcionário cerca de 30 dias após o desligamento, salvo extensão pelo TI. Essa é a mesma causa raiz da perda do painel "Desempenho Redes".

3. **Senha de banco de dados exposta em texto puro.** Dentro da própria estrutura de arquivos vinculada à conta do ex-colaborador havia um arquivo de texto solto contendo, no nome, a senha de um banco de dados em claro, sem qualquer proteção.

4. **Bases alimentadas manualmente, sem padrão, por times diferentes.** Várias planilhas de origem (usadas pelos painéis Acompanhamento Semanal, Desempenho das Redes e Projetos) eram preenchidas manualmente por equipes diferentes da Intercron, sem padrão de colunas, tipos ou valores. Isso gerava retrabalho recorrente a cada ciclo de atualização, confirmado na prática quando a reativação desses painéis tomou bem mais tempo do que o esperado.

5. **Bug de dado causado por configuração escondida, não por erro de cálculo.** Um painel ("Análise Mercado") parou de mostrar o mês de julho; a causa raiz não era um problema de dado nem de fórmula DAX, mas um filtro fixo manual (slicer oculto) deixado dentro do JSON do próprio visual, sem lógica dinâmica nenhuma.

6. **Conhecimento zero da própria Intercron sobre o que existia de fato nos dados e nos painéis.** Houve pelo menos um caso confirmado em que a equipe da Intercron jurava que determinada base estava presente no Power BI, quando na prática nunca esteve. A regra de trabalho adotada a partir disso foi nunca tratar afirmação de segunda mão sobre "o que existe hoje no sistema" como fato, sem inspeção direta.

7. **Dependência total de uma única máquina física, sem documentação, para processar o maior volume de dado do projeto.** O arquivo do IQVIA (30 a 38GB, mais de 800 milhões de linhas) só podia ser processado na máquina daquele colaborador específico, sem redundância, sem automação e sem qualquer registro formal de como o processo funcionava.

8. **Reconhecimento formal, pela própria Intercron, de que grande parte do suporte dado no início do projeto nunca esteve no escopo contratado.** Isso confirma, por fonte da própria contratante, o tamanho real do buraco deixado pela saída do colaborador anterior: mesmo resgatar o que já existia (acessos, arquivos, painéis antigos) exigiu trabalho extra, fora de qualquer escopo formalizado.
