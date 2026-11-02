-- Database logico e views do Synapse Serverless SQL sobre o bronze/iqvia
-- Rodar conectado ao pool "Built-in" (Interno)

CREATE DATABASE iqvia;
GO

-- trocar o dropdown "Usar o banco de dados" para "iqvia" antes de continuar

-- vw_fat_demanda: ID_PERIODO nao existe mais dentro do arquivo (foi
-- consumido pelo particionamento Hive, o valor vive no nome da pasta
-- ID_PERIODO=AAAAMM/), reconstituido via filepath(1). RS_PC/RS_PF
-- precisam ficar como FLOAT, nao DECIMAL -- o Parquet grava esses
-- campos fisicamente como DOUBLE (herdado da inferencia automatica
-- do pyarrow na conversao original), e o Synapse Serverless so aceita
-- OPENROWSET WITH convertendo DOUBLE para FLOAT, nao para DECIMAL
-- (erro real visto: "Column 'RS_PC' of type 'DECIMAL(18, 4)' is not
-- compatible with external data type 'Parquet physical type: DOUBLE'").
-- Pra ter DECIMAL de verdade seria preciso reconverter o FAT_DEMANDA
-- do zero forcando o tipo na escrita do Parquet; nao vale a pena agora,
-- FLOAT tem precisao suficiente pra esse caso de uso.
-- Nota: ID_GEOGRAFIA_RPE aqui corresponde a ID_BRICK_RPE em
-- vw_dim_geografia, nomes diferentes, mesma chave.
CREATE VIEW vw_fat_demanda AS
SELECT
    CAST(linhas.filepath(1) AS BIGINT) AS ID_PERIODO,
    linhas.*
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/fat_demanda/ID_PERIODO=*/*.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PROVEDOR         BIGINT,
    ID_PRODUTO          BIGINT,
    ID_PDV              BIGINT,
    ID_GEOGRAFIA_RPE     BIGINT,
    ID_CANAL             BIGINT,
    QT_UNIDADE            BIGINT,
    RS_PC                 FLOAT,
    RS_PF                 FLOAT
) AS linhas;
GO

-- vw_fat_contagem_pdv: mesmo caso do ID_PERIODO acima.
CREATE VIEW vw_fat_contagem_pdv AS
SELECT
    CAST(linhas.filepath(1) AS BIGINT) AS ID_PERIODO,
    linhas.*
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/fat_contagem_pdv/ID_PERIODO=*/*.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PROVEDOR    BIGINT,
    ID_BRICK_RPE    BIGINT,
    ID_CANAL         BIGINT,
    QT_PDV            BIGINT
) AS linhas;
GO

CREATE VIEW vw_dim_periodo AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_PERIODO.parquet',
    FORMAT = 'PARQUET'
) AS linhas;
GO

-- DIM_PRODUTO: CD_EAN, CD_FCC e CD_NEC_1 vieram inferidos como bigint
-- (perdem zero a esquerda), diferente dos demais campos "CD_*" da
-- mesma tabela, que ja vieram varchar. Forcados para VARCHAR(8000).
CREATE VIEW vw_dim_produto AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_PRODUTO.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PRODUTO                  BIGINT,
    CD_FCC                      VARCHAR(8000),
    DS_PRODUTO                  VARCHAR(8000),
    DS_PRODUTO_LONGO            VARCHAR(8000),
    DS_MARCA                    VARCHAR(8000),
    DS_FAMILIA                  VARCHAR(8000),
    CD_EAN                      VARCHAR(8000),
    DS_ETICO                    VARCHAR(8000),
    CD_GMRS                     VARCHAR(8000),
    DS_LABORATORIO               VARCHAR(8000),
    DS_CORPORACAO                VARCHAR(8000),
    CD_CLASSE_4                  VARCHAR(8000),
    DS_CLASSE_4                  VARCHAR(8000),
    CD_CLASSE_3                  VARCHAR(8000),
    DS_CLASSE_3                  VARCHAR(8000),
    CD_CLASSE_2                  VARCHAR(8000),
    DS_CLASSE_2                  VARCHAR(8000),
    CD_CLASSE_1                  VARCHAR(8000),
    DS_CLASSE_1                  VARCHAR(8000),
    CD_NEC_4                     VARCHAR(8000),
    DS_NEC_4                     VARCHAR(8000),
    CD_NEC_3                     VARCHAR(8000),
    DS_NEC_3                     VARCHAR(8000),
    CD_NEC_2                     VARCHAR(8000),
    DS_NEC_2                     VARCHAR(8000),
    CD_NEC_1                     VARCHAR(8000),
    DS_NEC_1                     VARCHAR(8000),
    CD_FORMA_3                   VARCHAR(8000),
    DS_FORMA_3                   VARCHAR(8000),
    CD_FORMA_2                   VARCHAR(8000),
    DS_FORMA_2                   VARCHAR(8000),
    CD_FORMA_1                   VARCHAR(8000),
    DS_FORMA_1                   VARCHAR(8000),
    DS_MOLECULA                  VARCHAR(8000),
    DS_SETOR_NEC_ABERTO          VARCHAR(8000),
    DS_AREAS_DA_FARMACIA         VARCHAR(8000),
    FL_NOVO_PRODUTO              VARCHAR(8000),
    FL_PBM                       VARCHAR(8000),
    FL_FARMACIA_POPULAR          VARCHAR(8000),
    FL_CRONICO                   VARCHAR(8000),
    FL_CONTROLADO                VARCHAR(8000),
    CD_PERIODO_DESCONTINUACAO    BIGINT
) AS linhas;
GO

-- DIM_PDV: CD_CNPJ veio como bigint, mas CNPJ tem 14 digitos e pode ter
-- zero a esquerda -- o mais critico dos achados desse lote.
CREATE VIEW vw_dim_pdv AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_PDV.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_PDV          BIGINT,
    DS_PDV           VARCHAR(8000),
    CD_CNPJ           VARCHAR(8000),
    DS_PROPRIO         VARCHAR(8000),
    DS_BANDEIRA         VARCHAR(8000)
) AS linhas;
GO

-- DIM_GEOGRAFIA: campos CD_* forcados para texto.
CREATE VIEW vw_dim_geografia AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_GEOGRAFIA_RPE.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_BRICK_RPE               BIGINT,
    CD_BRICK_RPE                VARCHAR(8000),
    DS_BRICK_RPE                 VARCHAR(8000),
    CD_ESTADO                     VARCHAR(8000),
    CD_UF                          VARCHAR(8000),
    DS_ESTADO                       VARCHAR(8000),
    CD_REGIAO                        VARCHAR(8000),
    DS_REGIAO                         VARCHAR(8000),
    CD_REGIAO_INTERMEDIARIA            VARCHAR(8000),
    DS_REGIAO_INTERMEDIARIA             VARCHAR(8000),
    FL_AREA_TRABALHADA                   VARCHAR(8000)
) AS linhas;
GO

-- DIM_CANAL: CD_CANAL forcado para texto. DS_CANAL_N1..N3_ORIGEM/DESTINO
-- vieram como int por estarem vazios na tabela hoje (so 3 linhas); como
-- sao campos DS_ (descricao), forcados para varchar por consistencia.
CREATE VIEW vw_dim_canal AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_CANAL.parquet',
    FORMAT = 'PARQUET'
)
WITH (
    ID_CANAL                BIGINT,
    CD_CANAL                 VARCHAR(8000),
    DS_CANAL                  VARCHAR(8000),
    DS_CANAL_N1_ORIGEM         VARCHAR(8000),
    DS_CANAL_N2_ORIGEM          VARCHAR(8000),
    DS_CANAL_N3_ORIGEM           VARCHAR(8000),
    DS_CANAL_N1_DESTINO           VARCHAR(8000),
    DS_CANAL_N2_DESTINO            VARCHAR(8000),
    DS_CANAL_N3_DESTINO             VARCHAR(8000),
    DS_TIPO_INFO                     VARCHAR(8000)
) AS linhas;
GO

-- DIM_PROVEDOR: nenhum problema encontrado, todos os tipos ja vieram corretos.
CREATE VIEW vw_dim_provedor AS
SELECT *
FROM OPENROWSET(
    BULK 'https://stintercronbi.dfs.core.windows.net/bronze/iqvia/parquet/dimensoes/RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM_PROVEDOR.parquet',
    FORMAT = 'PARQUET'
) AS linhas;
GO
