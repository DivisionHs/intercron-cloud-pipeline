# Robô do mês novo do IQVIA (rascunho de 19/10/2026)

> **Retomado em 29/10/2026, versão em nuvem.** O IQVIA entrega por FTP (ZIP único, mesmo conteúdo do portal). O Synapse copia o ZIP e descompacta no lake; os scripts `30` a `33` abaixo convertem direto do lake com DuckDB (rodarão em contêiner sob demanda). Os scripts `20` a `24` e os conversores em pyarrow são da versão local de 19/10 e ficam como referência. Decisão de 02/11/2026: **reconverter o pacote inteiro todo mês** (o IQVIA revisa os 23 meses em cerca de 1,2% das linhas), com a impressão digital como trilha de auditoria. Detalhe, testes e medidas no vault: `Pipeline-mensal-IQVIA-desenho`.

**Versão em nuvem (scripts novos):**

| Arquivo | O que faz |
|---|---|
| `lake_acesso.py` | Autenticação no lake (cadeia de conexão em arquivo ou variável; identidade gerenciada na nuvem); nunca imprime a credencial |
| `30_impressao_digital_fato.py` | Impressão digital por mês do fato (linhas, somas em centavos, hash do conteúdo); lê arquivo ou pastas `ID_PERIODO=*` |
| `31_comparar_impressoes_fato.py` | Compara pacote novo com o bronze: meses novos, alterados e iguais; imprime `CARREGAR=` |
| `32_converter_fato_duckdb.py` | Converte o TXT do fato para Parquet particionado por mês, local (usado no ensaio de desempenho) |
| `33_converter_pacote_do_lake.py` | Converte os 8 TXT de `entrada/txt/AAAAMM/` para Parquet em uma área de staging no lake, sem disco local |
| `impressao.py` | Conta da impressão digital por mês, contagem de linhas pelo rodapé dos Parquet e comparação |
| `34_comparar_staging_com_bronze.py` | Sanidade, impressão do staging, comparação com o baseline (`estado/impressao_publicada.json`), auditoria e lista `CARREGAR` |
| `36_mesclar_dimensoes_historicas.py` | Mescla as dimensões por chave (a linha nova vence; a que só existe no bronze é mantida) |
| `35_publicar_meses_no_bronze.py` | Troca por mês no bronze com reversão; retomável; nunca apaga; mês fora do pacote (o 202409) não é tocado |
| `37_gold_staging_por_mes.py` | Refaz a gold em staging (CETAS) e confere cada mês contra o bronze; tenta de novo o mês que falhar |
| `38_publicar_gold_por_mes.py` | Troca a gold por mês com reversão, só dos meses conferidos pelo 37 |
| `40_job_mensal_no_conteiner.py` | O job do contêiner `aci-iqvia-job`: passos 33, 34, 36, 35, 37, 38; marcador de mês processado; vigia de 3 h; parâmetros em `bronze/iqvia/robo/job_parametros.json` |
| `41_verificar_execucao_mensal.py` | Verifica uma execução do `pl_mensal_iqvia` de ponta a ponta (pipeline, job, marcador) |

Encadeia o que muda a cada mês: extrair o pacote, achar o período novo, converter para Parquet, comparar com a rodada anterior e subir só o que é novo para o bronze. A carga da gold e a conferência continuam nos scripts SQL (`../sql/06`, `08` e `10`). Desenho geral: no vault, `Pipeline-mensal-IQVIA-desenho`.

**Arquivos (um por função):**

| Arquivo | O que faz |
|---|---|
| `20_extrair_pacote_iqvia.py` | Extrai o ZIP em partes com o 7-Zip, confere espaço em disco e os 8 TXT esperados |
| `21_detectar_periodo_novo.py` | Compara `DIM_PERIODO` com o último período carregado (`estado/estado_robo.json`) |
| `converter_dimensoes_iqvia.py` | Converte as 6 dimensões (códigos como texto, para não perder zero à esquerda) |
| `converter_particionar_iqvia.py` | TXT do fato para Parquet por `ID_PERIODO`, com manifesto SHA-256 |
| `22_comparar_manifestos.py` | Diz o que é novo, alterado e igual; para (código 4) se um mês antigo mudou |
| `subir_para_data_lake.py` | Sobe uma pasta para o container `bronze` (credencial por variável de ambiente) |
| `23_orquestrar_mes_iqvia.py` | Encadeia tudo; por padrão só mostra o plano |
| `24_registrar_periodo_carregado.py` | Grava o estado depois que a gold fecha |

**Como usar:**

```text
py -3.12 23_orquestrar_mes_iqvia.py <pasta_pacote> <pasta_trabalho>                # mostra o plano
py -3.12 23_orquestrar_mes_iqvia.py <pasta_pacote> <pasta_trabalho> --executar     # roda; grava no bronze de TESTE
py -3.12 23_orquestrar_mes_iqvia.py <pasta_pacote> <pasta_trabalho> --executar --producao   # grava no bronze de produção
```

Antes de executar: `AZURE_STORAGE_CONNECTION_STRING` definida na sessão (nunca no chat nem em arquivo). Se os TXT já estiverem extraídos em `<pasta_trabalho>\txt`, use `--pular-extracao`.

**Depois do robô, no Synapse:** script 06 com `@periodo` de cada mês novo, depois 08 (diferença zero) e 10; então `24_registrar_periodo_carregado.py <AAAAMM> <pasta_parquet>` e, no Power BI Service, "Atualizar agora".

**Disco:** o pacote extraído ocupa cerca de 50 GB (o fato de demanda tem uns 39 GB). Em 19/10 havia 58 GB livres em C: e 55 GB em D:. Use um disco para o ZIP e outro para a extração, e apague os TXT depois da conversão.

**O que foi testado em 19/10 (sem o pacote novo):** os cinco scripts compilam; o plano do orquestrador mostra as etapas na ordem certa; o detector de período devolve `NOVOS=202608` quando o último é 202607 e "nada novo" quando é 202608; as dimensões e o `FAT_CONTAGEM_PDV` de agosto converteram (24 partições, manifesto); o comparador devolve 24 iguais contra ele mesmo, 24 novas sem manifesto anterior e código 4 quando um mês muda.

**O que NÃO foi testado:** a extração (as partes do ZIP de agosto não estão mais no computador), o `FAT_DEMANDA` inteiro (39 GB), o envio ao bronze e o orquestrador com `--executar`. O primeiro teste real será com o pacote de setembro (liberação prevista de 20 a 23/10), em modo teste.

**Limites conhecidos:**
- **Sem manifesto de base:** não existe manifesto da conversão original, então a primeira rodada só detecta o mês novo e cria a base; revisão de meses antigos só será percebida a partir da segunda rodada.
- **Download:** não está automatizado. O portal pede código de verificação no login, e o acesso próprio já foi solicitado. Preencher o código por e-mail contorna um controle de segurança: confirmar antes com o IQVIA e com a Intercron.
- **Gold e conferência:** ficam manuais por enquanto.


## Como roda em produção (a partir de 02/11/2026)

O Synapse (`pl_mensal_iqvia`, gatilho de 20 a 29, 06:00) copia o ZIP do FTP, descompacta no lake e liga o contêiner, que roda o `40`. Regra por mês: o mês alterado é trocado inteiro, o igual não é tocado e o que saiu da janela de 24 meses nunca é excluído. Artefatos do Synapse em `../synapse/`; permissões do job em `../sql/18_acesso_identidade_job_iqvia.sql`; diário completo, medições e verificação em `../../documentacao/diario/2026-11-02.md`.
