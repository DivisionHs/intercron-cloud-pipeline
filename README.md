# Intercron Cloud Pipeline

Repositório privado com três frentes distintas:

## 1. Site da proposta comercial

Pasta `site-proposta/` (`src/`, `public/`, configs do Next.js). É a página interativa usada originalmente para apresentar a proposta comercial à Intercron (hoje já aceita e com contrato assinado em 09/10/2026).

**Atenção antes de dar push dessa reorganização:** o deploy no Vercel (`intercron-cloud-pipeline.vercel.app`) está configurado com a raiz do repositório como "Root Directory". Depois de publicar essa mudança de estrutura, é preciso atualizar essa configuração no Vercel para `site-proposta`, senão o deploy quebra.

## 2. Documentação e execução do projeto real

Pasta `documentacao/`, organizada em quatro frentes:

- **`origem-e-contexto.md`**: como o projeto surgiu, a dor original do cliente, a trajetória da negociação até o contrato assinado.
- **`processo-antigo/`**: como o fluxo de dados funcionava antes (arquitetura antiga, dores técnicas reais encontradas), incluindo a extração técnica completa do painel herdado `DESEMPENHO IQVIA.pbix` (medidas DAX em `Model/`, definição dos 332 visuais em `Report-definition/`).
- **`processo-novo/`**: a solução contratada e assinada (arquitetura Azure, escopo, cronograma, cláusulas relevantes para a execução).
- **`paineis-novos/`**: documentação de cada painel novo ou reconstruído, alimentada conforme o trabalho avança.
- **`diario/`**: log diário de dificuldades, insights e soluções durante o desenvolvimento do pipeline novo (uma nota por dia, `AAAA-MM-DD.md`).

## 3. Pipeline

Pasta `pipeline/`: código do pipeline de dados (scripts, views SQL, notebooks), conforme o desenvolvimento avançar. Vazia por enquanto.
