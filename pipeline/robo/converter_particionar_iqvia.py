"""
Converte um TXT bruto da IQVIA (24 meses juntos) direto para Parquet
particionado por mes (ID_PERIODO), em um unico passo de streaming.

Reaproveita os parametros de leitura ja validados em csv_para_parquet_unico.py
(separador ';', streaming em blocos), mas corrige o encoding (o arquivo real
e CP1252, nao UTF-8 como estava no default antigo - confirmado pelo "Mar�o"
em vez de "Marco" ao ler DIM_PERIODO.txt como UTF-8) e particiona por
ID_PERIODO em vez de gravar um unico arquivo.
"""

import hashlib
import json
import os
import sys
import time

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

import pyarrow as pa
import pyarrow.csv as pacsv
import pyarrow.dataset as ds
import pyarrow.parquet as pq

SEPARATOR = ";"
ENCODING = "cp1252"
BLOCK_SIZE_MB = 128
PARTITION_COL = "ID_PERIODO"
COMPRESSION = "snappy"


def converter_e_particionar(input_txt: str, output_dir: str) -> None:
    if not os.path.exists(input_txt):
        raise FileNotFoundError(f"Arquivo de entrada nao encontrado:\n{input_txt}")

    read_options = pacsv.ReadOptions(
        use_threads=True,
        block_size=BLOCK_SIZE_MB * 1024 * 1024,
        encoding=ENCODING,
    )
    parse_options = pacsv.ParseOptions(delimiter=SEPARATOR)
    convert_options = pacsv.ConvertOptions(strings_can_be_null=True)

    print(f"▶️ Lendo {input_txt} em streaming (encoding={ENCODING}, separador='{SEPARATOR}')...")
    t0 = time.time()

    reader = pacsv.open_csv(
        input_txt,
        read_options=read_options,
        parse_options=parse_options,
        convert_options=convert_options,
    )

    if PARTITION_COL not in reader.schema.names:
        raise ValueError(
            f"Coluna de particao '{PARTITION_COL}' nao existe no arquivo. "
            f"Colunas encontradas: {reader.schema.names}"
        )

    os.makedirs(output_dir, exist_ok=True)

    ds.write_dataset(
        reader,
        base_dir=output_dir,
        format="parquet",
        partitioning=[PARTITION_COL],
        partitioning_flavor="hive",
        existing_data_behavior="overwrite_or_ignore",
        file_options=ds.ParquetFileFormat().make_write_options(
            compression=COMPRESSION,
            use_dictionary=True,
        ),
    )

    elapsed = time.time() - t0
    print(f"✅ Particionamento concluido em {elapsed:,.0f}s. Pastas geradas em: {output_dir}")


def gerar_manifesto(output_dir: str, manifesto_path: str) -> None:
    """Calcula SHA-256 + contagem de linhas por partição, pra permitir
    comparar na próxima entrega mensal e pular o que não mudou."""
    manifesto = {}

    for nome_pasta in sorted(os.listdir(output_dir)):
        caminho_pasta = os.path.join(output_dir, nome_pasta)
        if not os.path.isdir(caminho_pasta) or "=" not in nome_pasta:
            continue

        chave_particao = nome_pasta.split("=", 1)[1]
        hasher = hashlib.sha256()
        total_linhas = 0

        for nome_arquivo in sorted(os.listdir(caminho_pasta)):
            caminho_arquivo = os.path.join(caminho_pasta, nome_arquivo)
            with open(caminho_arquivo, "rb") as f:
                for bloco in iter(lambda: f.read(8 * 1024 * 1024), b""):
                    hasher.update(bloco)
            total_linhas += pq.ParquetFile(caminho_arquivo).metadata.num_rows

        manifesto[chave_particao] = {
            "sha256": hasher.hexdigest(),
            "linhas": total_linhas,
            "atualizado_em": time.strftime("%Y-%m-%d %H:%M:%S"),
        }
        print(f"📦 {chave_particao}: {total_linhas:,} linhas, hash {hasher.hexdigest()[:12]}...")

    with open(manifesto_path, "w", encoding="utf-8") as f:
        json.dump(manifesto, f, indent=2, ensure_ascii=False)

    print(f"✅ Manifesto salvo em: {manifesto_path}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Uso: python converter_particionar_iqvia.py <entrada.txt> <pasta_saida>")
        sys.exit(1)

    entrada = sys.argv[1]
    saida = sys.argv[2]

    converter_e_particionar(entrada, saida)
    gerar_manifesto(saida, os.path.join(saida, "manifesto.json"))
