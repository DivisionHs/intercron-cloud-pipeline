"""
Converte as tabelas dimensao do IQVIA (pequenas, sem coluna de periodo
relevante pra particionar) direto de TXT pra um unico Parquet cada,
mesmo padrao de separador/encoding/compressao do restante do projeto.
"""

import os
import sys

import pyarrow as pa
import pyarrow.csv as pacsv
import pyarrow.parquet as pq

SEPARATOR = ";"
ENCODING = "cp1252"
COMPRESSION = "snappy"

# Campos de codigo que a inferencia automatica do pyarrow tende a
# interpretar como numero, apagando zero a esquerda de forma silenciosa
# (confirmado em producao: CD_CNPJ "00958548000149" virou o inteiro
# 958548000149 sem erro nenhum). Forcados para string na leitura do CSV,
# antes de qualquer conversao pra Parquet - fazer isso so na view do
# Synapse depois nao adianta, o dado ja teria sido perdido aqui.
COLUNAS_FORCAR_TEXTO = {
    "CD_EAN", "CD_FCC", "CD_NEC_1",       # DIM_PRODUTO
    "CD_CNPJ",                             # DIM_PDV
    "CD_CANAL",                            # DIM_CANAL
    "CD_BRICK_RPE", "CD_ESTADO", "CD_REGIAO_INTERMEDIARIA",  # DIM_GEOGRAFIA_RPE
}

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


def converter_pasta(input_dir: str, output_dir: str, prefixo_arquivo: str) -> None:
    os.makedirs(output_dir, exist_ok=True)

    read_options = pacsv.ReadOptions(encoding=ENCODING)
    parse_options = pacsv.ParseOptions(delimiter=SEPARATOR)

    for nome in sorted(os.listdir(input_dir)):
        if not nome.startswith(prefixo_arquivo) or not nome.lower().endswith(".txt"):
            continue

        caminho_entrada = os.path.join(input_dir, nome)
        nome_saida = os.path.splitext(nome)[0] + ".parquet"
        caminho_saida = os.path.join(output_dir, nome_saida)

        with open(caminho_entrada, "r", encoding=ENCODING) as f:
            cabecalho = f.readline().strip().split(SEPARATOR)
        colunas_do_arquivo = set(cabecalho) & COLUNAS_FORCAR_TEXTO
        column_types = {coluna: pa.string() for coluna in colunas_do_arquivo}

        convert_options = pacsv.ConvertOptions(
            strings_can_be_null=True,
            column_types=column_types,
        )

        tabela = pacsv.read_csv(
            caminho_entrada,
            read_options=read_options,
            parse_options=parse_options,
            convert_options=convert_options,
        )
        pq.write_table(tabela, caminho_saida, compression=COMPRESSION, use_dictionary=True)

        aviso = f" (forcado texto: {', '.join(sorted(colunas_do_arquivo))})" if colunas_do_arquivo else ""
        print(f"📦 {nome} → {nome_saida} ({tabela.num_rows:,} linhas){aviso}")

    print("✅ Dimensoes convertidas.")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Uso: python converter_dimensoes_iqvia.py <pasta_entrada> <pasta_saida> <prefixo_arquivo>")
        print('Exemplo: python converter_dimensoes_iqvia.py ./Agosto ./saida/dimensoes RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_DIM')
        sys.exit(1)

    converter_pasta(sys.argv[1], sys.argv[2], sys.argv[3])
