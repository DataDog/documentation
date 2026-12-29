---
aliases:
- /es/cloudprem/guides/send_otel_logs_observability_pipelines/
description: Envíe registros de OpenTelemetry a través de Observability Pipelines
  a BYOC for Logs en menos de 5 minutos
further_reading:
- link: /byoc-logs/quickstart/
  tag: Documentación
  text: Guía de inicio rápido de BYOC for Logs
- link: /observability_pipelines/sources/opentelemetry/
  tag: Documentación
  text: Fuente de OpenTelemetry para Observability Pipelines
- link: /byoc-logs/ingest/observability_pipelines/
  tag: Documentación
  text: Envíe registros a BYOC for Logs con Observability Pipelines
title: Envíe registros de OpenTelemetry con Observability Pipelines
---
## Descripción general {#overview}

BYOC (Bring Your Own Cloud) for Logs admite la ingesta de registros desde colectores OTEL mediante el uso de Observability Pipelines como capa de ingesta. Esta guía proporciona instrucciones paso a paso para conectar registros OTEL a BYOC, sin interrumpir su configuración de OTEL existente.

Al finalizar esta guía, podrá:
1. [Inicie BYOC localmente](#step-1-start-byoc-logs).
2. [Cree una canalización de Observability Pipelines con un procesador personalizado para agregar etiquetas](#step-2-create-an-observability-pipeline-with-the-api).
3. [Ejecute el Observability Pipelines Worker](#step-3-run-the-observability-pipelines-worker).
4. [Envíe registros de OpenTelemetry usando el SDK de Python](#step-4-send-opentelemetry-logs-using-the-python-sdk).
5. [Vea los registros etiquetados en Datadog](#step-5-view-tagged-logs-in-datadog).

## Requisitos previos {#prerequisites}

- Acceso a BYOC. Comuníquese con su equipo de cuenta de Datadog para solicitar acceso.
- **Clave de API de Datadog**: [Obtenga su clave de API][2].
- **Clave de aplicación de Datadog**: [Obtenga su clave de aplicación][3].
- **Docker**: [Instale Docker][4].
- **Python 3 y pip**: Para enviar registros OTLP de prueba.

## Paso 1: Inicie BYOC {#step-1-start-byoc-logs}

Inicie una instancia local de BYOC. Reemplace `<YOUR_API_KEY>` con su clave de API de Datadog:

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_SITE="datadoghq.com"

docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

## Paso 2: Cree una canalización de Observability Pipelines con la API {#step-2-create-an-observability-pipeline-with-the-api}

Cree una canalización con una fuente de OpenTelemetry, un procesador de filtro y un destino BYOC for Logs. Reemplace `<YOUR_APP_KEY>` con su clave de aplicación de Datadog:

```shell
export DD_APP_KEY="<YOUR_APP_KEY>"

curl -s -X POST "https://api.${DD_SITE}/api/v2/obs-pipelines/pipelines" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "attributes": {
        "name": "OTEL to BYOC Pipeline",
        "config": {
          "sources": [
            {
              "id": "otel-source",
              "type": "opentelemetry"
            }
          ],
          "processor_groups": [
            {
              "id": "main-processors",
              "enabled": true,
              "include": "*",
              "inputs": ["otel-source"],
              "processors": [
                {
                  "id": "add-tags",
                  "display_name": "Add tags",
                  "enabled": true,
                  "type": "custom_processor",
                  "include": "*",
                  "remaps": [
                    {
                      "drop_on_error": false,
                      "enabled": true,
                      "include": "*",
                      "name": "ddtags",
                      "source": ".ddtags = [\"pipeline:observability-pipelines\", \"source:opentelemetry\"]"
                    }
                  ]
                }
              ]
            }
          ],
          "destinations": [
            {
              "id": "cloudprem-dest",
              "type": "cloud_prem",
              "inputs": ["main-processors"]
            }
          ]
        }
      },
      "type": "pipelines"
    }
  }' | jq -r '.data.id'
```

Este comando devuelve el `pipeline_id`. Guárdelo para el siguiente paso.

**Nota**: El procesador personalizado añade un campo `ddtags` con etiquetas personalizadas a todos los registros a través de la configuración `remaps`.

## Paso 3: Ejecute el Observability Pipelines Worker {#step-3-run-the-observability-pipelines-worker}

Inicie el Observability Pipelines Worker usando Docker. Reemplace `<PIPELINE_ID>` con el ID del paso 2:

```shell
export PIPELINE_ID="<PIPELINE_ID>"

docker run -d \
  --name opw \
  -p 4317:4317 \
  -p 4318:4318 \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_OP_PIPELINE_ID=${PIPELINE_ID} \
  -e DD_OP_SOURCE_OTEL_GRPC_ADDRESS="0.0.0.0:4317" \
  -e DD_OP_SOURCE_OTEL_HTTP_ADDRESS="0.0.0.0:4318" \
  -e DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL="http://host.docker.internal:7280" \
  datadog/observability-pipelines-worker run
```

**Notas**:
- El Worker expone el puerto 4318 para HTTP y 4317 para gRPC.
- En macOS/Windows, use `host.docker.internal` para conectarse a BYOC en el servidor anfitrión.
- En Linux, use `--network host` en lugar de las opciones `-p` y `http://localhost:7280` para el punto de conexión.

{{< img src="/cloudprem/guides/otel-op-cloudprem/op-config.png" alt="La configuración de Observability Pipelines" style="width:100%;" >}}

## Paso 4: Envíe registros a través de Observability Pipelines {#step-4-send-logs-through-observability-pipelines}

Instale el SDK de OpenTelemetry y envíe un registro de prueba al Observability Pipelines Worker:

```shell
pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-http

python3 -c "
import time, logging
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
from opentelemetry.sdk.resources import Resource

exporter = OTLPLogExporter(endpoint='http://localhost:4318/v1/logs')
resource = Resource.create({'service.name': 'otel-demo'})
log_provider = LoggerProvider(resource=resource)
log_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))
handler = LoggingHandler(logger_provider=log_provider)
logging.getLogger().addHandler(handler)
logging.getLogger().setLevel(logging.INFO)
logging.info('Hello from OpenTelemetry via Observability Pipelines!')
time.sleep(2)
log_provider.shutdown()
print('✓ Log sent successfully!')
"
```

Para producción, configure su OpenTelemetry Collector para reenviar registros al Worker:

```yaml
exporters:
  otlphttp:
    endpoint: http://localhost:4318

service:
  pipelines:
    logs:
      receivers: [otlp]
      exporters: [otlphttp]
```

## Verifique la canalización y BYOC {#verify-the-pipeline-and-byoc-logs}

Compruebe que todos los componentes estén en ejecución:

```shell
# Check BYOC status
docker logs byoc-logs --tail 20

# Check Observability Pipelines Worker status
docker logs opw --tail 20
```

## Paso 5: Vea los registros en Datadog {#step-5-view-logs-in-datadog}

1. Vaya al [Datadog Log Explorer][5].
2. En el panel de facetas izquierdo, seleccione su índice BYOC en {{< ui >}}BYOC INDEXES{{< /ui >}}.
3. Debería ver sus registros de OpenTelemetry del servicio `otel-demo` con etiquetas personalizadas: `pipeline:observability-pipelines` y `source:opentelemetry`.

{{< img src="/cloudprem/guides/otel-op-cloudprem/cloudprem_logs.png" alt="Datos BYOC disponibles en el Datadog Log Explorer" style="width:100%;" >}}

## Próximos pasos {#next-steps}

- Configure su OpenTelemetry Collector o sus aplicaciones instrumentadas para enviar registros al Worker.
- Agregue más procesadores a su canalización (muestreo, enriquecimiento, transformación).
- Escale el despliegue del Worker para cargas de trabajo de producción.
- Consulte la [documentación de Observability Pipelines][6] para configuraciones avanzadas.

## Limpieza {#cleanup}

Para detener y eliminar los contenedores:

```shell
docker stop byoc-logs opw
docker rm byoc-logs opw
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /es/account_management/api-app-keys/#add-an-api-key-or-client-token
[3]: /es/account_management/api-app-keys/#add-application-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://app.datadoghq.com/logs
[6]: /es/observability_pipelines/