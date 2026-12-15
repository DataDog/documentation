---
aliases:
- /es/opentelemetry/instrument/otel_sdks/
description: Implemente los SDK upstream de OpenTelemetry con OpenTelemetry Operator,
  las compilaciones de aplicaciones o la automatización del despliegue, y envíe telemetría
  a Datadog.
further_reading:
- link: https://opentelemetry.io/docs/languages/
  tag: Sitio externo
  text: SDK de OpenTelemetry para lenguajes de programación
- link: /opentelemetry/setup/
  tag: Documentación
  text: Enviar datos de OpenTelemetry a Datadog
- link: /opentelemetry/compatibility/
  tag: Documentación
  text: Compatibilidad de funciones de OpenTelemetry
title: Uso de SDK upstream de OpenTelemetry
---
La comunidad de OpenTelemetry mantiene y ofrece soporte para los SDK upstream de OpenTelemetry, que exportan telemetría mediante OTLP. Datadog admite sus trazas, métricas y registros. Utilice los SDK upstream de OpenTelemetry si la política de su organización solo permite componentes upstream de OpenTelemetry o para lenguajes que los SDK de DDOT aún no cubren.

<div class="alert alert-info">Las trazas, métricas y registros de los SDK upstream de OpenTelemetry funcionan en Datadog. Las capacidades específicas de Datadog, como Live Debugger, Dynamic Instrumentation y Database Monitoring a nivel de consulta SQL, requieren <a href="/opentelemetry/instrument/ddot_sdks/">los SDK de DDOT</a>. Consulte <a href="/opentelemetry/compatibility/">Compatibilidad de funciones</a> para obtener más detalles.</div>

## Métodos de implementación {#deployment-methods}

Un SDK upstream de OpenTelemetry existente puede enviar telemetría a Datadog sin necesidad de reemplazarlo. Para una instalación nueva, siga la documentación de OpenTelemetry para su entorno y lenguaje.

Para agregar capacidades específicas de Datadog más adelante, reemplace el SDK upstream por su equivalente [SDK de DDOT][14]. Su instrumentación y configuración de la API de OpenTelemetry permanecen iguales.

| Entorno | Método | Ideal para |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][3] | Instrumentación automática y configuración gestionadas de forma centralizada mediante recursos de Kubernetes y anotaciones de cargas de trabajo. |
| Kubernetes, otros contenedores, hosts o entornos serverless | [Instalación del SDK específica para cada lenguaje][4] | Instalación del SDK o de la instrumentación automática durante la compilación o el despliegue de la aplicación. |

## Enviar telemetría a Datadog {#send-telemetry-to-datadog}

Para obtener instrucciones sobre el enrutamiento y la configuración de telemetría, consulte [Enviar datos de OpenTelemetry a Datadog][7]. La instalación del SDK y el enrutamiento de telemetría son opciones independientes. Si la política de su organización solo permite componentes upstream de OpenTelemetry, utilice el [OpenTelemetry Collector upstream][15].

## Ver su telemetría {#view-your-telemetry}

Vea las trazas de su aplicación en [Trace Explorer][10], las métricas en [Metrics Explorer][11] y los registros en [Log Explorer][12]. Si falta telemetría, consulte [Solución de problemas de OpenTelemetry][13].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/languages/
[7]: /es/opentelemetry/setup/
[10]: /es/tracing/trace_explorer/
[11]: /es/metrics/explorer/
[12]: /es/logs/explorer/
[13]: /es/opentelemetry/troubleshooting/
[14]: /es/opentelemetry/instrument/ddot_sdks/
[15]: /es/opentelemetry/setup/collector_exporter/