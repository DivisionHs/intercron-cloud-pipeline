-- =========================================================================
-- 18_acesso_identidade_job_iqvia
-- Objetivo : dar a identidade gerenciada do job mensal (contêiner aci-iqvia-job, identidade
--            id-iqvia-job) o acesso minimo ao banco iqvia para refazer a gold: ler as views,
--            criar as tabelas externas do CETAS (e apagar a definicao delas) e usar a fonte
--            ds_gold e o formato ff_parquet. Nao da acesso de escrita a nenhuma tabela de dados.
-- Banco    : PARTE 1 no banco `master`; PARTE 2 no banco `iqvia` (pool Interno nas duas).
--            No Studio, o dropdown "Usar o banco de dados" volta para o master a cada script novo.
-- Quem roda: um administrador do workspace Synapse (o Claude nao tem autorizacao para conceder
--            permissoes no banco; decisao de seguranca do Davi).
-- Reexecuta: SIM (cada comando confere se ja existe).
-- Antes    : a identidade id-iqvia-job existe e tem o papel Storage Blob Data Contributor no
--            stintercronbi (ja feito em 02/11/2026).
-- Depois   : o job do contêiner conecta com Authentication=ActiveDirectoryDefault e
--            AZURE_CLIENT_ID da identidade.
-- =========================================================================

-- ===== PARTE 1: rode no banco master =====
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'id-iqvia-job')
    CREATE LOGIN [id-iqvia-job] FROM EXTERNAL PROVIDER;

-- ===== PARTE 2: rode no banco iqvia (troque o dropdown "Usar o banco de dados" para iqvia) =====
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'id-iqvia-job')
    CREATE USER [id-iqvia-job] FOR LOGIN [id-iqvia-job];

ALTER ROLE db_datareader ADD MEMBER [id-iqvia-job];
GRANT ADMINISTER DATABASE BULK OPERATIONS TO [id-iqvia-job];
GRANT CREATE TABLE TO [id-iqvia-job];
GRANT ALTER ON SCHEMA::dbo TO [id-iqvia-job];
GRANT REFERENCES ON EXTERNAL DATA SOURCE::ds_gold TO [id-iqvia-job];
GRANT REFERENCES ON EXTERNAL FILE FORMAT::ff_parquet TO [id-iqvia-job];

-- Conferencia: deve devolver uma linha com o usuario.
SELECT name, type_desc FROM sys.database_principals WHERE name = 'id-iqvia-job';
