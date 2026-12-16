---
description: Adjunte el agente de Java del SDK de DDOT o el agente de Java del SDK
  de OpenTelemetry upstream a su JVM, configúrelo con variables de entorno y envíe
  trazas, métricas y registros a través de OTLP.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: Documentación
  text: Cree tramos personalizados con la API de OpenTelemetry
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
- link: https://opentelemetry.io/docs/zero-code/java/agent/
  tag: Sitio externo
  text: Agente de Java de OpenTelemetry
title: Instrumente aplicaciones Java con OpenTelemetry
---
## Descripción general {#overview}

Instrumente una aplicación Java adjuntando el agente de Java de un SDK de OpenTelemetry a la JVM con `-javaagent`. El agente de Java instrumenta los frameworks y bibliotecas compatibles sin realizar cambios en el código. Envía trazas, métricas y registros a través de OTLP a un OpenTelemetry Collector.

- **SDK de DDOT para Java** (Vista previa): el JAR `dd-java-agent`, con las variables de entorno que activan la exportación OTLP y las Convenciones Semánticas de OpenTelemetry. Añade [capacidades específicas de Datadog](#enable-datadog-specific-capabilities).
- **SDK de OpenTelemetry upstream para Java**: el JAR `opentelemetry-javaagent` del proyecto OpenTelemetry.

## Instale y ejecute {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "SDK de DDOT" %}}

**Requisitos previos**

- Un [entorno de ejecución de Java compatible][30].
- El SDK de DDOT para Java:
  - **Versión mínima**: v1.68.0. El comando de descarga en el ejemplo obtiene la versión más reciente.
  - **Protocolos compatibles**: `http/protobuf` (predeterminado), `grpc`, `http/json`
- Un receptor OTLP al que la aplicación pueda acceder. Datadog recomienda el [DDOT Collector][31], que se encuentra en versión preliminar. El [OpenTelemetry Collector upstream][32] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.
- Recomendado: un [Datadog Agent para los complementos del SDK de DDOT](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), como Live Debugger y Continuous Profiler.


[30]: /es/tracing/trace_collection/compatibility/java/
[31]: /es/opentelemetry/setup/ddot_collector/
[32]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, los marcadores de posición `<OTEL_COLLECTOR_HOST>` y `<DATADOG_AGENT_HOST>`, y `my-app.jar` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: add the trace and span IDs to application logs, for trace-log correlation
   export DD_LOGS_INJECTION=true

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Descargue el agente de Java del SDK de DDOT:

   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

3. Inicie la aplicación con el agente de Java del SDK de DDOT:

   ```shell
   java -javaagent:./dd-java-agent.jar -jar my-app.jar
   ```

Mantenga las cuatro variables que activan los SDK de DDOT y `DD_LOGS_OTEL_ENABLED=true`.

Con `DD_LOGS_INJECTION=true`, el SDK de DDOT agrega los ID de traza y de tramo a los registros que escribe su aplicación. Los registros recopilados de archivos o de la salida estándar se correlacionan entonces con las trazas. El atributo de recurso `datadog.log.source` activa la [canalización de integración de registros][1] de Datadog que analiza estos registros. En Kubernetes, puede establecerlo con la anotación de pod `resource.opentelemetry.io/datadog.log.source` en su lugar.

Con `DD_LOGS_OTEL_ENABLED=true`, el SDK de DDOT para Java utiliza OTLP para exportar los registros que la aplicación emite con la API de registros de OpenTelemetry. No exporta eventos de Log4j 2, Logback o `java.util.logging`. Recopílelos de la salida estándar o de archivos, con inyección de registros.

[1]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines

El Datadog Agent solo ofrece las capacidades específicas de Datadog. Sus trazas, métricas y registros van al OpenTelemetry Collector, independientemente de si implementa el Datadog Agent o no. Consulte [El Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "SDK de OpenTelemetry upstream" %}}

**Requisitos previos**

- Un entorno de ejecución de Java compatible con el [agente Java del SDK de OpenTelemetry upstream][33].
- Un receptor OTLP al que la aplicación puede acceder. Datadog recomienda el [DDOT Collector][34], que se encuentra en versión preliminar. El [OpenTelemetry Collector upstream][35] también funciona. Usted elige el SDK de OpenTelemetry y el OpenTelemetry Collector de forma independiente.


[33]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/supported-libraries.md#jvms-and-operating-systems
[34]: /es/opentelemetry/setup/ddot_collector/
[35]: /es/opentelemetry/setup/collector_exporter/

1. Establezca las variables de entorno. Reemplace `my-service`, los atributos de recurso, el marcador de posición `<OTEL_COLLECTOR_HOST>` y `my-app.jar` con sus valores.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. Descargue el agente Java del SDK de OpenTelemetry upstream:

   ```shell
   curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'
   ```

3. Inicie la aplicación con el agente Java del SDK de OpenTelemetry upstream:

   ```shell
   java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
   ```

{{% /tab %}}
{{< /tabs >}}

Para cambiar entre el SDK de DDOT y el SDK de OpenTelemetry upstream, cambie el JAR y las variables del SDK de DDOT. La configuración principal y su instrumentación de la API de OpenTelemetry permanecen iguales.

### Containers y servidores de aplicaciones {#containers-and-application-servers}

- **Containers**: establezca las mismas variables de entorno con `ENV` en el Dockerfile o en la especificación del contenedor. Descargue el JAR en el momento de la compilación y añada `-javaagent` al comando de inicio o a `JAVA_TOOL_OPTIONS`.
- **Servidores de aplicaciones**: pase `-javaagent` de la forma en que su servidor lo espera, por ejemplo `CATALINA_OPTS` para Tomcat o `JAVA_OPTS` para Spring Boot. Para obtener instrucciones específicas del servidor, consulte [Añada el SDK de Java a la JVM][4]. Se aplican a ambos agentes de Java.

## Configure {#configure}

El SDK de DDOT y el SDK de OpenTelemetry upstream para Java leen las variables de entorno estándar de OpenTelemetry, como `OTEL_EXPORTER_OTLP_PROTOCOL` (`http/protobuf` de forma predeterminada), `OTEL_PROPAGATORS` y `OTEL_TRACES_SAMPLER`. Configure los SDK de DDOT con variables de entorno o propiedades del sistema. Consulte la [referencia de variables de entorno][5].

### Métricas de tiempo de ejecución {#runtime-metrics}

El SDK de DDOT para Java exporta las métricas de tiempo de ejecución de la JVM a través de OTLP, en la misma exportación que las métricas de la aplicación. Utilizan nombres de Convenciones Semánticas de OpenTelemetry, como `jvm.memory.used` y `jvm.gc.duration`. Están activadas de forma predeterminada (`DD_RUNTIME_METRICS_ENABLED`). Consulte [Métricas de tiempo de ejecución de OpenTelemetry][41].

Las métricas de integración de JMXFetch, como las métricas de JMX de Tomcat o Kafka, pasan a través de DogStatsD hacia el Datadog Agent. Mantenga el puerto UDP 8125 del Datadog Agent accesible desde la carga de trabajo.

## Habilite las capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Con el SDK de DDOT para Java, puede utilizar capacidades específicas de Datadog como:

- [Continuous Profiler][6]: perfiles de CPU, memoria y bloqueos. Requiere el Datadog Agent.
- [Database Monitoring a nivel de consulta SQL][7]: conecta las consultas de base de datos con las trazas que las ejecutan.
- [Data Streams Monitoring][8]: latencia y rendimiento de extremo a extremo de sus colas y flujos. Requiere el Datadog Agent.
- [Live Debugger][9] y [Dynamic Instrumentation][10]: inspeccione e instrumente código en ejecución desde la interfaz de usuario de Datadog, sin necesidad de volver a implementar. Necesitan el Datadog Agent para Remote Configuration.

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

Para conocer las capacidades, sus versiones mínimas y sus requisitos, consulte [Feature Compatibility][11].

## Verifique {#verify}

1. Verifique la configuración efectiva del SDK de OpenTelemetry. Con los SDK de DDOT, utilice los [registros de inicio][12].
2. Genere tráfico y luego busque las trazas del servicio en el [Trace Explorer][13], sus métricas en el [Metrics Explorer][14] y sus registros en el [Log Explorer][15].

Si falta telemetría o surgen otros problemas, consulte [Solucionar problemas de instrumentación de aplicaciones][16].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /es/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[5]: /es/opentelemetry/instrument/configuration/
[6]: /es/profiler/enabling/?prog_lang=java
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