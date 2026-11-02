"""
Sobe uma pasta local (ja particionada por ID_PERIODO=AAAAMM) pro Data Lake
Gen2 da Intercron, preservando a estrutura de pastas.

Autenticacao via variavel de ambiente AZURE_STORAGE_CONNECTION_STRING
(Portal Azure -> conta stintercronbi -> Security + networking -> Access keys
-> Connection string). Nunca cole a chave direto no script ou no chat.

No PowerShell, antes de rodar:
    $env:AZURE_STORAGE_CONNECTION_STRING = "<connection string copiada do portal>"
"""

import os
import sys

from azure.storage.filedatalake import DataLakeServiceClient

CONTAINER = "bronze"

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def subir_pasta(pasta_local: str, prefixo_remoto: str) -> None:
    connection_string = os.environ.get("AZURE_STORAGE_CONNECTION_STRING")
    if not connection_string:
        raise EnvironmentError(
            "Variavel AZURE_STORAGE_CONNECTION_STRING nao definida. "
            "Pegue a connection string no Portal Azure (conta stintercronbi -> "
            "Security + networking -> Access keys) e defina antes de rodar."
        )

    service = DataLakeServiceClient.from_connection_string(connection_string)
    sistema_arquivos = service.get_file_system_client(CONTAINER)

    total = 0
    for raiz, _, arquivos in os.walk(pasta_local):
        for nome in arquivos:
            caminho_local = os.path.join(raiz, nome)
            caminho_relativo = os.path.relpath(caminho_local, pasta_local).replace("\\", "/")
            caminho_remoto = f"{prefixo_remoto}/{caminho_relativo}"

            cliente_arquivo = sistema_arquivos.get_file_client(caminho_remoto)
            with open(caminho_local, "rb") as f:
                dados = f.read()
            cliente_arquivo.upload_data(dados, overwrite=True)

            total += 1
            print(f"📦 {caminho_relativo} → {CONTAINER}/{caminho_remoto}")

    print(f"✅ {total} arquivo(s) enviados pro container '{CONTAINER}'.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Uso: python subir_para_data_lake.py <pasta_local> <prefixo_remoto>")
        print("Exemplo: python subir_para_data_lake.py ./saida/fat_demanda iqvia/parquet/fat_demanda")
        sys.exit(1)

    subir_pasta(sys.argv[1], sys.argv[2])
