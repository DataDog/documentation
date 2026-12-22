---
aliases:
- /es/opentelemetry/interoperability/trace_context_propagation/
description: Los SDK de OpenTelemetry propagan el contexto de traza con W3C Trace
  Context y Baggage, lo que también conecta sus trazas con los servicios instrumentados
  con SDK de Datadog.
further_reading:
- link: tracing/glossary/
  tag: Documentación
  text: Comprenda la terminología de APM
- link: https://www.datadoghq.com/blog/monitor-otel-with-w3c-trace-context/
  tag: Blog
  text: Haga un seguimiento de aplicaciones instrumentadas con OpenTelemetry con soporte
    para W3C Trace Context
- link: /opentelemetry/instrument/mixed_instrumentation/
  tag: Documentación
  text: Instrumentación mixta de OpenTelemetry y nativa de Datadog
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentación
  text: Propagación del contexto de trazas con SDK de Datadog
title: Propagación del contexto de trazas
---
## Descripción general {#overview}

Los SDK de OpenTelemetry, los SDK de DDOT y los SDK de OpenTelemetry upstream propagan el contexto de una traza distribuida con los propagadores [W3C Trace Context][1] (`tracecontext`) y [W3C Baggage][2] (`baggage`), que son los valores predeterminados de OpenTelemetry. OpenTelemetry Operator también los configura. No necesita configurar la propagación.

Para cambiar los propagadores, configure la variable de entorno estándar `OTEL_PROPAGATORS`, por ejemplo `OTEL_PROPAGATORS=tracecontext,baggage,b3`. Consulte la [especificación de propagadores de OpenTelemetry][3]. Los SDK de DDOT asignan `OTEL_PROPAGATORS` a `DD_TRACE_PROPAGATION_STYLE`. Consulte [Configuración][4] para conocer los valores que admite cada lenguaje.

## Servicios instrumentados con SDK de Datadog {#services-instrumented-with-datadog-sdks}

Las versiones recientes de todos los SDK de Datadog extraen e inyectan `datadog`, `tracecontext` y `baggage` de forma predeterminada, por lo que sus trazas se conectan con las trazas de los SDK de OpenTelemetry a través de W3C Trace Context. Para conectar servicios que solo propagan el estilo `datadog`, consulte [Instrumentación mixta de OpenTelemetry y nativa de Datadog][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.w3.org/TR/trace-context/
[2]: https://www.w3.org/TR/baggage/
[3]: https://opentelemetry.io/docs/specs/otel/context/api-propagators/
[4]: /es/opentelemetry/instrument/configuration/#general-sdk-configuration
[5]: /es/opentelemetry/instrument/mixed_instrumentation/#keep-the-traces-connected