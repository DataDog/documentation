---
algolia:
  tags:
  - opentelemetry
  - open telemetry
  - otel
aliases:
- /es/tracing/setup_overview/open_standards/
- /es/opentelemetry/interoperability/
cascade:
  algolia:
    rank: 70
description: Envíe trazas, métricas y registros de OpenTelemetry a Datadog. Utilice
  la configuración DDOT recomendada, la configuración de OpenTelemetry upstream si
  solo utiliza componentes del proyecto OpenTelemetry, u otra forma de enviar sus
  datos.
further_reading:
- link: /opentelemetry/compatibility/
  tag: Documentación
  text: Compatibilidad de funciones
- link: /opentelemetry/instrument/
  tag: Documentación
  text: Instrumente sus aplicaciones
- link: /opentelemetry/setup/
  tag: Documentación
  text: Enviar datos a Datadog
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  tag: Blog
  text: La asociación de Datadog con OpenTelemetry
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: Blog
  text: Haga un seguimiento de aplicaciones instrumentadas con OpenTelemetry con soporte
    para W3C Trace Context
- link: https://www.datadoghq.com/blog/aws-opentelemetry-lambda-layer-datadog/
  tag: Blog
  text: Obtenga más información sobre la capa Lambda administrada de AWS para OpenTelemetry
- link: https://www.datadoghq.com/blog/correlate-traces-datadog-rum-otel/
  tag: Blog
  text: Correlacione eventos de Datadog RUM con trazas de aplicaciones instrumentadas
    con OpenTelemetry
- link: https://www.datadoghq.com/blog/opentelemetry-runtime-metrics-datadog/
  tag: Blog
  text: Haga un seguimiento de métricas de tiempo de ejecución de aplicaciones instrumentadas
    con OTel con Datadog APM
- link: https://www.datadoghq.com/blog/otel-deployments/
  tag: Blog
  text: Cómo seleccionar su despliegue de OpenTelemetry
- link: https://learn.datadoghq.com/courses/otel-with-datadog
  tag: Centro de aprendizaje
  text: Introducción a OpenTelemetry con Datadog
- link: https://learn.datadoghq.com/courses/understanding-opentelemetry
  tag: Centro de aprendizaje
  text: Entendiendo OpenTelemetry
- link: https://www.datadoghq.com/blog/control-trace-volume-with-opentelemetry-tail-based-sampling/
  tag: Blog
  text: Controle el volumen de trazas con el muestreo basado en seguimiento de las
    últimas líneas de OpenTelemetry
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Avance hacia OpenTelemetry a su propio ritmo con Datadog OpenTelemetry (DDOT)
title: OpenTelemetry en Datadog
---
{{< learning-center-callout hide_image="true" header="Pruebe \\"Introducción a OTel con Datadog\\" en el Learning Center" btn_title="Inscríbase ahora" btn_url="https://learn.datadoghq.com/courses/otel-with-datadog">}}
  Aprenda a configurar OpenTelemetry para exportar métricas, trazas y registros a Datadog, y explore los datos recopilados en la plataforma.
{{< /learning-center-callout >}}

## Descripción general {#overview}

Utilice Datadog para monitorear el estado del servicio e investigar problemas con sus datos de [OpenTelemetry][1] (OTel). Reúna trazas, métricas, registros y datos de infraestructura para comprender dónde ocurre un problema y qué podría estar causándolo.

- **Monitoree sus servicios**: realice un seguimiento de las tasas de solicitudes, errores y latencia, y cree paneles y alertas a partir de sus datos de OpenTelemetry.
- **Investigue a través de distintas señales**: siga una solicitud lenta a través de los servicios, examine los registros relacionados y verifique el uso de recursos en los servidores y contenedores involucrados.
- **Conserve su instrumentación de OpenTelemetry**: adopte los componentes de Datadog OpenTelemetry (DDOT) uno por uno, o envíe datos a través de OpenTelemetry Protocol (OTLP) desde SDK y Collectors de OpenTelemetry upstream. Los componentes de DDOT funcionan en lugar de sus equivalentes upstream, por lo que puede alternar entre ellos.

Datadog asigna los atributos de recurso `service.name`, `deployment.environment.name` y `service.version` a [etiquetas de servicio unificadas][2], para que pueda filtrar la telemetría por servicio, entorno y versión. Para conocer los requisitos y la configuración de correlación, consulte [Correlacionar datos de OpenTelemetry][3].

## Elija una configuración {#choose-a-setup}

Cada configuración tiene dos partes: un SDK en su aplicación y una ruta que envía sus datos a Datadog. Datadog recomienda la configuración DDOT. Si utiliza solo componentes del proyecto OpenTelemetry, utilice la configuración de OpenTelemetry upstream. También puede combinar componentes de ambas configuraciones: por ejemplo, un SDK de DDOT puede enviar datos a un Collector upstream. Consulte [Enviar datos de OpenTelemetry a Datadog][13]. Para elegir primero su SDK, consulte [Instrumente sus aplicaciones][15].

### DDOT (recomendado) {#ddot-recommended}

Datadog OpenTelemetry (DDOT) es un conjunto de componentes de OpenTelemetry que Datadog desarrolla y admite. Cada uno ocupa el lugar de un componente upstream, por lo que puede adoptarlos uno a la vez. Los componentes DDOT envían OTLP estándar, por lo que también puede enviar sus datos a otros backends compatibles con OTLP.

{{< img src="/opentelemetry/setup/otel-path-ddot.png" alt="El SDK de DDOT envía OTLP al DDOT Collector, que envía telemetría a Datadog. Un Datadog Agent recomendado proporciona Remote Configuration." style="width:100%;" >}}

| Componente | Qué hace |
|---|---|
| [DDOT SDKs][4] (Preview) | Instrumente su aplicación. Un SDK de DDOT es la versión de Datadog del SDK de OpenTelemetry para su lenguaje, con soporte de Datadog y capacidades específicas de Datadog, como Live Debugger, Dynamic Instrumentation, Database Monitoring y Continuous Profiler. |
| [DDOT Collector][5] (Preview) | Recibe su telemetría, la procesa y la envía a Datadog. Es un OpenTelemetry Collector que Datadog desarrolla. |
| [Full-Host Profiler][6] (Limited Availability) | Elabora perfiles de todos los procesos de un servidor. |

Implemente componentes DDOT con herramientas estándar de OpenTelemetry, como OpenTelemetry Operator y Helm charts. Datadog recomienda [ejecutar el Datadog Agent junto a ellos][7] para las capacidades específicas de Datadog de los SDK de DDOT, como Live Debugger, Dynamic Instrumentation y Continuous Profiler. Las trazas, las métricas y los registros siguen enviándose a través de OTLP al Collector. Consulte [Compatibilidad de funciones][14].

**Ideal para**: equipos que desean que Datadog cree y respalde sus componentes de OpenTelemetry.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/?tab=ddot" >}}Instale DDOT con el inicio rápido de Kubernetes{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/" >}}Obtenga información sobre el DDOT Collector{{< /nextlink >}}
{{< /whatsnext >}}

### OpenTelemetry upstream {#upstream-opentelemetry}

Utilice el [SDK de OpenTelemetry upstream][8] y el [OpenTelemetry Collector upstream][9], y envíe OTLP a la ingesta de OTLP de Datadog. Cada componente proviene del proyecto OpenTelemetry.

{{< img src="/opentelemetry/setup/otel-path-upstream.png" alt="El SDK de OpenTelemetry upstream envía OTLP al Collector de OpenTelemetry upstream, el cual envía OTLP a través de HTTP a Datadog." style="width:100%;" >}}

**Ideal para**: equipos cuya política solo permite componentes de OpenTelemetry upstream, o aplicaciones en lenguajes que los SDK de DDOT no admiten.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/?tab=upstream" >}}Instale OpenTelemetry upstream con el inicio rápido de Kubernetes{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/collector_exporter/" >}}Configure el Collector de OpenTelemetry upstream{{< /nextlink >}}
{{< /whatsnext >}}

## Otras configuraciones {#other-setups}

| Si | Utilice |
|---|---|
| No puede ejecutar un Collector, como en funciones serverless o plataformas administradas | [Ingesta directa de OTLP][10]: Sus aplicaciones envían OTLP directamente a Datadog. |
| Ya ejecuta el Datadog Agent | [El Datadog Agent][11]: El Datadog Agent recibe OTLP en el punto de conexión OTLP del Datadog Agent, o ejecuta el [Collector del Agent][16], un OpenTelemetry Collector que se ejecuta junto al Datadog Agent. |
| Ejecute un Collector que utilice el Datadog Exporter | [Datadog Exporter][12]: Mantenga su configuración existente. |

Para comparar cada configuración, consulte [Enviar datos de OpenTelemetry a Datadog][13]. Para verificar qué funciones de Datadog admite cada configuración, consulte [Compatibilidad de funciones][14].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/
[2]: /es/getting_started/tagging/unified_service_tagging/
[3]: /es/opentelemetry/correlate/
[4]: /es/opentelemetry/instrument/ddot_sdks/
[5]: /es/opentelemetry/setup/ddot_collector/
[6]: /es/profiler/enabling/full_host/
[7]: /es/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[8]: /es/opentelemetry/instrument/upstream_otel_sdks/
[9]: /es/opentelemetry/setup/collector_exporter/
[10]: /es/opentelemetry/setup/otlp_ingest/
[11]: /es/opentelemetry/setup/agent/
[12]: /es/opentelemetry/setup/collector_exporter/datadog_exporter/
[13]: /es/opentelemetry/setup/
[14]: /es/opentelemetry/compatibility/
[15]: /es/opentelemetry/instrument/
[16]: /es/opentelemetry/setup/agent/#agents-collector