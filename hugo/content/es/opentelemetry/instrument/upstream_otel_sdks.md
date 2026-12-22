---
aliases:
- /es/opentelemetry/instrument/otel_sdks/
description: Implemente los SDK upstream de OpenTelemetry con OpenTelemetry Operator,
  compilaciones de aplicaciones o automatización del despliegue, y envíe telemetría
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
title: SDK upstream de OpenTelemetry
---
## Descripción general {#overview}

La comunidad de OpenTelemetry mantiene y ofrece soporte para los SDK upstream de OpenTelemetry, que exportan telemetría mediante OTLP. Úselos si la política de su organización solo permite componentes upstream de OpenTelemetry o para lenguajes de programación que los SDK de DDOT no cubren.

<div class="alert alert-info">Las trazas, las métricas y los registros de los SDK upstream de OpenTelemetry funcionan en Datadog. Las capacidades específicas de Datadog, como Live Debugger, Dynamic Instrumentation y Database Monitoring a nivel de consulta SQL, requieren <a href="/opentelemetry/instrument/ddot_sdks/">SDK de DDOT</a>. Consulte <a href="/opentelemetry/compatibility/">Compatibilidad de funciones</a> para obtener más detalles.</div>

## Lenguajes de programación {#languages}

Los SDK upstream de OpenTelemetry cubren todos los lenguajes de programación compatibles con OpenTelemetry. Las páginas de configuración cubren Java, .NET, Node.js, Python y Go. Para los demás lenguajes de programación, siga la [documentación de OpenTelemetry para su lenguaje][4].

## Comience {#get-started}

<span id="deployment-methods"></span>
<span id="send-telemetry-to-datadog"></span>
<span id="view-your-telemetry"></span>

Configure los SDK upstream de OpenTelemetry desde la página correspondiente a su configuración, en la pestaña upstream OpenTelemetry:

- **En Kubernetes**: [Inyección automática con OpenTelemetry Operator][3].
- **En cualquier otro lugar**: La [página del SDK gestionado manualmente para su lenguaje de programación][16].
- **Con un SDK upstream de OpenTelemetry existente**: consérvelo y ajuste su configuración para Datadog. Consulte [Migrar la instrumentación existente][17].

Para las opciones del OpenTelemetry Collector, consulte [Enviar datos de OpenTelemetry a Datadog][7]. Si la política de su organización solo permite componentes upstream de OpenTelemetry, utilice el [OpenTelemetry Collector upstream][15].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: /es/opentelemetry/instrument/automatic_injection/
[4]: https://opentelemetry.io/docs/languages/
[7]: /es/opentelemetry/setup/
[15]: /es/opentelemetry/setup/collector_exporter/
[16]: /es/opentelemetry/instrument/manually_managed_sdks/
[17]: /es/opentelemetry/instrument/migrate/