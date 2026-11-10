# Painel IQVIA (projeto PBIP)

Primeiro painel montado como **projeto Power BI (PBIP)**: tudo em arquivos de texto (modelo em TMDL, relatório em PBIR), versionável no Git e editável sem abrir o Desktop. Criado em 04/11/2026 a partir do modelo publicado `teste iqvia`, que **não foi alterado** (nem o arquivo `pipeline/teste iqvia.pbix`, que continua intacto).

## Como abrir

1. No Power BI Desktop: **Arquivo, Abrir relatório, Procurar**, escolher `Painel-IQVIA.pbip`.
2. Se o Desktop recusar, ativar em **Opções, Recursos em versão prévia**: "Opção de salvar como Projeto do Power BI (.pbip)" e "Armazenar relatórios usando o formato de metadados aprimorado (PBIR)". Reiniciar.
3. Entrar com a conta `power.bi@intercron.com.br` se pedir (fonte: Synapse serverless, banco `iqvia`).
4. **Atualizar os dados** (o projeto não guarda dados; leva cerca de 17 min).

## O que tem

- **Modelo:** as 5 views da gold (`vw_gold_vendas_mensal`, `vw_gold_dim_periodo`, `vw_gold_dim_produto`, `vw_gold_dim_geografia`, `vw_gold_vendas_loja_mensal`), a tabela do seletor `Tab_Medidas` (R$ ou unidades) e a tabela `Medidas` com 44 medidas em pastas:
  1 Base, 2 Valor selecionado, 3 Comparativos, 4 Participação, 5 Sem receita (S/RX), 6 Lojas.
- **Páginas:** "Visão geral" (período, valor, rede; Mercado, Rede Assifarma e Marca Própria com variação contra mês e ano anterior; participações e diferença em p.p.; lojas) e "Evolução mensal" (3 gráficos de linha).
- `DS_MES_ANO` passou a ordenar por `DT_PERIODO` (os meses aparecem em ordem cronológica).

## Regras (replicam o DESEMPENHO IQVIA)

- **Mercado** ignora os filtros de rede e bandeira (`ALL`). **Rede Assifarma** = bandeira diferente de "Concorrentes". **Marca própria** = laboratório ASSIFARMA dentro da rede.
- **Share Assifarma** = rede ÷ mercado. **Share MP** = marca própria ÷ rede. **Share MP S/RX** = marca própria ÷ rede sem RX (corte só no denominador).
- Seletor padrão: R$ (`RS_PC`). Unidades: `QT_UNIDADE`.
- **Mudança em relação ao painel antigo:** mês anterior e ano anterior usam `EDATE` sobre `DT_PERIODO` (com `TREATAS`), em vez de `DATEADD` e `SAMEPERIODLASTYEAR`. Essas funções devolvem vazio neste modelo porque `DT_PERIODO` é mensal e não há tabela de datas contínua. A versão nova funciona com um ou vários meses selecionados.

## Como foi testado

- **Medidas:** consultas DAX no modelo publicado, setembro/2026 contra a nota `documentacao/processo-novo/painel-iqvia-valores-de-referencia.md`. Mercado -2,85% e +6,83%; rede -4,64% e +10,80%; marca própria -5,26% e +11,00%; share rede 3,86% e share MP 6,97%. Em R$ e em unidades.
- **Relatório:** os 42 arquivos JSON validam nos esquemas oficiais (visual 2.13.0, página 2.1.0, relatório 3.3.0).
- **Modelo:** o serviço do Power BI aceitou a definição TMDL completa (modelo temporário, depois apagado).
- **Não testado:** a abertura no Desktop e o visual das páginas (não há Desktop utilizável por linha de comando aqui). **Ajustes de layout saem da primeira abertura.**

## Decisões em aberto (reunião de segunda, 09/11)

24 ou 25 meses no modelo (hoje carrega todos os 25 da gold), o que o cartão do mercado mostra com rede selecionada, regra do CROQUES, corte S/RX no numerador, formato para a diretoria.

## Ferramentas

Em `../ferramentas/`: teste das medidas por DAX, validação dos JSON e validação do TMDL no serviço. Reutilizáveis para os outros painéis.

## Atualização de 04/11/2026 (noite): páginas do wireframe v0

- **Correção:** os cartões da página "Visão geral" apareciam vazios porque o tamanho da fonte estava gravado como texto (`'32D'`) em vez de número (`32D`). Corrigido nos 25 cartões.
- **Páginas acrescentadas** (as duas primeiras ficam como estavam, para comparação): "1. Visão geral (wireframe)", "2. Mercado", "3. Produtos e oportunidades", "4. Redes e marca exclusiva" e "5. Lojas". 15 medidas novas (total de 57), mais a tabela `Tab_Comparativo` (gráfico do índice).
- **Controles das páginas novas:** acumulado do ano (`DS_YTD`), mês (`DS_MES_ANO`, padrão Set/26), 12 meses móveis (`DS_MAT`) e Valor (R$ ou unidades), sincronizados entre as páginas. Use **um seletor de período por vez**. Com "acumulado do ano" ou "12 meses móveis", o "mês anterior" é o mesmo período deslocado um mês (a comparação que faz sentido ali é contra o ano anterior). Os 8 filtros do wireframe estão na página 1 (lista suspensa, sem painel recolhível).
- **Testado por DAX (setembro/2026):** participações por rede somam 100%; índice 106,83 / 110,80 / 111,00; acumulado do ano +10,07% (mercado), +14,13% (rede) e +18,13% (marca própria); produtos MP com venda 1.238; lojas 1.255; oportunidades abertas 5.402 (3 s; a primeira versão levava 32 s).
- **Limites conhecidos:** a página 5 não tem top lojas por bandeira nem SKU em lojas sem venda (o modelo não tem a dimensão de lojas, `vw_gold_dim_pdv`); a rede "CONCORRENTES" aparece como opção no filtro Rede; o Pareto e as oportunidades são pesados em períodos longos (conferir tempo no Desktop); a primeira abertura pode pedir "Atualizar" por causa da tabela calculada nova.
- **Não conferido visualmente:** nenhuma das páginas novas foi aberta no Desktop.

## Correção da página 1 (04/11/2026, noite, 2ª passada)

- **Cartões:** cada bloco da página "1. Visão geral (wireframe)" virou um cartão só (título, valor grande e duas linhas de variação), como no wireframe. As linhas têm seta (▲ alta, ▼ queda) e cor (verde, vermelho, cinza), vindas de medidas de texto e de cor (pasta "12 Setas e cores", 20 medidas). Os três totais (Mercado, Rede Assifarma, Marca Própria) têm formato dinâmico: "R$" quando o seletor está em R$ e sem "R$" em unidades.
- **Corrigido:** valores cortados nos cartões pequenos, cartões de p.p. sem valor (título quebrava), subtítulos automáticos dos gráficos (agora ocultos).
- **Canto inferior direito:** gráfico "Oportunidades por rede" (produtos da marca própria que cada rede não vende; a soma das redes dá 5.402, igual ao total), cartão do total e botão para a página 3.
- **Validado:** setas, cores e oportunidades por rede por DAX (setembro: ▼ -2,85% mês e ▲ +6,83% ano no mercado, por exemplo); 128 JSON válidos; o serviço aceitou o TMDL (a primeira tentativa falhou por ordem das propriedades do formato dinâmico, corrigida antes de aplicar). Não conferido visualmente no Desktop.
- **Esclarecimento do Davi:** o wireframe v0 cobre só as páginas 1 e 3; as páginas 2, 4 e 5 foram esboço e interpretação minha, a decidir (manter, simplificar ou tirar). Correção uma página por vez.

## Decisão de 04/11/2026 (noite): sem MCP do Power BI neste projeto

- **Pedido do Davi:** não usar o MCP do Power BI (`powerbi-modeling`); manter o fluxo anterior, com edição dos arquivos do projeto (TMDL e PBIR) e as ferramentas de `../ferramentas/`.
- **Motivo:** o MCP só altera o modelo (tabelas, medidas, DAX). Posição de cartões, bordas e filtros dos gráficos são do relatório e só mudam pelos arquivos, com o Desktop fechado. Os ajustes pendentes da página 1 são todos desse tipo, então o MCP não simplificou o fluxo. Palavras do Davi: "prefiro do jeito antigo".
- **Registro completo:** nota `01-Projetos/Intercron/Diario-2026-11-04.md` do vault Obsidian.

## Ajustes da página 1 (04/11/2026, noite, 3ª passada)

- **O ajuste manual do Davi nos três últimos blocos não chegou aos arquivos:** o Desktop regravou os 44 arquivos da página às 21:17, mas sem mudança de conteúdo (a única diferença para o commit `3e92d72` era o fim de linha). A geometria foi reconstruída a partir do print dele: linhas de variação com centros 39 px distantes, ou seja, cartões de 38 px de altura (antes 34, que cortavam o texto) em y=272 e y=311; cartão principal com altura 107 para não sobrepor. Aplicado nos cinco blocos.
- **Também aplicado:** filtro no gráfico "Participação por rede" para sumir a barra "(Em branco)" (vendas sem rede informada, 0,10% da Assifarma, dado real, só deixa de aparecer no gráfico); caixa do título sem borda; os 8 filtros com altura 72 (o rótulo "Marca" ficava cortado).
- **Script:** `paineis/ferramentas/ajustar_pagina1.py` (edita no lugar, Desktop fechado). Validado: 128 JSON. Não conferido visualmente.
- **MCP:** o Davi decidiu em 04/11 seguir sem o MCP do Power BI ("prefiro do jeito antigo"); o servidor continua registrado no Claude Code, sem uso.


## Geometria final da página 1 (04/11/2026, 21h30)

Ajustada à mão pelo Davi no Desktop e lida dos arquivos salvos: cartões de variação "vs mês anterior" em y=260,1 e altura 50,5; "vs ano anterior" em y=310,5 e altura 45,3; cartão do valor com altura 107; os cinco blocos iguais. O `ajustar_pagina1.py` já usa esses valores. Resumo do dia e pendências: diário de 04/11 (`documentacao/diario/2026-11-04.md`), seção "Fechamento do dia".

## Página 3 refeita no layout do wireframe (06/11/2026)

- **Layout (wireframe v0, slide 4):** cabeçalho igual ao da página 1 (título, acumulado do ano, mês, 12 meses móveis, R$ ou unidades, mais o botão "← Página 1") e os 8 filtros em linha; três cartões (produtos da marca própria com venda, lojas com venda, oportunidades abertas); **Pareto 80/20** à esquerda e **matriz produto x rede** à direita, com uma legenda embaixo de cada. Script: `../ferramentas/refazer_pagina3.py` (mantém o identificador da página, então o botão da página 1 continua apontando para ela).
- **Pareto:** 30 maiores produtos da marca própria (colunas) e % acumulado (linha). A cor de cada coluna vem da medida `Pareto cor MP` (azul escuro até os 80% acumulados, claro depois). **Descoberta no teste:** em setembro/26, 272 dos 1.238 produtos (22%) somam 80% da marca própria; os 30 maiores chegam a só 27,5%, ou seja, **todos os 30 ficam em azul escuro** no período padrão (o destaque só muda quando os filtros estreitam a base). Por isso há uma linha-resumo calculada sobre **todos** os produtos (`Pareto resumo MP`: "272 de 1.238 produtos (22%) somam 80% da marca própria"; acumulado do ano 281 de 1.360, 12 meses 283 de 1.410). Decisão para a reunião: manter o gráfico dos 30 maiores com esse resumo, ou mostrar outra visão (faixas de 10% do portfólio).
- **Matriz:** os 30 maiores produtos nas linhas, as redes nas colunas, sem "CONCORRENTES" e sem rede em branco (filtro do visual). Célula azul escuro (1) = a rede vende o produto; azul claro (0) = oportunidade. A medida `Vende MP na matriz` só existe com produto e rede no contexto, então **linha e coluna de total ficam em branco** (o "1" do total seria enganoso). Conferido por DAX no contexto real: oportunidades aparecem (por exemplo, ROSARIO não vende o produto 1).
- **Filtros ligados entre as páginas 1 e 3:** os 8 filtros ganharam grupo de sincronização (`F_Rede`, `F_Categoria`, `F_Bandeira`, `F_Marca`, `F_Laboratorio`, `F_Produto`, `F_MarcaExclusiva`, `F_Regiao`), nos dois lados. Isso **mexeu em 8 arquivos da página 1** (só o bloco `syncGroup`). Desfazer: `git checkout` nesses 8 arquivos.
- **Medidas novas (6, pasta "13 Página 3: cores"; total 84):** `Pareto cor MP`, `Vende MP na matriz`, `Vende cor MP`, `Vende cor texto MP`, `Produtos até 80% da MP`, `Pareto resumo MP`. Arquivo `../ferramentas/medidas_pagina3.py`, teste `../ferramentas/testar_pagina3.py` (setembro/26: 1.238 produtos, 1.255 lojas, 5.402 oportunidades, iguais à referência).
- **Validado:** JSON novos no esquema oficial; TMDL aceito pelo serviço (modelo temporário criado e apagado). O validador acusa 10 arquivos da página 1 que o Desktop regravou com o formato 2.14.0 (o validador só conhece 2.13.0) e um falso positivo no "Índice atual" (nome com `=`); nada disso vem desta mudança.
- **Não conferido visualmente.** Pontos para olhar na primeira abertura: (1) as **cores condicionais** do Pareto (`dataPoint`) e das células da matriz (`backColor` e `fontColor` por medida) foram gravadas no formato do Power BI sem o esquema oficial cobrir esse trecho; se não aparecerem, é o primeiro suspeito; (2) largura da matriz com 13 redes; (3) rótulos do eixo do Pareto; (4) tempo de carga em 12 meses móveis.

## Página 3, segunda versão (06/11/2026, tarde): correções após a primeira abertura no Desktop

Problemas vistos no print do Davi: colunas do Pareto em ordem alfabética (linha de acumulado oscilando), cores condicionais não aplicadas, matriz com todos os produtos e filtro dos 30 maiores sem efeito.
- **Formato copiado de relatórios reais do workspace** (definições baixadas pela API do Fabric): cor por medida em `dataPoint` leva `selector` com `dataViewWildcard` (faltava); ordenação em `query.sortDefinition`; filtro dos N maiores é do tipo `TopN` com subconsulta (o filtro por medida de ranking não funcionou na matriz). Helpers `filtro_topn` e `ordenar_por` em `../ferramentas/pbir_visuais.py`.
- **Pareto:** ordenado por `Marca Própria` decrescente, 400 maiores produtos (os 80% fecham perto do 280º), azul escuro até 80% acumulados e cinza depois, linha vermelha do acumulado, sem nomes no eixo e sem legenda (o nome aparece ao passar o mouse). Resumo "272 de 1.238 produtos (22%)..." mantido.
- **Matriz:** 30 maiores produtos por `TopN`, redes sem CONCORRENTES e sem branco, rótulos "Produto" e "Rede", subtotais desligados; cor de fundo e do texto por medida com `selector` (dados + metadados). **Ordem alfabética** (o Power BI não ordena matriz por medida que não está no visual).
- **"Lojas"** passou a formato `#,0` (1.255).
- **Só o trecho da cor de célula da matriz não tem exemplo em relatório real** (os relatórios do workspace não têm). Se não aparecer no Desktop, aplicar uma vez "Cor de fundo, valor do campo" na matriz e ler o arquivo salvo.
- Validação: esquema e serviço (TMDL com 84 medidas) sem erro novo. Não conferido visualmente.

## Página 3, terceira versão (06/11/2026, tarde): Pareto por faixas e matriz ajustada

Print do Davi após a v2: as **cores da matriz funcionaram** (escuro = vende, claro = oportunidade) e o Pareto ficou ordenado, mas havia rolagem horizontal (só ~35 das 400 colunas visíveis, linha de acumulado parada em 35%) e a matriz cortava as redes à direita.
- **Pareto por faixas de 5% dos produtos** (nova tabela `Tab_Faixas`, 20 linhas, ordenada por `Faixa`): cada coluna = % do faturamento da marca própria daquela faixa (produtos ordenados do maior para o menor), linha vermelha = % acumulado, azul escuro até fechar 80% e cinza depois. Sem rolagem. Setembro/26: faixa 1 = 42,2%, acumulado 60,1% / 70,8% / 77,8% / **83,0% na faixa 5**; as 20 faixas somam 100%. Medidas `Faixa MP % do total`, `Faixa MP % acumulado`, `Faixa MP cor` (a base é sempre em R$, por isso as colunas são percentuais e não mudam com o seletor R$/unidades). Medidas antigas `Pareto cor MP` e `Pareto % acumulado MP` ficam no modelo, sem uso na página.
- **Matriz:** 20 maiores produtos (antes 30, para caber sem rolagem vertical), `columnWidth` (produto 250, valores 52) e a matriz ganhou largura (Pareto 850, matriz 970). Formato de `columnWidth` copiado de relatórios reais.
- **Descoberta:** o eixo categórico do Power BI impõe largura mínima por coluna (`preferredCategoryWidth`), então 400 colunas sempre rolam.
- Total: 87 medidas. Validado por DAX (soma 100%), esquema (nada novo com erro) e serviço (TMDL aceito). **Não conferido visualmente.** Primeira abertura: a tabela calculada nova pode pedir atualização.

## 10/11/2026: gráfico da página 1 trocado e ajustes da página 3

- **Gráfico "Rede e marca própria contra o mercado (índice, ano anterior = 100)" substituído** por "Crescimento contra o mesmo período do ano anterior": uma coluna por grupo (Mercado, Rede Assifarma, Marca própria) com o % escrito; mercado em cinza-azulado, rede e marca própria em **verde** (cresceram igual ou mais que o mercado) ou **vermelho** (menos). Motivo: o índice com base 100 não dizia nada à primeira vista (barra "Base 100" sempre igual a 100, eixo começando em zero, sem números nas barras) e repetia, de forma mais difícil, os percentuais dos cartões. Medidas `Crescimento vs ano anterior` e `Crescimento cor` (pasta "14 Página 1: crescimento"), testadas por DAX: mês set/26 +6,83% / +10,80% / +11,00%; acumulado do ano +10,07% / +14,13% / +18,13%. As medidas `Base 100` e `Índice atual` ficam no modelo, sem uso. Script `../ferramentas/trocar_grafico_pagina1.py` (posição e tamanho mantidos).
- **Origem do gráfico antigo:** o formulário (26/10) pediu "gráficos de Assifarma contra mercado e Intercron contra mercado" (item de visual e identidade, sem contagem de quantos pediram); a especificação da página 1 disse "colunas lado a lado, com variações"; **o índice base 100 foi escolha de desenho do wireframe v0, não pedido do formulário nem existia no painel antigo** (que tinha SPLY e "mercado contra Assifarma por setor NEC").
- **Página 3:** aplicados os ajustes preparados em 06/11 (eixo da direita do Pareto de 0% a 100%, Pareto 700 e matriz 1.120 de largura, fontes 8 e espaçamento menor na matriz, produto 340 e redes 58 de largura). Total: 89 medidas; JSON e TMDL validados; nada conferido no Desktop.
