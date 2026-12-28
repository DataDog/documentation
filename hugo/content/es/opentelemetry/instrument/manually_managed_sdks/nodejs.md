---
description: Instale el SDK de DDOT para Node.js o el SDK original de OpenTelemetry
  para Node.js, cárguelo con --require, configúrelo con variables de entorno y envíe
  trazas, métricas y registros a través de OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Cree tramos personalizados con la API de OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/js/
  tag: Sitio externo
  text: Instrumentación sin código de OpenTelemetry para JavaScript
title: Instrumente aplicaciones de Node.js con OpenTelemetry
---
## Descripción general {#overview}

Instrumente una aplicación de Node.js instalando un SDK de OpenTelemetry para Node.js y cargándolo antes del código de la aplicación con `--require`. El SDK de OpenTelemetry instrumenta los marcos y bibliotecas compatibles sin realizar cambios en el código. Envía trazas, métricas y registros a través de OTLP a un Colector de OpenTelemetry.

- **SDK de DDOT para Node.js** (Vista previa): el paquete `dd-trace`, con las variables de entorno que activan la exportación OTLP y las Convenciones Semánticas de OpenTelemetry. Añade [capacidades específicas de Datadog](#enable-datadog-specific-capabilities).
- **SDK original de OpenTelemetry para Node.js**: el paquete `@opentelemetry/auto-instrumentations-node` del proyecto OpenTelemetry.

## Instale y ejecute {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

**Requisitos previos**

- Un [entorno de ejecución de Node.js compatible][30]: Node.js 22 o posterior para el SDK de DDOT para Node.js v6, o Node.js 18 o posterior para la línea de versiones v5. En un entorno de ejecución más antiguo, el SDK de DDOT para Node.js v6 no se carga ni genera un registro de error. En Node.js 18 y 20, utilice la línea de versiones v5.
- El SDK de DDOT para Node.js:
  - **Versión mínima**: v6.0.0, o v5.110.0 en la línea de versiones v5. `npm install dd-trace` obtiene la versión v6 más reciente. En Node.js 18 o 20, use `npm install dd-trace@5`.
  - **Protocolos admitidos**: `http/json`
- Un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda el [Colector DDOT][31], que se encuentra en vista previa. El [Colector de OpenTelemetry ascendente][32] también funciona. Usted elige el SDK de OpenTelemetry y el Colector de OpenTelemetry de forma independiente.
- Recomendado: un [Datadog Agent para los complementos del SDK de DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), como Live Debugger y Continuous Profiler.


[30]: /es/tracing/trace_collection/compatibility/nodejs/
[31]: /es/opentelemetry/setup/ddot_collector/
[32]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, los marcadores de posición `<OTEL_COLLECTOR_HOST>` y `<DATADOG_AGENT_HOST>`, y `app.js` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would turn off the log injection.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Instale el SDK de DDOT para Node.js:

   ```shell
   npm install dd-trace
   ```

3. Inicie la aplicación con el SDK de DDOT:

   ```shell
   node --require dd-trace/init app.js
   ```

Mantenga las cuatro variables que activan los SDK de DDOT.

Con `DD_LOGS_INJECTION=true`, el SDK de DDOT agrega los ID de traza y de tramo a los registros que escribe su aplicación. Los registros recopilados de archivos o de la salida estándar se correlacionan entonces con las trazas. El atributo de recurso `datadog.log.source` activa la [canalización de integración de registros][2] de Datadog que analiza estos registros. En Kubernetes, puede configurarlo con la anotación de pod `resource.opentelemetry.io/datadog.log.source` en su lugar.

**Por qué `DD_LOGS_OTEL_ENABLED=false`**: Con `DD_LOGS_OTEL_ENABLED=true`, el SDK de DDOT para Node.js desactiva la inyección de registros, incluso con `DD_LOGS_INJECTION=true`. Los registros recopilados de la salida estándar pierden entonces sus ID de traza y de tramo. Con la exportación de registros OTLP desactivada, estos registros mantienen su correlación entre trazas y registros.

[2]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines

El Datadog Agent solo ofrece las capacidades específicas de Datadog. Sus trazas, métricas y registros van al Colector de OpenTelemetry independientemente de si implementa el Datadog Agent o no. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Tramos creados con la API de OpenTelemetry**: Si su aplicación crea tramos con la API de OpenTelemetry, registre el `TracerProvider` del SDK de DDOT al inicio de la aplicación, antes del código que crea los tramos. El SDK de DDOT registra por sí mismo las API de métricas y registros de OpenTelemetry. Para ver ejemplos completos, consulte [Use la API de OpenTelemetry con los SDK de DDOT][1].

```javascript
const tracer = require('dd-trace')
new tracer.TracerProvider().register()
```

[1]: /es/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js

{{% /tab %}}
{{% tab "SDK de OpenTelemetry ascendente" %}}

**Requisitos previos**

- Un entorno de ejecución de Node.js [compatible con el SDK de OpenTelemetry ascendente para JavaScript][33].
- Un receptor OTLP al que la aplicación puede acceder. Datadog recomienda el [Colector DDOT][34], que se encuentra en versión preliminar. El [Colector de OpenTelemetry ascendente][35] también funciona. Usted elige el SDK de OpenTelemetry y el Colector de OpenTelemetry de forma independiente.


[33]: https://github.com/open-telemetry/opentelemetry-js#supported-runtimes
[34]: /es/opentelemetry/setup/ddot_collector/
[35]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, el marcador de posición `<OTEL_COLLECTOR_HOST>` y `app.js` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Instale el SDK de OpenTelemetry ascendente para Node.js:

   ```shell
   npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
   ```

3. Inicie la aplicación con el SDK de OpenTelemetry ascendente:

   ```shell
   node --require @opentelemetry/auto-instrumentations-node/register app.js
   ```

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre el SDK de DDOT y el SDK de OpenTelemetry ascendente, cambie el paquete instalado, el módulo `--require` y las variables del SDK de DDOT. La configuración principal y su instrumentación de la API de OpenTelemetry permanecen iguales.

### Containers {#containers}

Establezca las mismas variables de entorno con `ENV` en el Dockerfile o en la especificación del contenedor. Instale el paquete en el momento de la compilación y añada `--require` al comando de inicio o a `NODE_OPTIONS`, por ejemplo `NODE_OPTIONS="--require dd-trace/init"`.

## Configure {#configure}

Tanto el SDK de DDOT como el SDK de OpenTelemetry ascendente para Node.js leen las variables de entorno estándar de OpenTelemetry, como `OTEL_PROPAGATORS` y `OTEL_TRACES_SAMPLER`. Configure los SDK de DDOT con variables de entorno. Consulte la [referencia de variables de entorno][5].

### Métricas de tiempo de ejecución {#runtime-metrics}

Para exportar las métricas de tiempo de ejecución de Node.js a través de OTLP, con nombres de las convenciones semánticas de OpenTelemetry, establezca `DD_RUNTIME_METRICS_ENABLED=true`. Consulte [Métricas de tiempo de ejecución de OpenTelemetry][41].

## Habilite las capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Con el SDK de DDOT para Node.js, puede utilizar capacidades específicas de Datadog como:

- [Continuous Profiler][6]: perfiles de CPU y memoria. Requiere el Datadog Agent.
- [Database Monitoring a nivel de consulta SQL][7]: conecta las consultas de la base de datos con las trazas que las ejecutan.
- [Data Streams Monitoring][8]: latencia y rendimiento de extremo a extremo de sus colas y flujos. Requiere el Datadog Agent.
- [Live Debugger][9] y [Dynamic Instrumentation][10]: inspeccione e instrumente el código en ejecución desde la interfaz de usuario de Datadog, sin necesidad de volver a implementarlo. Necesitan el Datadog Agent para Remote Configuration.

Para activarlos, agregue variables como estas a las variables de entorno del SDK de DDOT anteriores:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

Para conocer las capacidades, sus versiones mínimas y sus requisitos, consulte [Compatibilidad de funciones][11].

## Verifique {#verify}

1. Compruebe la configuración efectiva del SDK de OpenTelemetry. Con los SDK de DDOT, utilice los [registros de inicio][12].
2. Genere tráfico, luego busque los seguimientos del servicio en el [Trace Explorer][13], sus métricas en el [Metrics Explorer][14] y sus registros en el [Log Explorer][15].

Para telemetría faltante y otros problemas, consulte [Solución de problemas de instrumentación de aplicaciones][16].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /es/opentelemetry/instrument/configuration/
[6]: /es/profiler/enabling/?prog_lang=node
[7]: /es/database_monitoring/connect_dbm_and_apm/
[8]: /es/data_streams/
[9]: /es/tracing/live_debugger/
[10]: /es/tracing/trace_collection/dynamic_instrumentation/
[11]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[12]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[13]: /es/tracing/trace_explorer/
[14]: /es/metrics/explorer/
[15]: /es/logs/explorer/
[16]: /es/opentelemetry/instrument/troubleshooting/
[41]: /es/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp