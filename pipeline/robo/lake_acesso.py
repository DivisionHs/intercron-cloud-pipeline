"""
lake_acesso.py

Objetivo : acesso ao Data Lake da Intercron (conta stintercronbi) para os scripts do robo,
           com duas formas de autenticar, nesta ordem:
           1. cadeia de conexao: de um arquivo (--credencial-arquivo) ou da variavel de ambiente
              AZURE_STORAGE_CONNECTION_STRING. Uso local e em testes.
           2. identidade gerenciada do contêiner (sem segredo em lugar nenhum). Uso na nuvem.
Nunca imprime a credencial: mensagens de erro passam por limpar().
"""
import os
import re

CONTA = "stintercronbi"


def cadeia_de_conexao(credencial_arquivo=None):
    if credencial_arquivo:
        with open(credencial_arquivo, encoding="utf-8") as f:
            cadeia = f.read().strip()
        if "SharedAccessSignature" not in cadeia and "AccountKey" not in cadeia:
            raise SystemExit("O arquivo da credencial nao tem uma cadeia de conexao valida.")
        return cadeia
    return os.environ.get("AZURE_STORAGE_CONNECTION_STRING") or None


def segredo_duckdb(con, credencial_arquivo=None):
    """Cria o segredo do DuckDB para az://. Devolve como autenticou (texto, sem segredo)."""
    con.execute("INSTALL azure")
    con.execute("LOAD azure")
    cadeia = cadeia_de_conexao(credencial_arquivo)
    if cadeia:
        con.execute(f"CREATE OR REPLACE SECRET lake (TYPE AZURE, CONNECTION_STRING '{cadeia}')")
        return "cadeia de conexao"
    con.execute(f"CREATE OR REPLACE SECRET lake (TYPE AZURE, PROVIDER CREDENTIAL_CHAIN, "
                f"CHAIN 'managed_identity', ACCOUNT_NAME '{CONTA}')")
    return "identidade gerenciada"


def cliente_datalake(credencial_arquivo=None):
    """DataLakeServiceClient (para listar, renomear e apagar pastas)."""
    from azure.storage.filedatalake import DataLakeServiceClient
    cadeia = cadeia_de_conexao(credencial_arquivo)
    if cadeia:
        return DataLakeServiceClient.from_connection_string(cadeia)
    from azure.identity import ManagedIdentityCredential
    return DataLakeServiceClient(f"https://{CONTA}.dfs.core.windows.net", credential=ManagedIdentityCredential())


def gravar_texto(servico, caminho, texto):
    """Grava um texto (UTF-8) em bronze/<caminho>, sobrescrevendo. Para a trilha de auditoria."""
    servico.get_file_system_client("bronze").get_file_client(caminho).upload_data(
        texto.encode("utf-8"), overwrite=True)


def ler_texto(servico, caminho):
    """Le um texto (UTF-8) de bronze/<caminho>."""
    return servico.get_file_system_client("bronze").get_file_client(caminho).download_file().readall().decode("utf-8")


def limpar(texto, credencial_arquivo=None):
    """Tira a credencial de uma mensagem antes de imprimir."""
    t = str(texto)
    cadeia = cadeia_de_conexao(credencial_arquivo)
    if cadeia:
        t = t.replace(cadeia, "<credencial>")
    return re.sub(r"sig=[^&'\"\s]+", "sig=<oculto>", t)
