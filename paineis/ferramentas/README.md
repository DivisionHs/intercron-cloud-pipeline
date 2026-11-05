# Ferramentas de painel PBIP

Primeira versão (04/11/2026), feitas no painel IQVIA. Cada script tem uma função.

| Arquivo | Função |
|---|---|
| `medidas_painel.py` | Definição única das medidas (nome, DAX, formato, pasta). Alimenta o teste e o TMDL |
| `testar_medidas_dax.py` | Testa as medidas no modelo publicado por consulta DAX (`DEFINE MEASURE`), sem alterar o modelo |
| `gerar_pbip.py` | Gera o projeto PBIP (modelo TMDL e relatório PBIR) a partir da definição baixada do modelo. Específico do painel IQVIA: serve de modelo para os próximos |
| `validar_pbip.py` | Valida os JSON do relatório contra os esquemas oficiais (pasta `schemas/`) |
| `validar_tmdl_no_servico.py` | Cria um modelo temporário só com a definição no workspace, confere que o serviço aceita e apaga |

Definição do modelo publicado: `GET /v1/workspaces/{id}/semanticModels/{id}/getDefinition?format=TMDL` e `reports/{id}/getDefinition` na API do Fabric (token do `az`, recurso `https://api.fabric.microsoft.com`). Os caminhos dos scripts apontam para a pasta de trabalho da sessão; ajustar `AQUI`, `DEF` e `RAIZ` ao reutilizar.
