---
description: Compile su aplicación Go con el SDK de DDOT para Go (Orchestrion) o la
  instrumentación en tiempo de compilación de OpenTelemetry Go (otelc), configúrela
  con variables de entorno y envíe trazas, métricas y registros a través de OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Cree tramos personalizados con la API de OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
- link: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation
  tag: Código fuente
  text: Instrumentación en tiempo de compilación de OpenTelemetry Go
title: Instrumente aplicaciones Go con OpenTelemetry
---
## Descripción general {#overview}

Las aplicaciones Go incluyen el SDK de OpenTelemetry y su instrumentación durante la compilación. Una herramienta de instrumentación en tiempo de compilación puede añadirlos al binario sin cambios en su código fuente. El binario lee su configuración desde variables de entorno. Envía trazas, métricas y registros a través de OTLP a un colector de OpenTelemetry.

- **SDK de DDOT para Go** (versión preliminar): `dd-trace-go`, con las variables de entorno que activan la exportación OTLP y las convenciones semánticas de OpenTelemetry. Añade [capacidades específicas de Datadog](#enable-datadog-specific-capabilities). Datadog recomienda añadirlo en tiempo de compilación con [Orchestrion][1], su herramienta de instrumentación en tiempo de compilación. También puede configurar `dd-trace-go` y sus paquetes de integración en su código con instrumentación manual.
- **SDK original de OpenTelemetry para Go**: el SDK de OpenTelemetry para Go. Añádalo en tiempo de compilación con `otelc`, la herramienta de instrumentación en tiempo de compilación de OpenTelemetry Go, o configúrelo en su código con instrumentación manual.

## Compile y ejecute {#build-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

**Requisitos previos**

- Una [versión de Go compatible][30].
- El SDK de DDOT para Go:
  - **Versión mínima**: v2.12.0. `orchestrion pin` agrega la versión más reciente a su `go.mod`.
  - **Protocolos admitidos**: `http/protobuf`
- Un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda el [DDOT Collector][31], que se encuentra en versión preliminar. El [OpenTelemetry Collector original][32] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.
- Recomendado: un [Datadog Agent para los complementos del SDK de DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), como Live Debugger y Continuous Profiler.

Ejecute los comandos en el directorio de su módulo de Go.


[30]: /es/tracing/trace_collection/compatibility/go/
[31]: /es/opentelemetry/setup/ddot_collector/
[32]: /es/opentelemetry/setup/collector_exporter/

Datadog recomienda la instrumentación en tiempo de compilación con [Orchestrion][38]. Orchestrion instrumenta su código y todas sus dependencias, incluida la biblioteca estándar de Go, sin cambios en el código fuente.

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, los marcadores de posición `<OTEL_COLLECTOR_HOST>` y `<DATADOG_AGENT_HOST>`, y `my-app` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Instale Orchestrion y regístrelo, junto con el SDK de DDOT para Go, en su go.mod:

   ```shell
   go install github.com/DataDog/orchestrion@latest
   orchestrion pin
   ```

3. Compile la aplicación con el SDK de DDOT y luego iníciela:

   ```shell
   orchestrion go build -o my-app .
   ./my-app
   ```

Mantenga las cuatro variables que activan los SDK de DDOT y `DD_LOGS_OTEL_ENABLED=true`. Haga commit de los cambios en `go.mod`, `go.sum` y `orchestrion.tool.go` que realiza `orchestrion pin` para que cada compilación utilice las mismas versiones.

Para correlacionar los registros recopilados de archivos o de la salida estándar con las trazas, agregue los ID de traza y de tramo a sus registros con las [integraciones de registro de Go][5], por ejemplo, el hook de logrus. El atributo de recurso `datadog.log.source` activa la [canalización de integración de registros][4] de Datadog que analiza estos registros. En Kubernetes, puede configurarlo con la anotación de pod `resource.opentelemetry.io/datadog.log.source` en su lugar.

[4]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /es/tracing/other_telemetry/connect_logs_and_traces/go/

El Datadog Agent solo ofrece las capacidades específicas de Datadog. Sus trazas, métricas y registros van al OpenTelemetry Collector, independientemente de si implementa el Datadog Agent o no. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Instrumentación manual sin Orchestrion**: también puede configurar el SDK de DDOT para Go en su código, con los paquetes de integración de las bibliotecas que utiliza, por ejemplo `net/http`. Mantenga las variables de entorno anteriores. Agregue el SDK de DDOT y los paquetes de integración a su módulo, e inicie el rastreador al principio de `main`. Luego, compile y ejecute la aplicación como de costumbre:

```shell
go get github.com/DataDog/dd-trace-go/v2 \
  github.com/DataDog/dd-trace-go/contrib/net/http/v2
go build -o my-app .
./my-app
```

Para el código que inicia el rastreador, consulte [Configuración de la biblioteca][2]. Para los paquetes de integración de cada biblioteca, consulte [Requisitos de compatibilidad de Go][3].

[38]: https://github.com/DataDog/orchestrion
[2]: /es/tracing/trace_collection/library_config/go/
[3]: /es/tracing/trace_collection/compatibility/go/

{{% /tab %}}
{{% tab "SDK original de OpenTelemetry" %}}

**Requisitos previos**

- Una versión de Go compatible con el [SDK original de OpenTelemetry para Go][33]. Para la versión de Go que `otelc` requiere, consulte su [README][36].
- Un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda el [DDOT Collector][34], que se encuentra en versión preliminar. El [OpenTelemetry Collector original][35] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.

Ejecute los comandos en el directorio de su módulo de Go.


[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /es/opentelemetry/setup/ddot_collector/
[35]: /es/opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, el marcador de posición `<OTEL_COLLECTOR_HOST>` y `my-app` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Agregue otelc, la herramienta de instrumentación en tiempo de compilación de OpenTelemetry Go, como una dependencia de herramienta de su módulo:

   ```shell
   go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc
   ```

3. Compile la aplicación con el SDK original de OpenTelemetry y luego iníciela:

   ```shell
   go tool otelc go build -o my-app .
   ./my-app
   ```

Para fijar los paquetes de instrumentación en su `go.mod`, ejecute `go tool otelc pin` y confirme los archivos que genera.

**Instrumentación manual sin `otelc`**: también puede configurar el SDK original de OpenTelemetry para Go en su código, con bibliotecas de instrumentación para los paquetes que utiliza. Mantenga la configuración principal anterior, ya que los exportadores OTLP del SDK de OpenTelemetry leen las mismas variables de entorno. Agregue el SDK original de OpenTelemetry y los exportadores OTLP por HTTP a su módulo, e inicialice los proveedores de rastreador, medidor y registrador al inicio de `main`. Luego, compile y ejecute la aplicación como de costumbre:

```shell
go get go.opentelemetry.io/otel \
  go.opentelemetry.io/otel/sdk \
  go.opentelemetry.io/otel/sdk/metric \
  go.opentelemetry.io/otel/sdk/log \
  go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp \
  go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp \
  go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp
go build -o my-app .
./my-app
```

Para el código de inicialización, consulte [Instrumentación de OpenTelemetry Go][37] en la documentación de OpenTelemetry.

[37]: https://opentelemetry.io/docs/languages/go/instrumentation/

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre el SDK de DDOT y el SDK original de OpenTelemetry, cambie la herramienta de compilación y las variables del SDK de DDOT y vuelva a compilar. La configuración principal y su instrumentación de la API de OpenTelemetry permanecen iguales.

### Containers {#containers}

Establezca las mismas variables de entorno con `ENV` en el Dockerfile o en la especificación del contenedor. Compile el binario en el Dockerfile con la herramienta de compilación, por ejemplo `RUN orchestrion go build -o my-app .`. Para obtener un ejemplo completo, que incluya el almacenamiento en caché de compilación, consulte [Orchestrion en un Dockerfile][6].

En Kubernetes, el OpenTelemetry Operator no instala el SDK de OpenTelemetry en las aplicaciones Go, porque las aplicaciones Go lo incluyen en el momento de la compilación.

## Configure {#configure}

El SDK de DDOT y el SDK upstream de OpenTelemetry para Go leen las variables de entorno estándar de OpenTelemetry, como `OTEL_PROPAGATORS` y `OTEL_TRACES_SAMPLER`. Configure los SDK de DDOT con variables de entorno. Consulte la [referencia de variables de entorno][7].

### Métricas de tiempo de ejecución {#runtime-metrics}

Para exportar las métricas de tiempo de ejecución de Go a través de OTLP, con nombres de convenciones semánticas de OpenTelemetry, establezca `DD_RUNTIME_METRICS_ENABLED=true`. Consulte [Métricas de tiempo de ejecución de OpenTelemetry][41].

## Habilite las capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Con el SDK de DDOT para Go, puede utilizar capacidades específicas de Datadog como:

- [Continuous Profiler][8]: perfiles de CPU, memoria y bloqueos. Requiere el Datadog Agent.
- [Database Monitoring a nivel de consulta SQL][9]: conecta las consultas de base de datos con las trazas que las ejecutan.
- [Data Streams Monitoring][10]: latencia y capacidad de procesamiento de extremo a extremo de sus colas y flujos. Requiere el Datadog Agent.
- [Live Debugger][11] y [Dynamic Instrumentation][12]: inspeccione e instrumente el código en ejecución desde la interfaz de usuario de Datadog, sin volver a desplegarlo. Requieren el Datadog Agent para Remote Configuration.

Para activarlas, agregue variables como estas a las variables de entorno del SDK de DDOT mencionadas anteriormente:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Para conocer las capacidades, sus versiones mínimas y sus requisitos, consulte [Compatibilidad de funciones][13].

## Verifique {#verify}

1. Compruebe la configuración efectiva del SDK de OpenTelemetry. Con los SDK de DDOT, utilice los [registros de inicio][14].
2. Genere tráfico y luego encuentre las trazas del servicio en el [Trace Explorer][15], sus métricas en el [Metrics Explorer][16] y sus registros en el [Log Explorer][17].

Si falta telemetría o hay otros problemas, consulte [Solucionar problemas de instrumentación de aplicaciones][18].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/orchestrion
[6]: /es/tracing/guide/orchestrion_dockerfile/
[7]: /es/opentelemetry/instrument/configuration/
[8]: /es/profiler/enabling/?prog_lang=go
[9]: /es/database_monitoring/connect_dbm_and_apm/
[10]: /es/data_streams/
[11]: /es/tracing/live_debugger/
[12]: /es/tracing/trace_collection/dynamic_instrumentation/
[13]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[14]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[15]: /es/tracing/trace_explorer/
[16]: /es/metrics/explorer/
[17]: /es/logs/explorer/
[18]: /es/opentelemetry/instrument/troubleshooting/
[41]: /es/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp