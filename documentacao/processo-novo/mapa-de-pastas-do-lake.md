# Mapa de pastas do lake

Conta de armazenamento `stintercronbi` (Azure Data Lake Storage Gen2), região Brazil South. Dois containers: `bronze` (dado do IQVIA e controle do processo) e `gold` (resumos que o Power BI lê). Estrutura conferida no lake em 03/11/2026.

No Synapse, as "tabelas" são **views** (por exemplo `vw_fat_demanda` e `vw_gold_vendas_mensal`) que leem estas pastas. O período vive no nome da pasta (`ID_PERIODO=AAAAMM`) e a view o reconstitui com `filepath(1)`.

## Container `bronze`, pasta `iqvia/`

```
bronze/iqvia/
  entrada/zip/AAAAMM/        o ZIP copiado do FTP do IQVIA
  entrada/txt/AAAAMM/        os 8 TXT descompactados do ZIP
  staging/AAAAMM/            Parquet do pacote novo, ainda não publicado
  parquet/fat_demanda/       dado final, uma pasta por mês: ID_PERIODO=202409 ... ID_PERIODO=202609
  parquet/fat_contagem_pdv/  idem, para a contagem de PDV
  parquet/dimensoes/         as 6 dimensões (canal, geografia, PDV, período, produto, provedor)
  reversao/AAAAMM/           cópia do que foi trocado na publicação daquele pacote
  auditoria/AAAAMM/          comparações e conferências da execução
  estado/                    impressao_publicada.json e processados/AAAAMM.ok
  logs/AAAAMM/               log e resultado de cada execução do job
  manuais/                   planilhas da Intercron (bd_lojas.csv, bd_categorias.csv)
  robo/                      scripts do contêiner e job_parametros.json
```

| Pasta | Para que serve | Vida |
|---|---|---|
| `parquet/fat_demanda/ID_PERIODO=AAAAMM` | Dado oficial de demanda, um mês por pasta. É a regra do projeto virada pasta: mês alterado é trocado inteiro, mês igual não é tocado, e mês que saiu da janela de 24 meses nunca é excluído (a pasta dele continua). Hoje 25 meses, 202409 a 202609. | Permanente |
| `parquet/fat_contagem_pdv/ID_PERIODO=AAAAMM` | Mesma regra, para a contagem de PDV. | Permanente |
| `parquet/dimensoes/` | As 6 dimensões, sem partição por mês porque são pequenas. Mescladas por chave a cada pacote: a linha nova vence e a que só existe no banco é mantida. | Permanente |
| `manuais/` | Planilhas da Intercron usadas para rede (lojas) e categoria (produtos). | Permanente |
| `estado/` | `impressao_publicada.json` guarda a impressão digital dos meses publicados (base de comparação); `processados/AAAAMM.ok` marca que o pacote já foi processado, para não repetir. | Permanente |
| `robo/` | Scripts que o contêiner executa e `job_parametros.json`, que o Synapse grava antes de ligar o contêiner. | Permanente |
| `reversao/AAAAMM/` | Versão antiga dos meses trocados naquele pacote, para voltar atrás se uma carga sair errada. | Prazo definido em 04/11/2026: manter as 2 pastas de mês mais recentes (por nome, não por idade, porque os arquivos mantêm a data original). Passo de limpeza no job ainda a fazer, depois da execução de 20 a 29/11 |
| `auditoria/AAAAMM/` e `logs/AAAAMM/` | Rastro de cada execução: o que foi comparado, carregado e como terminou. Ocupam quase nada. | Permanente |
| `entrada/zip` e `entrada/txt` | O que vem do IQVIA em estado bruto, separado por mês para um pacote não se misturar com outro. O ZIP também fica no FTP do IQVIA (prazo de retenção de lá não confirmado). | Temporário. **Apagado por política de ciclo de vida (04/11/2026):** `entrada/txt` 10 dias e `entrada/zip` 45 dias depois da gravação |
| `staging/AAAAMM/` | Onde o job prepara e confere o pacote novo antes de tocar no que é oficial; se algo falhar, `parquet/` fica intacto. | Temporário. **Apagado por política de ciclo de vida (04/11/2026):** 7 dias depois da gravação (também `gold/staging`) |

## Container `gold`

```
gold/
  vendas_mensal/ID_PERIODO=AAAAMM/        resumo por mês, produto, região, rede e bandeira
  vendas_loja_mensal/ID_PERIODO=AAAAMM/   por mês, loja, produto e geografia (lojas da rede)
  reversao/AAAAMM/                        cópia dos meses trocados
  staging/AAAAMM/                         gold refeita e conferida antes da troca
```

Cada pasta de mês é trocada inteira, igual ao bronze, e só depois de a conferência contra o bronze fechar. O Power BI lê as views `vw_gold_vendas_mensal` e `vw_gold_vendas_loja_mensal`.

## Tamanhos em 03/11/2026

| Pasta | Tamanho |
|---|---|
| `entrada/zip` | 12,8 GB |
| `entrada/txt` | 39,1 GB |
| `parquet/fat_demanda` | 15,4 GB |
| `staging` | 14,6 GB |
| `reversao` (bronze) | 20,4 GB |
| `vendas_mensal` e `vendas_loja_mensal` | 1,2 GB e 1,1 GB |
| `reversao` (gold) | 2,0 GB |
| Total guardado | cerca de 107 GB |

Custo de guardar e de gravar cada pasta: ver `custo-azure-por-mes.md`.

## Sobras dos testes de 02 e 03/11 (nada foi apagado)

- `bronze/iqvia/staging/202609` (14,6 GB): cópia do que já está em `parquet/`, com a mesma impressão digital, sem uso.
- `staging_arquivo/202609-manual`, vazia nos dois containers.
- `manifesto.json` antigo dentro de `parquet/fat_demanda` e `parquet/fat_contagem_pdv`, resto do método anterior.
- `reversao/202609` guarda os 23 meses trocados na publicação de setembro (20,4 GB no bronze).

