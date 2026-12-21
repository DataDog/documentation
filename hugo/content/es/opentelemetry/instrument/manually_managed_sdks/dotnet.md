---
description: Instale el SDK de DDOT para .NET o el SDK de OpenTelemetry original para
  .NET, cárguelo en el entorno de ejecución de .NET, configúrelo con variables de
  entorno y envíe trazas, métricas y registros a través de OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Cree tramos personalizados con la API de OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/dotnet/
  tag: Sitio externo
  text: Instrumentación sin código de OpenTelemetry .NET
title: Instrumente aplicaciones .NET con OpenTelemetry
---
## Descripción general {#overview}

Instrumente una aplicación .NET instalando un SDK de OpenTelemetry para .NET y cargándolo en el entorno de ejecución de .NET como un generador de perfiles CLR, con variables de entorno. El SDK de OpenTelemetry instrumenta los marcos y bibliotecas compatibles sin cambios en el código. Envía trazas, métricas y registros a través de OTLP a un OpenTelemetry Collector.

- **SDK de DDOT para .NET** (Vista previa): el paquete `datadog-dotnet-apm`, con las variables de entorno que activan la exportación OTLP y OpenTelemetry Semantic Conventions. Añade [capacidades específicas de Datadog](#enable-datadog-specific-capabilities).
- **SDK de OpenTelemetry original para .NET**: la instrumentación automática de OpenTelemetry .NET del proyecto OpenTelemetry.

Esta página cubre aplicaciones de .NET (Core) y .NET 5+ en Linux. Para Windows, consulte [Windows](#windows).

## Instale y ejecute {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

**Requisitos previos**

- Un [entorno de ejecución de .NET compatible][30].
- El SDK de DDOT para .NET:
  - **Versión mínima**: v3.55.0. El ejemplo utiliza la v3.59.0.
  - **Protocolos admitidos**: `http/protobuf` (predeterminado desde v3.58.0), `http/json` (predeterminado en v3.55.0 a v3.57.x)
- Un receptor OTLP al que la aplicación puede acceder. Datadog recomienda el [DDOT Collector][31], que se encuentra en vista previa. El [OpenTelemetry Collector del proyecto original][32] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.
- Recomendado: un [Datadog Agent para los complementos del SDK de DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), como Live Debugger y Continuous Profiler.

El ejemplo instala el paquete Linux x64.


[30]: /es/tracing/trace_collection/compatibility/dotnet-core/
[31]: /es/opentelemetry/setup/ddot_collector/
[32]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, los marcadores de posición `<OTEL_COLLECTOR_HOST>` y `<DATADOG_AGENT_HOST>`, y `MyApp.dll` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Descargue e instale el SDK de DDOT para .NET:

   ```shell
   DDOT_SDK_VERSION=3.59.0
   curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
   sudo mkdir -p /opt/datadog
   sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
   sudo /opt/datadog/createLogPath.sh
   ```

3. Cargue el SDK de DDOT en el entorno de ejecución de .NET:

   ```shell
   export CORECLR_ENABLE_PROFILING=1
   export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
   export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
   export DD_DOTNET_TRACER_HOME=/opt/datadog
   ```

4. Inicie la aplicación:

   ```shell
   dotnet MyApp.dll
   ```

Mantenga las cuatro variables que activan los SDK de DDOT. Para otras arquitecturas y distribuciones (`.deb`, `.rpm`, musl, arm64), obtenga el paquete del SDK de DDOT en la [página de versiones](https://github.com/DataDog/dd-trace-dotnet/releases). En distribuciones basadas en musl como Alpine, `CORECLR_PROFILER_PATH` apunta al directorio `linux-musl-x64`.

Con `DD_LOGS_INJECTION=true`, el SDK de DDOT añade los IDs de traza y de tramo a los registros que escribe su aplicación. Los registros recopilados de archivos o de la salida estándar se correlacionan entonces con las trazas. El atributo de recurso `datadog.log.source` activa la [canalización de integración de registros][1] de Datadog que analiza estos registros. En Kubernetes, puede establecerlo con la anotación de pod `resource.opentelemetry.io/datadog.log.source` en su lugar.

**Por qué `DD_LOGS_OTEL_ENABLED=false`**: Con `DD_LOGS_OTEL_ENABLED=true`, el SDK de DDOT para .NET también exporta los registros `ILogger` a través de OTLP, junto con su salida habitual. Si también recopila la salida estándar, los mismos registros llegan a Datadog dos veces. Con la exportación de registros OTLP desactivada, cada línea de registro llega a Datadog una vez, a través de la salida estándar. Contiene los IDs de traza y de tramo que `DD_LOGS_INJECTION=true` añade.

[1]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines

El Datadog Agent solo ofrece las capacidades específicas de Datadog. Sus trazas, métricas y registros van al OpenTelemetry Collector independientemente de si despliega el Datadog Agent o no. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "SDK de OpenTelemetry del proyecto original" %}}

**Requisitos previos**

- Un entorno de ejecución de .NET compatible con la [instrumentación automática de OpenTelemetry .NET del proyecto original][33].
- Un receptor OTLP al que la aplicación puede acceder. Datadog recomienda el [DDOT Collector][34], que se encuentra en versión preliminar. El [OpenTelemetry Collector del proyecto original][35] también funciona. Usted elige el SDK de OpenTelemetry y OpenTelemetry Collector de forma independiente.


[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /es/opentelemetry/setup/ddot_collector/
[35]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, el marcador de posición `<OTEL_COLLECTOR_HOST>` y `MyApp.dll` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. Descargue e instale el SDK de OpenTelemetry del proyecto original para .NET (instrumentación automática):

   ```shell
   OTEL_DOTNET_AUTO_VERSION=v1.20.0
   curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
   VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh
   ```

3. Cargue el SDK de OpenTelemetry del proyecto original en el entorno de ejecución de .NET:

   ```shell
   chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
   . "$HOME/.otel-dotnet-auto/instrument.sh"
   ```

4. Inicie la aplicación:

   ```shell
   dotnet MyApp.dll
   ```

Para verificar el instalador antes de ejecutarlo, consulte la [documentación de OpenTelemetry](https://opentelemetry.io/docs/zero-code/dotnet/).

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre el SDK de DDOT y el SDK de OpenTelemetry del proyecto original, cambie el SDK de OpenTelemetry instalado, las variables que lo cargan en el entorno de ejecución de .NET y las variables del SDK de DDOT. La configuración principal y su instrumentación de la API de OpenTelemetry permanecen iguales.

### Containers {#containers}

Establezca las mismas variables de entorno con `ENV` en el Dockerfile o en la especificación del contenedor. Instale el SDK de OpenTelemetry en el momento de la compilación. Mantenga las variables que cargan el SDK de OpenTelemetry en el entorno de ejecución de .NET en el entorno del contenedor. Para el SDK de OpenTelemetry del proyecto original, establezca las variables que establece `instrument.sh`, enumeradas en la [documentación de OpenTelemetry .NET][6].

### Windows {#windows}

En Windows, instale el SDK de DDOT para .NET con su paquete MSI, siguiendo los pasos de instalación del [SDK de Datadog para .NET][7]. Luego, establezca la configuración principal y las variables mencionadas anteriormente que activan los SDK de DDOT. Para el SDK original de OpenTelemetry para .NET, utilice su módulo de PowerShell, `OpenTelemetry.DotNet.Auto.psm1`. Consulte la [documentación de OpenTelemetry .NET][6].

## Configure {#configure}

El SDK de DDOT y el SDK original de OpenTelemetry para .NET leen las variables de entorno estándar de OpenTelemetry, como `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS` y `OTEL_TRACES_SAMPLER`. Usted configura los SDK de DDOT con variables de entorno. Consulte la [referencia de variables de entorno][8].

### Métricas de tiempo de ejecución {#runtime-metrics}

Para exportar las métricas del entorno de ejecución de .NET a través de OTLP, con los nombres de OpenTelemetry Semantic Conventions, configure `DD_RUNTIME_METRICS_ENABLED=true`. Esto funciona en .NET 6 y versiones posteriores. Consulte [Métricas de tiempo de ejecución de OpenTelemetry][41].

## Habilite las capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Con el SDK de DDOT para .NET, puede utilizar capacidades específicas de Datadog como:

- [Continuous Profiler][9]: perfiles de CPU, memoria y bloqueos. Requiere el Datadog Agent.
- [Database Monitoring a nivel de consultas SQL][10]: conecta las consultas de bases de datos con las trazas que las ejecutan.
- [Data Streams Monitoring][11]: latencia y capacidad de procesamiento de extremo a extremo de sus colas y flujos. Requiere el Datadog Agent.
- [Live Debugger][12] y [Dynamic Instrumentation][13]: inspeccione e instrumente el código en ejecución desde la interfaz de usuario de Datadog, sin necesidad de volver a desplegarlo. Necesitan el Datadog Agent para Remote Configuration.

Para activarlas, agregue variables como estas a las variables de entorno del SDK de DDOT anteriores:

```shell
# Continuous Profiler (Linux x64)
export LD_PRELOAD="/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so${LD_PRELOAD:+:$LD_PRELOAD}"
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Para conocer las capacidades, sus versiones mínimas y sus requisitos, consulte [Feature Compatibility][14].

## Verifique {#verify}

1. Compruebe la configuración efectiva del SDK de OpenTelemetry. Con los SDK de DDOT, utilice los [registros de inicio][15].
2. Genere tráfico, luego busque las trazas del servicio en el [Trace Explorer][16], sus métricas en el [Metrics Explorer][17] y sus registros en el [Log Explorer][18].

Para la telemetría faltante y otros problemas, consulte [Solucionar problemas de instrumentación de aplicaciones][19].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /es/tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /es/opentelemetry/instrument/configuration/
[9]: /es/profiler/enabling/?prog_lang=dot_net
[10]: /es/database_monitoring/connect_dbm_and_apm/
[11]: /es/data_streams/
[12]: /es/tracing/live_debugger/
[13]: /es/tracing/trace_collection/dynamic_instrumentation/
[14]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[15]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[16]: /es/tracing/trace_explorer/
[17]: /es/metrics/explorer/
[18]: /es/logs/explorer/
[19]: /es/opentelemetry/instrument/troubleshooting/
[41]: /es/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp