-- =========================================================================
-- 18_acesso_identidade_job_iqvia
-- Objetivo : dar a identidade gerenciada do job mensal (contêiner aci-iqvia-job, identidade
--            id-iqvia-job) o acesso minimo ao banco iqvia para refazer a gold: ler as views e
--            criar as tabelas externas do CETAS (e apagar a definicao delas). Nao da acesso de
--            escrita a nenhuma tabela de dados.
-- Banco    : PARTE 1 no banco `master`; PARTE 2 no banco `iqvia` (pool Interno nas duas).
--            No Studio, o dropdown "Usar o banco de dados" volta para o master a cada script novo.
-- Quem roda: um administrador do workspace Synapse (o Claude nao tem autorizacao para conceder
--            permissoes no banco; decisao de seguranca do Davi).
-- Reexecuta: SIM (cada comando confere se ja existe). Cada comando e um lote separado (GO): se um
--            falhar, os outros rodam.
-- Corrigido: a versao de 03/11 usava GRANT REFERENCES ON EXTERNAL DATA SOURCE e ON EXTERNAL FILE
--            FORMAT, sintaxe que o serverless nao aceita (Incorrect syntax near 'EXTERNAL'). Se o
--            CETAS ainda reclamar de permissao no data source ou no formato, o erro diz qual e so
--            essa permissao e concedida (menor privilegio).
-- =========================================================================

-- ===== PARTE 1: rode no banco master =====
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'id-iqvia-job')
    CREATE LOGIN [id-iqvia-job] FROM EXTERNAL PROVIDER;
GO

-- ===== PARTE 2: rode no banco iqvia (troque o dropdown "Usar o banco de dados" para iqvia) =====
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'id-iqvia-job')
    CREATE USER [id-iqvia-job] FOR LOGIN [id-iqvia-job];
GO

ALTER ROLE db_datareader ADD MEMBER [id-iqvia-job];
GO

GRANT ADMINISTER DATABASE BULK OPERATIONS TO [id-iqvia-job];
GO

GRANT CREATE TABLE TO [id-iqvia-job];
GO

GRANT ALTER ON SCHEMA::dbo TO [id-iqvia-job];
GO

-- Conferencia: deve devolver uma linha com o usuario.
SELECT name, type_desc FROM sys.database_principals WHERE name = 'id-iqvia-job';

-- ===== PARTE 3 (acrescentada em 03/11/2026 apos o teste no contêiner): rode no banco iqvia =====
-- O diagnostico do job (identidade id-iqvia-job) mostrou: leitura do bronze e das dimensoes ok, mas o
-- CETAS recusado ("User does not have permission to perform this action"). As permissoes do banco eram so
-- ADMINISTER DATABASE BULK OPERATIONS, CONNECT, CREATE TABLE e SELECT. Para criar a tabela externa sobre a
-- fonte ds_gold e o formato ff_parquet o serverless exige as duas abaixo (nao existe GRANT por objeto para
-- fonte externa no serverless). O alcance fica limitado pelo RBAC da identidade: so o storage stintercronbi.
GRANT ALTER ANY EXTERNAL DATA SOURCE TO [id-iqvia-job];
GO

GRANT ALTER ANY EXTERNAL FILE FORMAT TO [id-iqvia-job];
GO
