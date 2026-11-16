# Acompanhamento Semanal (PBIP)

Cópia em projeto do Power BI do painel `ACOMPANHAMENTO_SEMANAL.pbix` (Intercron), criada em 16/11/2026 com `paineis/ferramentas/pbix_para_pbip.py` a partir do arquivo salvo às 13:18.

- **Fontes:** SharePoint (`power_bi_intercron_com_br`, pasta `BI Intercron`), migradas com `paineis/ferramentas/migrar_acompanhamento_semanal_sharepoint.py`. `ft_PRECOS` lê preço sugerido e de oferta da planilha de sortimento de 2026; `ft_CUSTOS` lê a aba oculta `CUSTOS` da mesma planilha (premissa a confirmar: "PREÇO FINAL" por UF é o custo da rede).
- **Tratamentos de robustez:** EAN que não é número vira vazio e a linha sai; colunas que somem das planilhas são criadas vazias; `Column8`, `Column14` e `Column15` garantidas.
- **`_backup_modelo_caminho_local/model.bim`:** o modelo com caminhos locais, antes da migração (também com as correções).
- **Cópia para as atualizações semanais:** `OneDrive - Intercron\BI Intercron\Acompanhamento Semanal\ACOMPANHAMENTO_SEMANAL.pbip`. Esta pasta é a cópia de trabalho.
- **Cuidados:** editar os arquivos com o Desktop fechado; não apagar colunas do modelo pela ferramenta de modelagem com o Desktop aberto (travou em 16/11). O conteúdo é do cliente (dashboards, DAX): confirmar que o repositório é privado antes de qualquer envio.
- Diagnóstico completo: `01-Projetos/Intercron/Acompanhamento-Semanal-Erro-de-Atualizacao-2026-11-16.md` no vault.
