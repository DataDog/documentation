---
aliases:
- /es/opentelemetry/runtime_metrics/
- /es/opentelemetry/integrations/runtime_metrics/go/
- /es/opentelemetry/integrations/runtime_metrics/dotnet/
- /es/opentelemetry/integrations/runtime_metrics/java/
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: Documentación
  text: Métricas de tiempo de ejecución de APM
- link: /opentelemetry/mapping/metrics_mapping/
  tag: Documentación
  text: Asignación de métricas de OpenTelemetry
title: Métricas de tiempo de ejecución de OpenTelemetry
---
## Descripción general {#overview}

Las métricas de tiempo de ejecución proporcionan información sobre el rendimiento de la aplicación, incluido el uso de memoria, la recolección de basura y la paralelización. Los SDK de Datadog ofrecen [recopilación de métricas de tiempo de ejecución][5] para cada lenguaje compatible, y OpenTelemetry (OTel) también recopila métricas de tiempo de ejecución compatibles que pueden enviarse a Datadog a través de los SDK de OpenTelemetry.

## Compatibilidad {#compatibility}

Datadog admite métricas de tiempo de ejecución de OpenTelemetry para los siguientes lenguajes:
- Java
- .NET
- Go
- Node.js
- Python

Para obtener detalles sobre el mapeo de métricas de servidor y contenedor, consulte [Mapeo de métricas de OpenTelemetry][1].

## Instrucciones de configuración {#setup-instructions}

### 1. Requisitos previos {#1-prerequisites}

- Ha [configurado correctamente las métricas de OpenTelemetry para enviarlas a Datadog][2].
- Ha instalado la [integración de lenguaje correspondiente en Datadog][3].

### 2. Configure su aplicación {#2-configure-your-application}

Seleccione su lenguaje para ver las instrucciones para configurar el SDK de OpenTelemetry para enviar métricas de tiempo de ejecución:

**Nota**: Las métricas de tiempo de ejecución solo se exportan si se configuran un `MeterProvider` y un exportador de métricas. Establezca la variable de entorno `OTEL_METRICS_EXPORTER` o configure programáticamente un `metricReader` en la inicialización de su SDK. Para Go, Node.js y Python, el MeterProvider debe configurarse manualmente; Java y .NET lo autoconfiguran a través de sus agentes de autoinstrumentación.

{{< tabs >}}
{{% tab "Java" %}}

#### Instrumentación automática {#automatic-instrumentation}

Si utiliza [instrumentación automática de OpenTelemetry][3] para aplicaciones Java, las métricas de tiempo de ejecución están habilitadas de forma predeterminada.

#### Instrumentación manual {#manual-instrumentation}

Si utiliza [instrumentación manual de OpenTelemetry][4], siga las guías para su versión de Java:
- [Java 8][5]
- [Java 17][6]

#### Telemetría experimental {#experimental-telemetry}

Habilitar la telemetría de tiempo de ejecución experimental de OpenTelemetry puede proporcionar asignaciones de métricas adicionales entre Datadog y OpenTelemetry para Java. Para habilitarla, establezca la siguiente variable de entorno:

```
OTEL_INSTRUMENTATION_RUNTIME_TELEMETRY_EMIT_EXPERIMENTAL_TELEMETRY=true
```

#### Métricas JMX adicionales {#additional-jmx-metrics}

Para recopilar métricas de JVM adicionales más allá de la instrumentación de tiempo de ejecución predeterminada, instale el [OpenTelemetry JMX Metric Scraper][9]. El scraper recopila MBeans a través de JMX y los emite como métricas de OpenTelemetry, que Datadog luego asigna a métricas de tiempo de ejecución (consulte la [tabla JVM Contrib](#jvm-contrib) en [Datos recopilados](#data-collected)).

Configure el scraper con `otel.jmx.target.source=legacy` para recopilar estas métricas adicionales. La fuente `instrumentation` del scraper emite las mismas métricas de convención semántica que ya produce de forma nativa el SDK de Java de OpenTelemetry, por lo que no proporciona cobertura adicional.

**Nota**: La versión mínima admitida del agente de Java de OpenTelemetry es [2.0.0](https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/tag/v2.0.0).

[3]: https://opentelemetry.io/docs/instrumentation/java/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/java/manual/
[5]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java8/library
[6]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java17/library
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor
[9]: https://github.com/open-telemetry/opentelemetry-java-contrib/tree/main/jmx-scraper

{{% /tab %}}

{{% tab "Go" %}}

#### Instrumentación manual {#manual-instrumentation-1}

Las aplicaciones Go con OpenTelemetry se [instrumentan manualmente][3]. Para habilitar las métricas de tiempo de ejecución, consulte la documentación del [paquete runtime][4].

**Nota**: La versión mínima admitida de [`go.opentelemetry.io/contrib/instrumentation/runtime`][4] es v0.46.0, que también requiere Go 1.20+ y [OpenTelemetry Go SDK v1.21.0+](https://github.com/open-telemetry/opentelemetry-go/releases/tag/v1.21.0).

[3]: https://opentelemetry.io/docs/instrumentation/go/manual/
[4]: https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/cumulativetodeltaprocessor

{{% /tab %}}

{{% tab ".NET" %}}

#### Instrumentación automática {#automatic-instrumentation-1}

Si utiliza la [instrumentación automática de OpenTelemetry][3] para aplicaciones .NET, las métricas de tiempo de ejecución están habilitadas de forma predeterminada.

#### Instrumentación manual {#manual-instrumentation-2}

Si utiliza la [instrumentación manual de OpenTelemetry][4], consulte la documentación de la biblioteca [OpenTelemetry.Instrumentation.Runtime][5].

#### Intervalo de exportación de métricas {#metric-export-interval}

El intervalo predeterminado de exportación de métricas del SDK de OTel para .NET difiere del intervalo predeterminado del SDK de Datadog para .NET. Datadog recomienda configurar la variable de entorno [OTEL_METRIC_EXPORT_INTERVAL][7] en su servicio .NET para que coincida con el intervalo de exportación de métricas predeterminado de Datadog:

```
OTEL_METRIC_EXPORT_INTERVAL=10000
```

**Nota**: La versión mínima admitida del SDK de OpenTelemetry para .NET es [1.5.0](https://github.com/open-telemetry/opentelemetry-dotnet/releases/tag/core-1.5.0).

[3]: https://opentelemetry.io/docs/instrumentation/net/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/net/manual/
[5]: https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime
[7]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#periodic-exporting-metricreader
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor

{{% /tab %}}

{{% tab "Node.js" %}}

#### Instrumentación automática {#automatic-instrumentation-2}

Si utiliza la [instrumentación automática de OpenTelemetry][3] para aplicaciones Node.js, las métricas de tiempo de ejecución están habilitadas de forma predeterminada a través del paquete [`@opentelemetry/instrumentation-runtime-node`][5].

#### Instrumentación manual {#manual-instrumentation-3}

Si utiliza la [instrumentación manual de OpenTelemetry][4], consulte la documentación de la biblioteca [`@opentelemetry/instrumentation-runtime-node`][5].

#### Métricas de servidor {#host-metrics}

Las métricas a nivel de servidor, como el uso de CPU y memoria del sistema, no se incluyen en la instrumentación automática de OpenTelemetry. Para recopilar estas métricas:

1. Instale y configure el paquete [`@opentelemetry/host-metrics`][6]:
   
   ```shell
   npm install @opentelemetry/host-metrics
   ```

2. Inicialice el paquete con su `MeterProvider` existente:

   ```javascript
   const { HostMetrics } = require('@opentelemetry/host-metrics');
   const { metrics } = require('@opentelemetry/api');
   const hostMetrics = new HostMetrics({
     meterProvider: metrics.getMeterProvider(),
   });
   hostMetrics.start();
   ```

Para obtener la lista de métricas recopiladas por este paquete, consulte la [tabla Node.js Contrib Host](#nodejs-contrib-host).

**Nota**: La versión mínima compatible de [`@opentelemetry/instrumentation-runtime-node`][5] es [0.9.0](https://github.com/open-telemetry/opentelemetry-js-contrib/releases/tag/instrumentation-runtime-node-v0.9.0).

[3]: https://opentelemetry.io/docs/zero-code/js/
[4]: https://opentelemetry.io/docs/languages/js/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/instrumentation-runtime-node
[6]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics

{{% /tab %}}

{{% tab "Python" %}}

#### Instalación {#installation}

Las métricas de tiempo de ejecución no están habilitadas de forma predeterminada para las aplicaciones de Python. Instale el paquete [`opentelemetry-instrumentation-system-metrics`][5]:

```shell
pip install opentelemetry-instrumentation-system-metrics
```

#### Instrumentación automática {#automatic-instrumentation-3}

Si utiliza [instrumentación automática de OpenTelemetry][3] para aplicaciones de Python, `opentelemetry-instrument` detecta y habilita el paquete después de la instalación.

#### Instrumentación manual {#manual-instrumentation-4}

Si utiliza [instrumentación manual de OpenTelemetry][4], habilite el paquete en su aplicación:

```python
from opentelemetry.instrumentation.system_metrics import SystemMetricsInstrumentor

SystemMetricsInstrumentor().instrument()
```

[3]: https://opentelemetry.io/docs/zero-code/python/
[4]: https://opentelemetry.io/docs/languages/python/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics

{{% /tab %}}

{{< /tabs >}}

## Ver paneles de métricas de tiempo de ejecución {#view-runtime-metric-dashboards}

Una vez completada la configuración, puede ver las métricas de tiempo de ejecución en:
- La página de detalles del servicio (vea el ejemplo de Java a continuación)
- La pestaña de métricas del flame chart
- Paneles predeterminados de tiempo de ejecución ([Ejemplo de Java][7])

{{< img src="opentelemetry/otel_runtime_metrics_service_page.png" alt="Página de servicio que muestra las métricas de tiempo de ejecución de OpenTelemetry en la pestaña JVM Metrics" style="width:100%;" >}}

## Datos recopilados {#data-collected}

Las siguientes tablas enumeran las métricas de tiempo de ejecución de OpenTelemetry recopiladas para las experiencias listas para usar dentro de la aplicación de Datadog, junto con una descripción y cualquier condición de atributo (**Filter**) que Datadog utiliza para identificar el punto de datos correcto.

Para conocer la configuración del procesador del Collector necesaria para que estas métricas sean compatibles con Datadog, consulte las instrucciones de [configuración del Collector](#2-configure-your-application) anteriores.

{{< tabs >}}
{{< tab "Java" >}}

<h3>Instrumentación de JVM</h3>
<p>Estas métricas se recopilan al utilizar la versión más reciente del SDK de Java de OpenTelemetry.</p>
{{< mapping-table resource="jvm-instrumentation.csv">}}

<h3>JVM Contrib</h3>
<p>Estas métricas se recopilan al utilizar OpenTelemetry JMX Metric Scraper.</p>
{{< mapping-table resource="jvm-contrib.csv">}}

<h3>Métricas de JVM obsoletas</h3>
<p>Estas métricas se recopilan al utilizar las versiones 1.32.0 y anteriores del SDK de Java de OpenTelemetry.</p>
{{< mapping-table resource="jvm-deprecated.csv">}}

{{< /tab >}}

{{< tab "Go" >}}

<h3>Métricas de tiempo de ejecución de Go</h3>
<p>Estas métricas se recopilan mediante el <a href="https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime">paquete de instrumentación de tiempo de ejecución</a> de OpenTelemetry Go.</p>
{{< mapping-table resource="go-contrib-runtime.csv">}}

{{< /tab >}}

{{< tab ".NET" >}}

<h3>.NET System.Runtime</h3>
<p>Estas métricas se emiten mediante el medidor integrado del entorno de ejecución de .NET <code>System.Runtime</code> en .NET 9.0 y versiones posteriores. El SDK de OpenTelemetry los recopila y exporta automáticamente.</p>
{{< mapping-table resource="dotnet.csv">}}

<h3>.NET Contrib Runtime</h3>
<p>Estas métricas se recopilan mediante el paquete <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime">OpenTelemetry.Instrumentation.Runtime</a>. En .NET 9.0 y versiones posteriores, estas se superponen con las métricas de System.Runtime anteriores.</p>
{{< mapping-table resource="dotnet-contrib-runtime.csv">}}

<h3>.NET Contrib Process</h3>
<p>Estas métricas se recopilan mediante el paquete <a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Process">OpenTelemetry.Instrumentation.Process</a>.</p>
{{< mapping-table resource="dotnet-contrib-process.csv">}}

{{< /tab >}}

{{< tab "Node.js" >}}

<h3>Node.js Contrib Runtime</h3>
<p>Estas métricas se emiten mediante la instrumentación automática con la versión más reciente del SDK de OpenTelemetry para Node.js.</p>
{{< mapping-table resource="node-contrib-runtime.csv">}}

<h3>Node.js Contrib Host</h3>
<p>Estas métricas se recopilan mediante el paquete <a href="https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics">@opentelemetry/host-metrics</a>. Este paquete no se incluye en la instrumentación automática de OpenTelemetry y debe instalarse y configurarse manualmente.</p>
{{< mapping-table resource="node-contrib-host.csv">}}

{{< /tab >}}

{{% tab "Python" %}}

<h3>Métricas de tiempo de ejecución de Python</h3>
<p>Estas métricas se recopilan mediante el <a href="https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics"><code>opentelemetry-instrumentation-system-metrics</code></a> paquete. La siguiente tabla enumera las equivalencias conceptuales entre las métricas de tiempo de ejecución de Python de OpenTelemetry y Datadog. No existen asignaciones directas de nombres de métricas porque los tipos de métricas difieren entre los dos sistemas.</p>

| OTEL | Datadog | Descripción | Filtro |
| --- | --- | --- | --- |
| `process.cpu.time` | `runtime.python.cpu.time.sys` | Número de segundos de ejecución en el kernel. | `type`: `system` |
| `process.cpu.time` | `runtime.python.cpu.time.user` | Número de segundos de ejecución fuera del kernel. | `type`: `user` |
| `process.cpu.utilization` | `runtime.python.cpu.percent` | Porcentaje de utilización de CPU. OTel divide el valor sin procesar por 100 veces el número de núcleos de CPU. | |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.voluntary` | Número de cambios de contexto voluntarios. | `type`: `voluntary` |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.involuntary` | Número de cambios de contexto involuntarios. | `type`: `involuntary` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen0` | Número de objetos de generación 0. | `count`: `0` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen1` | Número de objetos de generación 1. | `count`: `1` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen2` | Número de objetos de generación 2. | `count`: `2` |
| `process.memory.usage` | `runtime.python.mem.rss` | Memoria del conjunto residente. | |
| `process.thread.count` | `runtime.python.thread_count` | Número de hilos. | |

{{% /tab %}}

{{< /tabs >}}

## Solución de problemas {#troubleshooting}

### Asignación de nombres de métricas {#metric-name-mapping}

Las métricas de tiempo de ejecución de OpenTelemetry se asignan a Datadog por nombre de métrica. No cambie el nombre de las métricas del servidor para las métricas de tiempo de ejecución de OpenTelemetry, ya que esto interrumpe la asignación.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/mapping/metrics_mapping/
[2]: /es/opentelemetry/setup/
[3]: https://app.datadoghq.com/integrations
[5]: /es/tracing/metrics/runtime_metrics/
[7]: https://app.datadoghq.com/dash/integration/256/jvm-metrics