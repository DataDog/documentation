---
aliases:
- /es/opentelemetry/guide/otel_api_tracing_interoperability
- /es/opentelemetry/interoperability/otel_api_tracing_interoperability/
description: Ejecute servicios instrumentados con los SDK de OpenTelemetry junto a
  servicios instrumentados con los SDK de Datadog. Mantenga las trazas conectadas,
  la identidad del servicio consistente y la telemetría recopilada una sola vez.
further_reading:
- link: /tracing/trace_collection/trace_context_propagation/
  tag: Documentación
  text: Propagación del contexto de trazas
- link: /opentelemetry/instrument/migrate/
  tag: Documentación
  text: Migrar la instrumentación existente
- link: /opentelemetry/guide/combining_otel_and_datadog_metrics/
  tag: Documentación
  text: Combinación de métricas de OpenTelemetry y Datadog
title: Instrumentación mixta de OpenTelemetry y nativa de Datadog
---
## Descripción general {#overview}

Muchos entornos ejecutan ambos tipos de instrumentación, por ejemplo, durante una migración:

- **Instrumentación nativa de Datadog**: los SDK de Datadog que utilizan la semántica de Datadog y envían datos al Datadog Agent a través de protocolos de Datadog.
- **Instrumentación de OpenTelemetry**: los SDK de DDOT o los SDK de OpenTelemetry upstream que utilizan las convenciones semánticas de OpenTelemetry y envían datos a través de OTLP a un colector de OpenTelemetry.

Datadog muestra ambos en las mismas trazas, en el mismo mapa de servicios y en las mismas páginas de servicio. Utilice esta página para mantener las trazas conectadas, los servicios consistentes y la telemetría recopilada una sola vez.

## Ejecute un SDK por proceso {#run-one-sdk-per-process}

Elija un SDK de Datadog o un SDK de OpenTelemetry para cada servicio. Ejecute un solo SDK por proceso de aplicación, nunca ambos.

En Kubernetes, cuando el operador de OpenTelemetry inyecta el SDK de OpenTelemetry, agregue la etiqueta `admission.datadoghq.com/enabled: "false"` a la plantilla del pod. La etiqueta evita que el controlador de admisión de Datadog también inyecte un SDK de Datadog. Consulte [Inyección automática con el operador de OpenTelemetry][1].

Los SDK de Datadog también implementan la API de OpenTelemetry. El código instrumentado con la API de OpenTelemetry funciona con los SDK de Datadog, los SDK de DDOT y los SDK de OpenTelemetry upstream. No cambia cuando un servicio se mueve de un SDK a otro. Para los SDK de Datadog, consulte [Instrumentación personalizada basada en código][2]. Para los SDK de OpenTelemetry, consulte [Instrumentación basada en código con la API de OpenTelemetry][3].

## Mantenga las trazas conectadas {#keep-the-traces-connected}

Los servicios instrumentados con los SDK de Datadog y con los SDK de OpenTelemetry permanecen en las mismas trazas a través de [W3C Trace Context][4] (`tracecontext`). Haga que cada configuración de propagación incluya `tracecontext` y `baggage`: `DD_TRACE_PROPAGATION_STYLE`, `DD_TRACE_PROPAGATION_STYLE_EXTRACT`, `DD_TRACE_PROPAGATION_STYLE_INJECT` y `OTEL_PROPAGATORS`.

Los SDK propagan estos estilos de forma predeterminada:

- **SDK de Datadog**: Las versiones recientes de todos los SDK de Datadog extraen e inyectan `datadog`, `tracecontext` y `baggage`. El SDK de Datadog para .NET inyecta `tracecontext` a partir de la versión 2.22.0.
- **SDK de OpenTelemetry**: Los SDK de OpenTelemetry utilizan los propagadores `tracecontext` y `baggage`, incluidos los SDK de DDOT configurados por el operador de OpenTelemetry. Los SDK de OpenTelemetry upstream no leen los encabezados de Datadog, por lo que `tracecontext` es su único vínculo con los SDK de Datadog.

Si algunos servicios con SDK de Datadog propagan solo el estilo `datadog`, por ejemplo en versiones anteriores, configure `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage` en los servicios con SDK de DDOT. Esos SDK de DDOT leen y escriben ambos estilos.

Las sesiones de RUM y las pruebas Synthetic también se conectan a las trazas de los servicios instrumentados con OpenTelemetry a través de W3C Trace Context. Consulte [Correlacionar RUM y trazas][5].

## Mantenga una identidad de servicio consistente {#keep-a-consistent-service-identity}

Asigne a un servicio el mismo nombre, entorno y versión con ambos tipos de instrumentación, para que aparezca como un solo servicio en Datadog. Cada configuración del SDK de Datadog se asigna a un atributo de recurso de OpenTelemetry:

| SDK de Datadog ([etiquetado de servicio unificado][6]) | SDK de OpenTelemetry (atributos de recurso) |
|---|---|
| `DD_SERVICE` | `service.name`, por ejemplo desde `OTEL_SERVICE_NAME` |
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Etiquetas de Kubernetes `tags.datadoghq.com/service`, `env` y `version` | anotaciones de pod de Kubernetes como `resource.opentelemetry.io/service.name`, siguiendo las [convenciones de atributos de recursos de Kubernetes][7] de OpenTelemetry |

Cuando mueva un servicio a un SDK de OpenTelemetry, tome su `service.name` de su `DD_SERVICE` existente. De lo contrario, aparecerá como un servicio nuevo en Datadog.

## Consulte ambas convenciones de nomenclatura {#query-both-naming-conventions}

Cree los monitores, SLO y paneles que cubran ambos tipos de servicios con ambos nombres, por ejemplo, con una consulta por nombre de métrica de traza. Los SDK de Datadog y los SDK de OpenTelemetry pueden usar nombres diferentes para los mismos datos:

- **Nombres de operaciones y métricas de traza de Datadog APM**: Por ejemplo, el SDK de Datadog para Python produce `trace.flask.request.hits`, y el SDK de DDOT para Python produce `trace.http.server.request.hits`.
- **Nombres de recursos de Datadog APM**: Los SDK de OpenTelemetry siguen las convenciones semánticas de OpenTelemetry. Por ejemplo, los tramos de cliente HTTP usan solo el método, como `GET`.
- **Atributos de tramo**: Por ejemplo, los SDK de Datadog usan `http.status_code`, y los SDK de OpenTelemetry usan `http.response.status_code`.
- **Métricas de tiempo de ejecución**: Los SDK de Datadog producen métricas de tiempo de ejecución de Datadog. Los SDK de OpenTelemetry producen métricas de tiempo de ejecución de OpenTelemetry, como `jvm.memory.used`.

Para las métricas, consulte [Combinación de métricas de OpenTelemetry y Datadog][8]. La sección [Qué cambia][9] de la página de migración enumera las diferencias.

## Recopile cada señal una vez {#collect-each-signal-once}

El Datadog Agent y el OpenTelemetry Collector pueden ejecutarse simultáneamente en los mismos nodos. El Datadog Agent atiende a los servicios que usan los SDK de Datadog y a los que usan las capacidades específicas de Datadog de los SDK de DDOT. El OpenTelemetry Collector recibe la telemetría OTLP. Envíe la telemetría de cada servicio a través de uno de ellos:

- **Trazas y métricas de traza**: El Datadog Agent calcula las métricas de traza de los servicios con los SDK de Datadog. El conector de Datadog del OpenTelemetry Collector calcula las métricas de traza de los servicios con los SDK de OpenTelemetry. No envíe los mismos tramos a través de ambos, o sus métricas de traza se contarán dos veces.
- **Registros**: Recopile los registros de cada contenedor una vez, ya sea con el Datadog Agent o con el receptor `file_log` del OpenTelemetry Collector. Excluya los contenedores que recopila el otro.
- **Métricas**: Recopile las métricas de infraestructura de cada nodo una vez, con el Datadog Agent o con el OpenTelemetry Collector.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/automatic_injection/
[2]: /es/tracing/trace_collection/custom_instrumentation/
[3]: /es/opentelemetry/instrument/code_based_instrumentation/
[4]: https://www.w3.org/TR/trace-context/
[5]: /es/opentelemetry/correlate/rum_and_traces/
[6]: /es/getting_started/tagging/unified_service_tagging/
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /es/opentelemetry/guide/combining_otel_and_datadog_metrics/
[9]: /es/opentelemetry/instrument/migrate/#what-changes