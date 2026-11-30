# Painel unificado: Desempenho das Redes e Campanha de Vendas (rascunho, 20/11/2026)

Projeto PBIP **novo**, separado dos `.pbix` de produção (nada de produção foi alterado). Reúne os dois painéis em **um arquivo**, uma análise por **página do relatório**, com **visuais nativos**. Gerado por `ferramentas/gerar_pbip_unificado.py`.

## Fontes (arquivos .xlsx, só leitura)
- `BASE_REDES_CAMPANHAS.xlsx` (dimensões, meta mensal e meta de share): vault, pasta `01-Projetos/Intercron/Base-Nova-Build`.
- `fato_venda_semanal_ponte.xlsx` (venda atual, regra antiga de semana de 1 a 4): `C:\Users\davih\Intercron-Base-Nova`, **fora do Google Drive**.
- Os caminhos estão nos parâmetros `PastaBase` e `PastaVenda` do modelo (Transformar dados, Gerenciar parâmetros).

## Modelo
- Hierarquia rede > bandeira > loja: `dim_rede` (14), `dim_bandeira` (15), `dim_loja` (1.554).
- `dim_produto_categoria`, `dim_campanha`, `dim_calendario` (calculada em DAX, mês, 2023 a 2026).
- Fatos: `fato_venda_ponte` (por bandeira e mês; 746.709 linhas), `fato_meta_mensal` (por rede e mês), `ref_meta_share` (por rede).
- 9 relacionamentos; a venda não liga a `dim_loja` (a venda atual não tem CNPJ).
- Tabela `Medidas`: 16 medidas (venda, sem cópias, ano anterior e comparável, meta, atingimento, lojas ativas, campanha).

## Páginas
1. Desempenho das Redes. 2. Campanha de Vendas. 3. Lojas. Navegação por botões na lateral esquerda.

## O que NÃO foi feito (conferir ao abrir)
- **Aberto no Power BI Desktop pelo Davi em 20/11/2026**: o modelo carregou e os totais batem com a base (1.447 lojas ativas, R$ 1.339.302.748,08, 15 bandeiras). Medidas ainda sem teste formal por consulta DAX.
- Filtros em botões que abrem e fecham (requisito de 17/11) **ainda não**: os filtros são segmentadores comuns.
- A venda soma as **cópias exatas** (R$ 1,96 milhão, 0,15%); `Venda R$ sem cópias` existe ao lado. Decisão pendente.
- Calendário com a regra antiga de semana: a venda ponte tem `semana_do_mes` de 1 a 4, não domingo a sábado.

## Ajustes após a primeira abertura (20/11/2026)
- **Botões de navegação** apareciam sem texto e todos azuis: agora são caixa com o nome da página (azul escuro na página atual) com botão transparente de navegação por cima.
- **Variação contra o ano anterior** (97%) comparava 23 meses de venda com 11 meses de base: agora só entram os **meses com base de comparação** (`Venda R$ comparável ano anterior`).
- **Atingimento da meta** (48,6%) dividia a venda de 2025 e 2026 pela meta de 2023 a 2026: agora usa a **meta só dos meses com venda** (`Meta R$ nos meses com venda`). Novembro/2026 é parcial, então o atingimento do mês fica subestimado.
- **Venda por loja ativa** (R$ 925 mil) era venda de 23 meses por loja: agora é **média mensal por loja ativa** (`Venda R$ por loja ativa por mês`), dividida pelas lojas ativas de hoje.
- **Campanhas** mostravam o código (`18_CAMPANHA_202604`): agora `rotulo` (`18ª CAMPANHA (abr a jun/2026)`).

## Segunda abertura (20/11/2026) e correção da variação
- Botões, rótulos de campanha e conta da média por loja: conferidos nos prints.
- **Erro achado na conferência:** a "venda do mesmo período do ano anterior" (R$ 679,87 mi) incluía dezembro de 2025, que não tem par em 2026, e a variação (−3,0%) comparava períodos diferentes. Corrigido: só entram **meses fechados** com venda nos dois anos. O **último mês com venda (nov/2026) é tratado como parcial** e fica fora do atingimento, da variação e da média por loja.
- **Valores esperados (calculados de forma independente a partir dos dados), sem filtro:** venda dos meses fechados R$ 1.309.063.834,89; meta dos meses fechados R$ 1.348.194.639,38; **atingimento 97,1%**; meses comparáveis jan a out/2026: R$ 629.193.950,67 contra R$ 561.892.001,61 em jan a out/2025, **variação +11,98%**; venda média por loja ativa por mês R$ 41.121,56.
- Barras ordenadas da maior para a menor. 19 medidas.

## Terceira abertura (20/11/2026, 14h)
Valores conferidos com a conta independente (97,1%; +12,0%; R$ 561,89 mi; R$ 41.121,56; 1.447 lojas). **A fazer:** filtros em botões que abrem e fecham; gráfico de venda e meta por mês com o mês parcial (nov/2026) e a meta até dez/2026; decisão sobre as cópias exatas (`Venda R$ sem cópias` existe e não é usada); teste das medidas por consulta DAX. Diário: `Diario-2026-11-20.md` no vault, pasta Intercron.
