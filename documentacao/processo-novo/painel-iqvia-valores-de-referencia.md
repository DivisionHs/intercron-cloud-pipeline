# Painel IQVIA novo: valores de referência (gold atual, 04/11/2026)

**Frente: projeto principal.** Números para conferir os cartões da página 1 do painel novo, calculados direto na gold (`vw_gold_vendas_mensal` com `vw_gold_dim_produto`), com a gold em 25 meses (202409 a 202609) depois do pacote de setembro. Substituem os valores de agosto da carga de 13/10 que aparecem no `Painel-IQVIA-novo-Documentacao` (seção 5) e no `Como-cada-numero-e-calculado` (seção 6), que ficaram defasados.

**Como foram gerados:** script `pipeline/sql/21_valores_referencia_painel_iqvia.sql` (só leitura, 26 s, uma linha por período), rodado em 04/11/2026 às 14h. Mesmas regras do painel: faturamento é `RS_PC`, unidades são `QT_UNIDADE`; rede é bandeira diferente de "Concorrentes" (em branco conta como rede); marca própria é o laboratório ASSIFARMA (depois da exceção CROQUES) dentro da rede. As variações e os acumulados foram calculados a partir dessas linhas. Share e participação são razões de valores em R$; variação de share é a diferença em pontos percentuais.

**Conferências**
- Setembro/2026 bate com a referência de 26/10: mercado R$ 22.850.795.214,62, rede R$ 881.498.406,31, marca própria R$ 61.439.992,21 e share 6,97%, diferença de R$ 0,00.
- MAT 09/26 e 09/25 batem com os totais da planilha enviada ao Thiago (R$ 269,70 bi e R$ 243,67 bi).
- **Agosto/2026 mudou por causa da revisão do IQVIA no pacote de setembro:** mercado de R$ 23.493.502.907,88 (carga de 13/10) para R$ 23.520.496.131,96 (+0,11%), rede de R$ 924.396.126,65 para R$ 924.432.787,68 (+0,00%) e marca própria de R$ 64.831.704,56 para R$ 64.848.847,63 (+0,03%). É o mesmo comportamento que já tinha sido apontado em 26/10 (agosto +0,115% no mercado). Por isso as variações de agosto contra julho também mudaram em relação ao painel antigo (mercado, por exemplo, de -1,66% para -1,60%). **Um painel antigo aberto hoje com o pacote anterior não vai bater com esta tabela em agosto.**

## Números

### 202609

| Número | Valor | Contra o mês anterior (202608) | Contra o mesmo mês do ano anterior (202509) |
|---|---|---|---|
| Mercado (R$) | 22.850.795.214,62 | -2,85% | +6,83% |
| Rede Assifarma (R$) | 881.498.406,31 | -4,64% | +10,80% |
| Marca própria (R$) | 61.439.992,21 | -5,26% | +11,00% |
| Mercado (un) | 748.003.499 | +0,51% | +1,70% |
| Rede Assifarma (un) | 29.381.679 | -2,65% | +4,73% |
| Marca própria (un) | 2.877.891 | -5,02% | +3,16% |
| Participação da rede no mercado (R$) | 3,86% | -0,07 p.p. | +0,14 p.p. |
| Share da marca própria na rede (R$) | 6,97% | -0,05 p.p. | +0,01 p.p. |

### 202608

| Número | Valor | Contra o mês anterior (202607) | Contra o mesmo mês do ano anterior (202508) |
|---|---|---|---|
| Mercado (R$) | 23.520.496.131,96 | -1,60% | +10,48% |
| Rede Assifarma (R$) | 924.432.787,68 | +0,94% | +12,35% |
| Marca própria (R$) | 64.848.847,63 | -0,98% | +11,78% |
| Mercado (un) | 744.200.539 | -4,94% | +1,28% |
| Rede Assifarma (un) | 30.182.455 | -1,62% | +4,98% |
| Marca própria (un) | 3.030.065 | -2,85% | +0,48% |
| Participação da rede no mercado (R$) | 3,93% | +0,10 p.p. | +0,07 p.p. |
| Share da marca própria na rede (R$) | 7,01% | -0,14 p.p. | -0,04 p.p. |

### Acumulado do ano (YTD) e 12 meses móveis (MAT)

| Janela | Mercado (R$) | Rede (R$) | Marca própria (R$) | Share MP na rede | Rede no mercado |
|---|---|---|---|---|---|
| YTD 2026 (202601 a 202609) | 203.522.848.839,77 | 7.786.123.665,06 | 559.561.600,87 | 7,19% | 3,83% |
| YTD 2025 (202501 a 202509) | 184.902.365.094,54 | 6.822.164.259,82 | 473.689.882,88 | 6,94% | 3,69% |
| MAT 09/26 (202510 a 202609) | 269.699.768.143,04 | 10.275.540.978,06 | 735.958.094,60 | 7,16% | 3,81% |
| MAT 09/25 (202410 a 202509) | 243.666.403.479,20 | 8.931.700.931,52 | 611.818.139,81 | 6,85% | 3,67% |
| **Variação, YTD 2026 contra 2025** | +10,07% | +14,13% | +18,13% | +0,24 p.p. | +0,14 p.p. |
| **Variação, MAT 09/26 contra 09/25** | +10,68% | +15,05% | +20,29% | +0,31 p.p. | +0,14 p.p. |

## Para usar como teste do painel novo
Depois de atualizar o `teste iqvia.pbix` (ou o modelo novo) com 202609, os cartões de setembro e de agosto, o acumulado do ano e os 12 meses móveis devem mostrar exatamente os valores acima. Qualquer diferença é erro de modelo, de filtro ou de período, não de dado.
