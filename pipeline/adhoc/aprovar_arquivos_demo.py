"""
Simula o passo 'Thiago aprova' da demonstracao: le o relatorio de validacao e MOVE da pasta Entrada para a pasta Aprovados os arquivos
que nao estao REPROVADOS (APROVADO ou ATENCAO). Os reprovados continuam em Entrada, esperando a rede reenviar.
So para a demonstracao (dados ficticios): no processo real quem move e o Thiago.
Uso:  py aprovar_arquivos_demo.py <pasta_demo> <relatorio.xlsx>
"""
import os
import shutil
import sys

import openpyxl

sys.stdout.reconfigure(encoding="utf-8")
demo, relatorio = sys.argv[1], sys.argv[2]
ws = openpyxl.load_workbook(relatorio, read_only=True)["RESUMO"]
movidos = deixados = 0
for rede, arquivo, domingo, linhas, venda, situacao, erros, avisos in list(ws.iter_rows(min_row=2, values_only=True)):
    if arquivo == "(sem arquivo)":
        continue
    origem = os.path.join(demo, "Entrada", rede, arquivo)
    if situacao == "REPROVADO":
        deixados += 1
        continue
    destino = os.path.join(demo, "Aprovados", rede)
    os.makedirs(destino, exist_ok=True)
    shutil.move(origem, os.path.join(destino, arquivo))
    movidos += 1
print(f"Movidos para Aprovados: {movidos} | Ficaram em Entrada (reprovados): {deixados}")
