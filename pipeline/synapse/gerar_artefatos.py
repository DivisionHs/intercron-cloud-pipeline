"""
gerar_artefatos.py

Objetivo : gerar as definicoes (JSON) dos artefatos do Synapse que automatizam o fluxo mensal do IQVIA, para
           versionar no git e enviar ao workspace por REST (envio feito pelo comando documentado no README).
Artefatos: conjuntos de dados auxiliares (arquivo no FTP, zip no lake, marcador de mes processado),
           tres pipelines encadeados e o gatilho mensal.
             pl_mensal_iqvia              lista o FTP, filtra os ZIP do Varejo e, para cada um, chama o de baixo
             pl_pacote_iqvia              ve se o mes ja foi processado (marcador) e se o ZIP esta parado ha 2 h
             pl_pacote_iqvia_processar    copia o ZIP, descompacta, grava os parametros, liga o contêiner e espera
           (tres pipelines porque o Synapse nao deixa um Until dentro de If dentro de ForEach)
Rodar    : py -3.12 gerar_artefatos.py   (grava em ./artefatos/)
Gatilho  : criado PARADO. Mensal, dias 20 a 29, 06:00 (horario de Brasilia).
"""
import json
import os

QUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(QUI, "artefatos")
SUB = "a4c15772-6a59-4ae9-a866-f08c23abcee7"
RG = "Rg-intercron-bi"
ACI = f"https://management.azure.com/subscriptions/{SUB}/resourceGroups/{RG}/providers/Microsoft.ContainerInstance/containerGroups/aci-iqvia-job"
API_ACI = "api-version=2023-05-01"
PREFIXO = "RPE_117_FF_PCP_VAREJO_M_ASSIFARMA_"
LS_LAKE = "synapse-intercron-bi-WorkspaceDefaultStorage"


def expr(v):
    return {"value": v, "type": "Expression"}


def ds_ref(nome, **params):
    return {"referenceName": nome, "type": "DatasetReference", "parameters": {k: expr(v) for k, v in params.items()}}


def politica(timeout="0.01:00:00", retry=0):
    return {"timeout": timeout, "retry": retry, "retryIntervalInSeconds": 60, "secureInput": False, "secureOutput": False}


def dep(*nomes, cond="Succeeded"):
    return [{"activity": n, "dependencyConditions": [cond]} for n in nomes]


def get_metadata(nome, dataset, campos, depende=(), ftp=False):
    store = ({"type": "FtpReadSettings", "useBinaryTransfer": True, "disableChunking": False}
             if ftp else {"type": "AzureBlobFSReadSettings", "enablePartitionDiscovery": False})
    return {"name": nome, "type": "GetMetadata", "dependsOn": dep(*depende), "policy": politica("0.00:10:00", 1),
            "typeProperties": {"dataset": dataset, "fieldList": campos, "storeSettings": store,
                               "formatSettings": {"type": "BinaryReadSettings"}}}


def web(nome, metodo, url, depende=(), corpo=None, cabecalhos=None, recurso="https://management.azure.com/"):
    t = {"url": url, "method": metodo, "authentication": {"type": "MSI", "resource": recurso}}
    if corpo is not None:
        t["body"] = corpo
    if cabecalhos:
        t["headers"] = cabecalhos
    return {"name": nome, "type": "WebActivity", "dependsOn": dep(*depende), "policy": politica("0.00:05:00", 1),
            "typeProperties": t}


def set_var(nome, variavel, valor, depende=()):
    return {"name": nome, "type": "SetVariable", "dependsOn": dep(*depende),
            "typeProperties": {"variableName": variavel, "value": expr(valor)}}


def falha(nome, mensagem, codigo):
    return {"name": nome, "type": "Fail", "dependsOn": [], "typeProperties": {"message": mensagem, "errorCode": codigo}}


def pipeline(nome, atividades, parametros=None, variaveis=None):
    p = {"name": nome, "properties": {"activities": atividades, "annotations": ["iqvia", "mensal"]}}
    if parametros:
        p["properties"]["parameters"] = {k: {"type": "string"} for k in parametros}
    if variaveis:
        p["properties"]["variables"] = {k: {"type": "String"} for k in variaveis}
    return p


def datasets():
    return {
        "ds_ftp_iqvia_arquivo": {"properties": {
            "type": "Binary", "linkedServiceName": {"referenceName": "ls_ftp_iqvia", "type": "LinkedServiceReference"},
            "parameters": {"arquivo": {"type": "string"}},
            "typeProperties": {"location": {"type": "FtpServerLocation", "fileName": expr("@dataset().arquivo")}}}},
        "ds_bronze_zip_arquivo": {"properties": {
            "type": "Binary", "linkedServiceName": {"referenceName": LS_LAKE, "type": "LinkedServiceReference"},
            "parameters": {"periodo": {"type": "string"}, "arquivo": {"type": "string"}},
            "typeProperties": {"location": {"type": "AzureBlobFSLocation", "fileSystem": "bronze",
                                            "folderPath": expr("@concat('iqvia/entrada/zip/', dataset().periodo)"),
                                            "fileName": expr("@dataset().arquivo")}}}},
        "ds_bronze_marcador": {"properties": {
            "type": "Binary", "linkedServiceName": {"referenceName": LS_LAKE, "type": "LinkedServiceReference"},
            "parameters": {"periodo": {"type": "string"}},
            "typeProperties": {"location": {"type": "AzureBlobFSLocation", "fileSystem": "bronze",
                                            "folderPath": "iqvia/estado/processados",
                                            "fileName": expr("@concat(dataset().periodo, '.ok')")}}}},
    }


def fim_expr(estado):
    # enquanto o contêiner roda, currentState nao tem finishTime nem exitCode: ler a propriedade ausente da erro
    return f"@if(contains({estado}, 'finishTime'), string(coalesce({estado}.finishTime, '')), '')"


def codigo_expr(estado):
    return f"@if(contains({estado}, 'exitCode'), string(coalesce({estado}.exitCode, -1)), '-1')"


def pl_processar():
    P = "@pipeline().parameters.periodo"
    Z = "@pipeline().parameters.zip"
    estado = "activity('consulta_job').output.properties.containers[0].properties.instanceView.currentState"  # sem @: so um @ por expressao
    copia_zip = {"name": "cp_ftp_zip", "type": "Copy", "dependsOn": [], "policy": politica("0.03:00:00", 1),
                 "inputs": [{"referenceName": "ds_ftp_iqvia_pasta", "type": "DatasetReference", "parameters": {}}],
                 "outputs": [ds_ref("ds_bronze_entrada_zip", periodo=P)],
                 "typeProperties": {"enableStaging": False,
                                    "source": {"type": "BinarySource", "formatSettings": {"type": "BinaryReadSettings"},
                                               "storeSettings": {"type": "FtpReadSettings", "recursive": False,
                                                                 "wildcardFileName": expr(Z), "useBinaryTransfer": True,
                                                                 "disableChunking": False, "deleteFilesAfterCompletion": False}},
                                    "sink": {"type": "BinarySink", "storeSettings": {"type": "AzureBlobFSWriteSettings"}}}}
    descompacta = {"name": "cp_zip_para_txt", "type": "Copy", "dependsOn": dep("confere_tamanho"), "policy": politica("0.02:00:00", 1),
                   "inputs": [ds_ref("ds_bronze_entrada_zip_origem", periodo=P)],
                   "outputs": [ds_ref("ds_bronze_entrada_txt", periodo=P)],
                   "typeProperties": {"enableStaging": False,
                                      "source": {"type": "BinarySource",
                                                 "formatSettings": {"type": "BinaryReadSettings",
                                                                    "compressionProperties": {"type": "ZipDeflateReadSettings",
                                                                                              "preserveZipFileNameAsFolder": False}},
                                                 "storeSettings": {"type": "AzureBlobFSReadSettings", "recursive": False,
                                                                   "wildcardFileName": "*.zip", "deleteFilesAfterCompletion": False}},
                                      "sink": {"type": "BinarySink", "storeSettings": {"type": "AzureBlobFSWriteSettings"}}}}
    confere = {"name": "confere_tamanho", "type": "IfCondition", "dependsOn": dep("tam_lake"),
               "typeProperties": {"expression": expr("@equals(activity('tam_ftp').output.size, activity('tam_lake').output.size)"),
                                  "ifFalseActivities": [falha("tamanho_diferente",
                                                              "O ZIP no lake tem tamanho diferente do ZIP no FTP; a copia nao foi aceita.",
                                                              "ZIP_TAMANHO")]}}
    loop = {"name": "aguarda_job", "type": "Until", "dependsOn": dep("inicia_job"),
            "typeProperties": {
                "expression": expr("@and(equals(variables('estado_job'), 'Terminated'), not(equals(variables('fim_job'), variables('fim_anterior'))))"),
                "timeout": "0.02:30:00",
                "activities": [
                    {"name": "espera_60s", "type": "Wait", "dependsOn": [], "typeProperties": {"waitTimeInSeconds": 60}},
                    web("consulta_job", "GET", f"{ACI}?{API_ACI}", depende=("espera_60s",)),
                    set_var("set_estado", "estado_job", f"@string({estado}.state)", depende=("consulta_job",)),
                    set_var("set_fim", "fim_job", fim_expr(estado), depende=("set_estado",)),
                    set_var("set_codigo", "codigo_job", codigo_expr(estado), depende=("set_fim",)),
                ]}}
    resultado = {"name": "confere_job", "type": "IfCondition", "dependsOn": dep("aguarda_job"),
                 "typeProperties": {"expression": expr("@equals(variables('codigo_job'), '0')"),
                                    "ifFalseActivities": [falha("job_com_erro",
                                                                "O job do contêiner terminou com erro; veja bronze/iqvia/logs/<periodo>/.",
                                                                "JOB_ERRO")]}}
    atividades = [
        copia_zip,
        get_metadata("tam_ftp", ds_ref("ds_ftp_iqvia_arquivo", arquivo=Z), ["size"], depende=("cp_ftp_zip",), ftp=True),
        get_metadata("tam_lake", ds_ref("ds_bronze_zip_arquivo", periodo=P, arquivo=Z), ["size"], depende=("tam_ftp",)),
        confere,
        descompacta,
        web("grava_parametros", "PUT", "https://stintercronbi.blob.core.windows.net/bronze/iqvia/robo/job_parametros.json",
            depende=("cp_zip_para_txt",),
            corpo=expr("@concat('{\"periodo\":\"', pipeline().parameters.periodo, '\",\"publicar\":true,\"memoria_gb\":6,\"threads\":4,\"paralelo_gold\":2}')"),
            cabecalhos={"x-ms-blob-type": "BlockBlob", "x-ms-version": "2021-08-06", "Content-Type": "application/json"},
            recurso="https://storage.azure.com/"),
        web("fim_anterior_job", "GET", f"{ACI}?{API_ACI}", depende=("grava_parametros",)),
        set_var("set_fim_anterior", "fim_anterior",
                fim_expr("activity('fim_anterior_job').output.properties.containers[0].properties.instanceView.currentState"),
                depende=("fim_anterior_job",)),
        web("inicia_job", "POST", f"{ACI}/start?{API_ACI}", depende=("set_fim_anterior",), corpo="{}"),
        loop,
        resultado,
    ]
    return pipeline("pl_pacote_iqvia_processar", atividades, parametros=("periodo", "zip"),
                    variaveis=("fim_anterior", "estado_job", "fim_job", "codigo_job"))


def pl_pacote():
    Z = "@pipeline().parameters.zip"
    atividades = [
        set_var("set_periodo", "periodo", "@substring(pipeline().parameters.zip, sub(length(pipeline().parameters.zip), 10), 6)"),
        get_metadata("marcador", ds_ref("ds_bronze_marcador", periodo="@variables('periodo')"), ["exists"], depende=("set_periodo",)),
        get_metadata("meta_ftp", ds_ref("ds_ftp_iqvia_arquivo", arquivo=Z), ["lastModified", "size"], depende=("marcador",), ftp=True),
        {"name": "processa_se_novo", "type": "IfCondition", "dependsOn": dep("meta_ftp"),
         "typeProperties": {
             "expression": expr("@and(not(activity('marcador').output.exists), less(ticks(activity('meta_ftp').output.lastModified), ticks(addhours(utcnow(), -2))))"),
             "ifTrueActivities": [{"name": "executa_processar", "type": "ExecutePipeline", "dependsOn": [],
                                   "typeProperties": {"pipeline": {"referenceName": "pl_pacote_iqvia_processar", "type": "PipelineReference"},
                                                      "waitOnCompletion": True,
                                                      "parameters": {"periodo": expr("@variables('periodo')"), "zip": expr(Z)}}}]}},
    ]
    return pipeline("pl_pacote_iqvia", atividades, parametros=("zip",), variaveis=("periodo",))


def pl_mensal():
    atividades = [
        get_metadata("lista_ftp", {"referenceName": "ds_ftp_iqvia_pasta", "type": "DatasetReference", "parameters": {}},
                     ["childItems"], ftp=True),
        {"name": "filtra_zip", "type": "Filter", "dependsOn": dep("lista_ftp"),
         "typeProperties": {"items": expr("@activity('lista_ftp').output.childItems"),
                            "condition": expr(f"@and(equals(item().type, 'File'), and(startswith(item().name, '{PREFIXO}'), endswith(item().name, '.zip')))")}},
        {"name": "para_cada_zip", "type": "ForEach", "dependsOn": dep("filtra_zip"),
         "typeProperties": {"items": expr("@activity('filtra_zip').output.Value"), "isSequential": True,
                            "activities": [{"name": "executa_pacote", "type": "ExecutePipeline", "dependsOn": [],
                                            "typeProperties": {"pipeline": {"referenceName": "pl_pacote_iqvia", "type": "PipelineReference"},
                                                               "waitOnCompletion": True,
                                                               "parameters": {"zip": expr("@item().name")}}}]}},
    ]
    return pipeline("pl_mensal_iqvia", atividades)


def gatilho():
    return {"name": "tg_mensal_iqvia", "properties": {
        "type": "ScheduleTrigger", "runtimeState": "Stopped",
        "pipelines": [{"pipelineReference": {"referenceName": "pl_mensal_iqvia", "type": "PipelineReference"}, "parameters": {}}],
        "typeProperties": {"recurrence": {"frequency": "Month", "interval": 1, "startTime": "2026-11-20T06:00:00",
                                          "timeZone": "E. South America Standard Time",
                                          "schedule": {"monthDays": list(range(20, 30)), "hours": [6, 14], "minutes": [0]}}}}}


def gravar(subpasta, nome, conteudo):
    pasta = os.path.join(SAIDA, subpasta)
    os.makedirs(pasta, exist_ok=True)
    with open(os.path.join(pasta, f"{nome}.json"), "w", encoding="utf-8") as f:
        json.dump(conteudo, f, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    for n, d in datasets().items():
        gravar("datasets", n, d)
    for p in (pl_processar(), pl_pacote(), pl_mensal()):
        gravar("pipelines", p["name"], {"properties": p["properties"]})
    g = gatilho()
    gravar("triggers", g["name"], {"properties": g["properties"]})
    print("gerado em", SAIDA)
