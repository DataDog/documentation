---
algolia:
  tags:
  - otel custom instrumentation
aliases:
- /es/opentelemetry/instrument/dd_sdks/
- /es/opentelemetry/instrument/dd_otel_sdks/
- /es/opentelemetry/instrument/ddot_sdks/otlp_trace_export/
- /es/opentelemetry/instrument/dd_sdks/otlp_trace_export/
- /es/opentelemetry/instrument/dd_otel_sdks/otlp_trace_export/
description: Utilice los SDK de DDOT, la versión de Datadog de los SDK de OpenTelemetry,
  con soporte para las API de OpenTelemetry, OTLP y capacidades adicionales específicas
  de Datadog.
further_reading:
- link: /opentelemetry/compatibility/
  tag: Documentación
  text: Compatibilidad de funciones de OpenTelemetry
- link: /opentelemetry/setup/ddot_collector/
  tag: Documentación
  text: DDOT Collector
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Avance hacia OpenTelemetry a su propio ritmo con Datadog OpenTelemetry (DDOT)
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Sitio externo
  text: Instrumentación automática del OpenTelemetry Operator
title: Uso de los SDK de DDOT
---
{{< callout header="false" btn_hidden="true" >}}
Los SDK de DDOT están en Preview.
{{< /callout >}}

Los SDK de DDOT son la versión de Datadog de los SDK de OpenTelemetry. Emiten trazas, métricas y registros que siguen las convenciones semánticas de OpenTelemetry a través de OTLP. Utilizan la configuración y las herramientas de implementación estándar de OpenTelemetry, y añaden capacidades específicas de Datadog. Los SDK de DDOT están disponibles para Java, .NET, Node.js, Python y Go.

Los SDK de DDOT añaden capacidades como Live Debugger, Dynamic Instrumentation, Database Monitoring a nivel de consulta SQL, Data Streams Monitoring y Continuous Profiler. Algunas capacidades requieren el Datadog Agent. Consulte [compatibilidad de funciones][8] para obtener información sobre capacidades y requisitos adicionales.

## Requisitos previos {#prerequisites}

Instale y conecte un SDK de DDOT a su servicio, y proporcione un receptor compatible con OTLP accesible que reenvíe la telemetría a Datadog. Datadog recomienda el [DDOT Collector][export-2]. Los SDK de DDOT también funcionan bien con el [OpenTelemetry Collector upstream][export-3].

## Métodos de implementación {#deployment-methods}

Instale los SDK de DDOT de la misma manera que los SDK upstream de OpenTelemetry. Todos los métodos de instalación disponibles para los SDK upstream de OpenTelemetry funcionan para los SDK de DDOT, incluida la inyección del OpenTelemetry Operator y la instalación durante la compilación o implementación de la aplicación.

| Entorno | Método | Qué hace |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][9] | Inyecta la imagen de instrumentación automática configurada en un recurso `Instrumentation`. |
| Kubernetes, otros contenedores, hosts o entornos serverless | [instalación del paquete del SDK][5] | Instala el SDK durante la compilación o implementación de la aplicación. |

### Despliegue de Kubernetes {#kubernetes-deployment}

El recurso `Instrumentation` del OpenTelemetry Operator selecciona las imágenes del SDK inyectadas en las cargas de trabajo. Las imágenes del SDK de DDOT reemplazan las imágenes upstream predeterminadas para Java, Python, Node.js y .NET.

La [guía de instalación de Kubernetes de DDOT][14] incluye imágenes de instrumentación del SDK de OpenTelemetry, un recurso `Instrumentation` y anotaciones de carga de trabajo. Para un despliegue existente del Operator o del Collector, consulte [Adaptar una configuración existente para DDOT][15]. Para conocer los conceptos y las opciones de configuración del OpenTelemetry Operator, consulte [Instrumentación automática del OpenTelemetry Operator][9].

Las aplicaciones Go incluyen el SDK y la instrumentación durante la compilación, normalmente en el Dockerfile. Para DDOT Go, use [Orchestrion][16]. En cambio, el SDK upstream de OpenTelemetry para Go utiliza la instrumentación de OpenTelemetry para Go en tiempo de compilación (`otelc`). La anotación `instrumentation.opentelemetry.io/inject-sdk` del OpenTelemetry Operator proporciona configuración a la aplicación, pero no instala un SDK.

### Instalación de la aplicación {#application-installation}

Para instalar sin el OpenTelemetry Operator, siga las [instrucciones de instalación para su lenguaje][5] y, luego, aplique la [configuración de OpenTelemetry que aparece a continuación](#configure-opentelemetry-mode-and-export) para enviar telemetría OTLP al Collector. Algunas capacidades requieren el Datadog Agent; consulte [compatibilidad de funciones][8].

## Configurar la exportación OTLP {#configure-opentelemetry-mode-and-export}

Los SDK de DDOT envían trazas, métricas y registros mediante OTLP a un OpenTelemetry Collector. El Collector puede procesar por lotes, enriquecer y enrutar telemetría antes de exportarla a Datadog u otro backend compatible con OTLP. Estas señales no pasan por el Datadog Agent. Datadog recomienda ejecutar un Datadog Agent junto con el Collector para las capacidades específicas de Datadog de los SDK de DDOT, como Live Debugger, Dynamic Instrumentation, Data Streams Monitoring y Continuous Profiler. El Datadog Agent actúa como proxy para Remote Configuration y transporta los datos de estas capacidades, como las instantáneas de Live Debugger, las estadísticas de rutas de Data Streams Monitoring y los perfiles. No recopila telemetría central de OpenTelemetry: las trazas, las métricas y los registros siguen fluyendo a través de OTLP hacia el Collector. Consulte [compatibilidad de funciones][8] para conocer la compatibilidad con lenguajes y los requisitos de capacidad.

### Compatibilidad con lenguajes {#language-support}

Seleccione su lenguaje para ver la versión mínima del SDK y los protocolos admitidos para la exportación de trazas OTLP.

{{< programming-lang-wrapper langs="java,python,nodejs,go,.net" >}}

{{< programming-lang lang="java" >}}
- **Versión mínima**: v1.62.0
- **Protocolos admitidos**: `http/protobuf` (predeterminado), `grpc`, `http/json` (v1.65.0+)
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}
- **Versión mínima**: v4.8.0
- **Protocolos admitidos**: `http/protobuf` (v4.14.0+, predeterminado), `http/json` (predeterminado antes de v4.14.0), `grpc` (v4.17.0+)
{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}
- **Versión mínima**: v5.98.0
- **Protocolos admitidos**: `http/json`
{{< /programming-lang >}}

{{< programming-lang lang="go" >}}
- **Versión mínima**: v2.8.0
- **Protocolos admitidos**: `http/protobuf`
{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}
- **Versión mínima**: v3.41.0
- **Protocolos admitidos**: `http/protobuf` (v3.45.0+, predeterminado desde v3.58.0), `http/json` (predeterminado antes de v3.58.0)
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### Habilitar la exportación OTLP y la semántica de OpenTelemetry {#enable-otlp-trace-export}

Configure las siguientes variables de entorno para convertir un SDK de Datadog en un SDK de DDOT: exportación OTLP de trazas, métricas y registros, las API de OpenTelemetry y las convenciones semánticas de trazas de OpenTelemetry:

```text
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
DD_LOGS_OTEL_ENABLED=true
```

Para enviar trazas a un receptor en una dirección diferente, configure `OTEL_EXPORTER_OTLP_ENDPOINT` o la variable específica de trazas `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`. Las versiones 2.8.0 a 2.11.2 de DDOT Go ignoran `OTEL_EXPORTER_OTLP_ENDPOINT`; con estas versiones, configure `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` (por ejemplo, `http://<collector>:4318/v1/traces`), o actualice a la versión 2.12.0 o posterior. Consulte la documentación de [Configuración del exportador OTLP][export-4] para obtener más detalles. Consulte [Soporte de la API de OpenTelemetry][1] y la [referencia de variables de entorno][7] para la configuración específica de la señal.

Para que las canalizaciones de integración de registros de Datadog analicen sus registros, configure el atributo de recurso `datadog.log.source`. En Kubernetes, utilice la anotación de pod `resource.opentelemetry.io/datadog.log.source`. Consulte [Activar canalizaciones de integración de registros][22].

### Semántica de trazas de OpenTelemetry {#opentelemetry-trace-semantics}

Configure `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` para habilitar las convenciones de trazas de OpenTelemetry. Para la instrumentación de clientes y servidores HTTP, utilice las versiones siguientes o posteriores:

| SDK | Versión |
|---|---|
| Java | [1.68.0][export-15] |
| Python | [4.17.0][export-16] |
| Node.js | [5.110.0][export-17] |
| Go | [2.12.0][export-18] |
| .NET | [3.55.0][export-14] |

Estas versiones proporcionan una base para la instrumentación HTTP. Las versiones y protocolos de exportación de OTLP se enumeran en [Soporte de lenguaje](#language-support). La cobertura de las convenciones semánticas varía según la instrumentación; consulte las notas de la versión del SDK vinculado para obtener más detalles.

### Muestreo y métricas de traza {#sampling-and-trace-metrics}

Los SDK de DDOT aplican el muestreo antes de la exportación OTLP y registran la probabilidad de muestreo en `tracestate` de los spans. Utilice las versiones a continuación y un [receptor compatible][export-8] para extrapolar las métricas de traza a partir de esa probabilidad.

| SDK de DDOT | Versión mínima para la probabilidad de muestreo en spans de OTLP |
| --- | --- |
| Java | [1.67.0][export-9] |
| Python | [4.15.0][export-10] |
| Node.js | [6.20.0][export-11] o [5.131.0][export-12] |
| Go | [2.11.0][export-13] |
| .NET | [3.55.0][export-14] |

## Cambiar instrumentación {#switch-instrumentation}

- **Desde un SDK de Datadog que utiliza semántica y protocolos de Datadog:** Aplique la [configuración de OpenTelemetry anterior](#configure-opentelemetry-mode-and-export) al SDK instalado. Mantenga el método de instalación existente y la configuración de instrumentación intencional. Si Single Step Instrumentation (SSI) gestiona la instalación, consulte [Adaptar una configuración existente para DDOT][15] antes de cambiar la configuración de inyección o exportación.
- **Desde un SDK de OpenTelemetry ascendente:** Reemplace el paquete del SDK, la imagen de autoinstrumentación o la instrumentación en tiempo de compilación. Mantenga la instrumentación de la API de OpenTelemetry y la configuración estándar, y revise la configuración del proveedor, el procesador y el exportador específicos del SDK.
- **Hacia un SDK de OpenTelemetry ascendente:** Cambie el paquete del SDK o la imagen de autoinstrumentación o, para Go, la instrumentación en tiempo de compilación. La instrumentación de la API de OpenTelemetry y la configuración estándar siguen estando disponibles. Las capacidades específicas de Datadog ya no están disponibles, y es posible que el código que utiliza API específicas de Datadog necesite cambios.

La [guía de configuración existente][15] cubre estas rutas de migración.

<span id="current-limitations"></span>

**Nota**: Mantenga `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`, que es parte de la [configuración del SDK de DDOT](#enable-otlp-trace-export). Sin esta configuración, el SDK no es un SDK de DDOT y las trazas utilizan la semántica de Datadog, como `http.status_code` en lugar de `http.response.status_code`.

## Configurar capacidades {#configure-capabilities}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/api_support/" >}}
    <h3>Use the OpenTelemetry API</h3>
    Create custom traces, metrics, and logs with OpenTelemetry APIs. Review support for your language and signal.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/" >}}
    <h3>Use OpenTelemetry instrumentation libraries</h3>
    Review which OpenTelemetry instrumentation libraries work with DDOT SDKs and how to avoid duplicate spans.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/config/environment_variable_support/" >}}
    <h3>Configure environment variables</h3>
    Review the OpenTelemetry SDK and OTLP exporter environment variables supported by DDOT SDKs.
    {{< /nextlink >}}
{{< /whatsnext >}}

### Habilitar Continuous Profiler {#enable-continuous-profiler}

Los SDK de DDOT admiten [Continuous Profiler][18] para el análisis de rendimiento de CPU, memoria y bloqueos dentro del proceso, con las mismas capacidades y configuración que los SDK de Datadog. El análisis de rendimiento necesita un Datadog Agent al que la aplicación pueda acceder. El soporte depende del lenguaje, el entorno de ejecución y la versión del SDK. Siga las [instrucciones de configuración del analizador de rendimiento para su lenguaje][19].

Mantenga los ajustes descritos en [Configurar exportación OTLP](#configure-opentelemetry-mode-and-export), habilite el análisis de rendimiento y apunte el SDK al receptor de APM del Datadog Agent (puerto `8126` de forma predeterminada):

```text
DD_PROFILING_ENABLED=true
DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

Puede utilizar `DD_TRACE_AGENT_URL` en lugar de `DD_AGENT_HOST`. El Datadog Agent no necesita ninguna configuración específica para la creación de perfiles.

Hasta que el [formato de perfiles de OpenTelemetry][20] sea estable, los SDK de DDOT envían perfiles de Continuous Profiler en el formato de perfil de Datadog a través del Datadog Agent. Las trazas, las métricas y los registros continúan a través de OTLP hacia el Collector. Sin un Datadog Agent, el generador de perfiles está desactivado y sus trazas, métricas y registros permanecen sin cambios.

La navegación de trazas a perfiles y de perfiles a trazas funciona con los spans que los SDK de DDOT exportan a través de OTLP.

Para crear perfiles de CPU de todos los procesos del servidor que actúa como nodo de Kubernetes, incluidos los procesos que no puede instrumentar, sin cambiar el código, consulte [Full-Host Profiler][21] (Disponibilidad limitada). Exporta perfiles a través de OTLP y no recopila perfiles de memoria o de bloqueo.

## Vea su telemetría {#view-your-telemetry}

<span id="verify"></span>

Utilice los [registros de inicio del SDK][17] para verificar la configuración efectiva de OpenTelemetry al solucionar problemas de telemetría faltante o comportamiento inesperado. Los ajustes reportados dependen del lenguaje y la versión del SDK.

Vea las trazas de su aplicación en [Trace Explorer][10], las métricas en [Metrics Explorer][11] y los registros en [Log Explorer][12]. Si falta telemetría, consulte [Solución de problemas de OpenTelemetry][13].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/ddot_sdks/api_support/
[5]: /es/tracing/trace_collection/dd_libraries/#instrument-your-application
[7]: /es/opentelemetry/config/environment_variable_support/
[8]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[9]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[10]: /es/tracing/trace_explorer/
[11]: /es/metrics/explorer/
[12]: /es/logs/explorer/
[13]: /es/opentelemetry/troubleshooting/
[14]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot#instrument-kubernetes-workloads-with-ddot-sdks
[15]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[16]: /es/tracing/guide/orchestrion_dockerfile/
[17]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[18]: /es/profiler/
[19]: /es/profiler/enabling/
[20]: https://opentelemetry.io/docs/concepts/signals/profiles/
[21]: /es/profiler/enabling/full_host/
[22]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines

[export-2]: /opentelemetry/setup/ddot_collector/
[export-3]: /opentelemetry/setup/collector_exporter/
[export-4]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[export-8]: /opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[export-9]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[export-10]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[export-11]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[export-12]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[export-13]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[export-14]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0
[export-15]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.68.0
[export-16]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.17.0
[export-17]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.110.0
[export-18]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.12.0