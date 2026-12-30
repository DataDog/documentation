---
description: Instale el SDK de DDOT para Python o el SDK original de OpenTelemetry
  para Python, inicie su aplicación con el lanzador correspondiente, configúrela con
  variables de entorno y envíe trazas, métricas y registros a través de OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Cree tramos personalizados con la API de OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/python/
  tag: Sitio externo
  text: Instrumentación sin código de OpenTelemetry para Python
title: Instrumente aplicaciones de Python con OpenTelemetry
---
## Descripción general {#overview}

Instrumente una aplicación de Python instalando un SDK de OpenTelemetry para Python e iniciando la aplicación con el lanzador del SDK de OpenTelemetry. El SDK de OpenTelemetry instrumenta los marcos y bibliotecas compatibles sin cambios en el código. Envía trazas, métricas y registros a través de OTLP a un OpenTelemetry Collector.

- **SDK de DDOT para Python** (Vista previa): el paquete `ddtrace`, iniciado con `ddtrace-run`, con las variables de entorno que activan la exportación OTLP y las OpenTelemetry Semantic Conventions. Añade [capacidades específicas de Datadog](#enable-datadog-specific-capabilities).
- **SDK original de OpenTelemetry para Python**: el paquete `opentelemetry-distro` del proyecto OpenTelemetry, iniciado con `opentelemetry-instrument`.

## Instale y ejecute {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

**Requisitos previos**

- Un [entorno de ejecución de Python compatible][30].
- El SDK de DDOT para Python:
  - **Versión mínima**: v4.17.0. `pip install` obtiene la versión más reciente.
  - **Protocolos compatibles**: `http/protobuf`, `http/json`, `grpc`. Establezca `OTEL_EXPORTER_OTLP_PROTOCOL` explícitamente, como lo hace el ejemplo. El valor predeterminado de `ddtrace` es `http/protobuf` para trazas, pero `grpc` para métricas y registros. La exportación de métricas y registros a través de `grpc` a un punto de conexión HTTP, como el puerto 4318, falla sin mostrar ningún error.
  <!-- Update when ddtrace 4.18.0 is generally available (the fix is in v4.18.0rc1, as of 2026-12-08): http/protobuf becomes the default for every signal. Then drop the explanation above and the comment on OTEL_EXPORTER_OTLP_PROTOCOL in the example, and consider 4.18.0 as the minimum version. -->
- Un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda el [DDOT Collector][31], que se encuentra en versión preliminar. El [OpenTelemetry Collector original][32] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.
- Recomendado: un [Datadog Agent para los complementos del SDK de DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), como Live Debugger y Continuous Profiler.


[30]: /es/tracing/trace_collection/compatibility/python/
[31]: /es/opentelemetry/setup/ddot_collector/
[32]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, los marcadores de posición `<OTEL_COLLECTOR_HOST>` y `<DATADOG_AGENT_HOST>`, y `app.py` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   # Required: ddtrace exports metrics and logs over grpc by default
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `logging` module's logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Instale el SDK de DDOT para Python, con los paquetes de OpenTelemetry para métricas OTLP:

   ```shell
   pip install "ddtrace[opentelemetry]"
   ```

3. Inicie la aplicación con el SDK de DDOT:

   ```shell
   ddtrace-run python app.py
   ```

Mantenga las cuatro variables que activan los SDK de DDOT. El `opentelemetry` adicional instala el SDK de OpenTelemetry y los paquetes del exportador OTLP que el SDK de DDOT para Python utiliza para las métricas.

Con `DD_LOGS_INJECTION=true`, el SDK de DDOT agrega los ID de traza y de tramo a los registros que escribe su aplicación. Los registros recopilados de archivos o de la salida estándar se correlacionan entonces con las trazas. El atributo de recurso `datadog.log.source` activa la [canalización de integración de registros][1] de Datadog que analiza estos registros. En Kubernetes, puede configurarlo con la anotación de pod `resource.opentelemetry.io/datadog.log.source` en su lugar.

Antes de ejecutar este ejemplo, [configure la recopilación desde archivos o la salida estándar][90]. Para la recopilación de registros solo mediante OTLP, establezca `DD_LOGS_OTEL_ENABLED=true` en su lugar.

[90]: /es/opentelemetry/config/log_collection/

[1]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines

El Datadog Agent solo ofrece las capacidades específicas de Datadog. Sus trazas, métricas y registros se envían al OpenTelemetry Collector, independientemente de si implementa el Datadog Agent o no. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Métricas OTLP**: El SDK de DDOT para Python las configura cuando la aplicación importa por primera vez la API de OpenTelemetry. Si su aplicación no utiliza la API de OpenTelemetry, impórtela al inicio:

```python
import opentelemetry.metrics  # noqa: F401
```


{{% /tab %}}
{{% tab "SDK original de OpenTelemetry" %}}

**Requisitos previos**

- Un entorno de ejecución de Python compatible con el [SDK original de OpenTelemetry para Python][33].
- Un receptor OTLP al que la aplicación puede acceder. Datadog recomienda el [DDOT Collector][34], que se encuentra en versión preliminar. El [OpenTelemetry Collector original][35] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.


[33]: https://github.com/open-telemetry/opentelemetry-python#python-version-support
[34]: /es/opentelemetry/setup/ddot_collector/
[35]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, el marcador de posición `<OTEL_COLLECTOR_HOST>` y `app.py` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export the logs of the Python logging module over OTLP
   export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
   ```

2. Instale el SDK original de OpenTelemetry para Python y las bibliotecas de instrumentación de sus dependencias:

   ```shell
   pip install opentelemetry-distro opentelemetry-exporter-otlp
   opentelemetry-bootstrap -a install
   ```

3. Inicie la aplicación con el SDK original de OpenTelemetry:

   ```shell
   opentelemetry-instrument python app.py
   ```

El SDK original de OpenTelemetry para Python utiliza `grpc` de forma predeterminada. El ejemplo establece `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` para que coincida con el puerto HTTP de OTLP, 4318.

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre el SDK de DDOT y el SDK original de OpenTelemetry, cambie el paquete instalado, el lanzador y las variables del SDK de DDOT. La configuración principal y su instrumentación de la API de OpenTelemetry permanecen iguales.

### Containers {#containers}

Establezca las mismas variables de entorno con `ENV` en el Dockerfile o en la especificación del contenedor. Instale los paquetes en el momento de la compilación y anteponga el lanzador al comando de inicio, por ejemplo `CMD ["ddtrace-run", "python", "app.py"]`.

## Configure {#configure}

Tanto el SDK de DDOT como el SDK original de OpenTelemetry para Python leen las variables de entorno estándar de OpenTelemetry, como `OTEL_PROPAGATORS` y `OTEL_TRACES_SAMPLER`. Usted configura los SDK de DDOT con variables de entorno. Consulte la [referencia de variables de entorno][4].

### Métricas de tiempo de ejecución {#runtime-metrics}

El SDK de DDOT para Python envía sus métricas de tiempo de ejecución (`DD_RUNTIME_METRICS_ENABLED=true`) a través de DogStatsD al Datadog Agent, en el puerto UDP 8125, no a través de OTLP. Consulte [métricas de tiempo de ejecución de OpenTelemetry][92].

<!-- Update when ddtrace 4.18.0 is generally available (OTLP runtime metrics are in v4.18.0rc1, as of 2026-12-08): with DD_RUNTIME_METRICS_ENABLED=true and DD_METRICS_OTEL_ENABLED=true, runtime metrics go over OTLP with OpenTelemetry names (cpython.gc.*, process.*). Replace this paragraph like the other language pages. -->

## Habilite capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Con el SDK de DDOT para Python, puede utilizar capacidades específicas de Datadog como:

- [Continuous Profiler][5]: perfiles de CPU, memoria y bloqueos. Requiere el Datadog Agent.
- [Database Monitoring a nivel de consulta SQL][6]: conecta las consultas de base de datos con las trazas que las ejecutan.
- [Data Streams Monitoring][7]: latencia y rendimiento de extremo a extremo de sus colas y flujos. Requiere el Datadog Agent.
- [Live Debugger][8] y [Dynamic Instrumentation][9]: inspeccione e instrumente código en ejecución desde la interfaz de usuario de Datadog, sin necesidad de volver a desplegarlo. Requieren el Datadog Agent para Remote Configuration.

Para activarlas, agregue variables como estas a las variables de entorno del SDK de DDOT anteriores:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Para conocer las capacidades, sus versiones mínimas y sus requisitos, consulte [Compatibilidad de funciones][10].

## Verifique {#verify}

1. Verifique la configuración efectiva del SDK de OpenTelemetry. Con los SDK de DDOT, ejecute `ddtrace-run --info` y revise los [registros de inicio][11].
2. Genere tráfico y luego busque los rastreos del servicio en el [Trace Explorer][12], sus métricas en el [Metrics Explorer][13] y sus registros en el [Log Explorer][14].

Si falta telemetría o hay otros problemas, consulte [Solución de problemas de instrumentación de aplicaciones][15].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /es/opentelemetry/instrument/configuration/
[5]: /es/profiler/enabling/?prog_lang=python
[6]: /es/database_monitoring/connect_dbm_and_apm/
[7]: /es/data_streams/
[8]: /es/tracing/live_debugger/
[9]: /es/tracing/trace_collection/dynamic_instrumentation/
[10]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[11]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[12]: /es/tracing/trace_explorer/
[13]: /es/metrics/explorer/
[14]: /es/logs/explorer/
[15]: /es/opentelemetry/instrument/troubleshooting/
[92]: /es/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp