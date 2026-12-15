---
algolia:
  tags:
  - trace metrics
aliases:
- /es/tracing/getting_further/metrics_namespace
- /es/tracing/guide/metrics_namespace
description: Guía completa de métricas de traza de APM, que incluye el espacio de
  nombres, los tipos (hits, errores, latencia, Apdex) y cómo se calculan a partir
  del tráfico de la aplicación.
further_reading:
- link: tracing/trace_pipeline/generate_metrics/
  tag: Documentación
  text: Cree métricas personalizadas a partir de sus tramos ingeridos
- link: tracing/trace_collection/
  tag: Documentación
  text: Aprenda a configurar el trazado de APM con su aplicación
- link: /internal_developer_portal/catalog/
  tag: Documentación
  text: Descubra y catalogue los servicios que reportan a Datadog
- link: tracing/services/service_page
  tag: Documentación
  text: Obtenga más información sobre los servicios en Datadog
- link: tracing/services/resource_page
  tag: Documentación
  text: Profundice en el rendimiento y las trazas de sus recursos
- link: tracing/trace_explorer/trace_view/
  tag: Documentación
  text: Entienda cómo leer una traza de Datadog
title: Métricas de traza
---
## Descripción general {#overview}

Las métricas de traza de la aplicación se recopilan después de que usted [habilite la recopilación de trazas e instrumente su aplicación][1].

{{< img src="tracing/apm_lifecycle/trace_metrics.png" style="width:70%; background:none; border:none; box-shadow:none;" alt="Métricas de traza" >}}

Estas métricas capturan recuentos de solicitudes, recuentos de errores y medidas de latencia. Se calculan en función del 100% del tráfico de la aplicación, independientemente de cualquier configuración de [muestreo de ingesta de trazas][2]. Asegúrese de tener visibilidad total del tráfico de su aplicación mediante el uso de estas métricas para detectar posibles errores en un servicio o recurso, y mediante la creación de paneles, monitores y SLO.

**Nota**: Si sus aplicaciones están instrumentadas con bibliotecas de OpenTelemetry y el muestreo está configurado a nivel de SDK, las métricas de APM se calculan a partir de los datos muestreados. Para calcular las métricas de APM a partir de todo el tráfico cuando realiza el muestreo en el OpenTelemetry Collector, coloque el [`span_metrics` conector][11] antes de cualquier procesador de muestreo, como `tail_sampling`. El Datadog Connector logra el mismo resultado en configuraciones existentes. Para obtener más información, consulte [Muestreo de ingesta con OpenTelemetry][12].

Las métricas de traza se generan para los tramos de entrada de servicio y ciertas operaciones, dependiendo del lenguaje de integración. Por ejemplo, la integración de Django produce métricas de traza a partir de tramos que representan varias operaciones (1 tramo raíz para la solicitud de Django, 1 para cada middleware y 1 para la vista).

El espacio de nombres de [métricas de traza][3] tiene el siguiente formato:

- `trace.<SPAN_NAME>.<METRIC_SUFFIX>`

Con las siguientes definiciones:

`<SPAN_NAME>`
: El nombre de la operación o `span.name` (ejemplos: `redis.command`, `pylons.request`, `rails.request`, `mysql.query`).

`<METRIC_SUFFIX>`
: El nombre de la métrica (ejemplos: `hits`, `errors`, `apdex`, `duration`). Consulte la sección a continuación.

`<TAGS>`
: Etiquetas de métricas de traza, las etiquetas posibles son: `env`, `service`, `version`, `resource`, `http.status_code`, `http.status_class`, `rpc.grpc.status_code`(requiere Datadog Agent v7.65.0+), y etiquetas de Datadog Agent (incluyendo el servidor y [etiquetas principales adicionales][4]). 
: **Nota:** Otras etiquetas configuradas en los tramos no están disponibles como etiquetas en las métricas de traza.

## Sufijo de métrica {#metric-suffix}

### Hits {#hits}

`trace.<SPAN_NAME>.hits`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM.<br>
**Descripción:** Representa el conteo de tramos creados con un nombre específico (por ejemplo, `redis.command`, `pylons.request`, `rails.request` o `mysql.query`).<br>
**Tipo de métrica:** [COUNT][5].<br>
**Etiquetas:** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

`trace.<SPAN_NAME>.hits.by_http_status`
: **Requisito previo:** Esta métrica existe para los servicios HTTP/WEB de APM si existen metadatos HTTP.<br>
**Descripción:** Representa el conteo de hits para un tramo determinado, desglosado por código de estado HTTP.<br>
**Tipo de métrica:** [COUNT][5].<br>
**Etiquetas:** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_class`, `http.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

### Distribución de latencia {#latency-distribution}

`trace.<SPAN_NAME>`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM.<br>
**Descripción:** Representa la distribución de latencia para todos los servicios, recursos y versiones en diferentes entornos y etiquetas principales adicionales. **Recomendado para todos los casos de uso de medición de latencia.**<br>
**Tipo de métrica:** [DISTRIBUTION][6].<br>
**Etiquetas:** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, `synthetics` y [etiquetas principales adicionales][4].

### Errores {#errors}

`trace.<SPAN_NAME>.errors`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM.<br>
**Descripción:** Representa el conteo de errores para un tramo determinado.<br>
**Tipo de métrica:** [COUNT][5].<br>
**Etiquetas:** `env`, `service`, `version`, `resource`, `resource_name`, `http.status_code`, `rpc.grpc.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

`trace.<SPAN_NAME>.errors.by_http_status`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM.<br>
**Descripción:** Representa el conteo de errores para un tramo determinado.<br>
**Tipo de métrica:** [COUNT][5].<br>
**Etiquetas:** `env`, `service`, `version`, `resource`, `http.status_class`, `http.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

### Apdex {#apdex}

`trace.<SPAN_NAME>.apdex`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM basado en HTTP o web.<br>
**Descripción:** Mide la puntuación de [Apdex][10] para cada servicio web.<br>
**Tipo de métrica:** [GAUGE][7].<br>
**Etiquetas:** `env`, `service`, `version`, `resource` / `resource_name`, `synthetics` y [etiquetas principales adicionales][4].

## Métricas heredadas {#legacy-metrics}

Las siguientes métricas se mantienen por compatibilidad con versiones anteriores. Para todos los casos de uso de medición de latencia, Datadog recomienda encarecidamente utilizar [métricas de distribución de latencia](#latency-distribution) en su lugar.

### Duración (heredada) {#duration-legacy}

<div class="alert alert-danger">
<strong>Importante:</strong> Las métricas de duración se mantienen solo por compatibilidad con versiones anteriores. Para todos los casos de uso de medición de latencia, Datadog recomienda encarecidamente utilizar <a href="#latency-distribution">métricas de distribución de latencia</a> en su lugar, ya que proporcionan una mayor precisión para los cálculos de percentiles y el análisis general del rendimiento.
</div>

`trace.<SPAN_NAME>.duration`
: **Requisito previo:** Esta métrica existe para cualquier servicio APM.<br>
**Descripción:** Mide el tiempo total de una colección de spans dentro de un intervalo de tiempo, incluidos los spans secundarios observados en el servicio de recolección. Para la mayoría de los casos de uso, Datadog recomienda utilizar [Latency Distribution](#latency-distribution) para calcular la latencia promedio o los percentiles. Para calcular la latencia promedio con filtros de etiquetas de servidor, puede utilizar esta métrica con la siguiente fórmula: <br>
`sum:trace.<SPAN_NAME>.duration{<FILTER>}.rollup(sum).fill(zero) / sum:trace.<SPAN_NAME>.hits{<FILTER>}.rollup(sum).fill(zero)` <br>
Esta métrica no admite agregaciones de percentiles. Lea la sección [Latency Distribution](#latency-distribution) para obtener más información. <br>
**Tipo de métrica:** [GAUGE][7].<br>
**Etiquetas:** `env`, `service`, `resource`, `http.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

### Duration by (Legacy) {#duration-by-legacy}

<div class="alert alert-danger">
<strong>Importante:</strong> Las métricas de duración se mantienen solo por compatibilidad con versiones anteriores. Para todos los casos de uso de medición de latencia, Datadog recomienda encarecidamente utilizar <a href="#latency-distribution">Latency Distribution metrics</a> en su lugar, ya que proporcionan mayor precisión para los cálculos de percentiles y el análisis general del rendimiento.
</div>

`trace.<SPAN_NAME>.duration.by_http_status`
: **Requisito previo:** Esta métrica existe para servicios APM HTTP/WEB si existen metadatos HTTP.<br>
**Descripción:** Mide el tiempo total de una colección de spans para cada estado HTTP. Específicamente, es la parte relativa del tiempo empleado por todos los spans durante un intervalo y un estado HTTP determinado, incluido el tiempo de espera en procesos secundarios.<br>
**Tipo de métrica:** [GAUGE][7].<br>
**Etiquetas:** `env`, `service`, `resource`, `http.status_class`, `http.status_code`, todas las etiquetas de servidor del Datadog Host Agent y [etiquetas principales adicionales][4].

## Impacto del muestreo en las métricas de traza {#sampling-impact-on-trace-metrics}

En la mayoría de los casos, las métricas de traza se calculan en función de todo el tráfico de la aplicación. Sin embargo, con ciertas configuraciones de muestreo de ingesta de trazas, las métricas representan solo un subconjunto de todas las solicitudes.

### Muestreo del lado de la aplicación {#application-side-sampling}

Algunos SDK admiten el muestreo del lado de la aplicación, lo que reduce la cantidad de spans antes de que se envíen al Datadog Agent. Por ejemplo, el SDK de Ruby ofrece muestreo del lado de la aplicación para reducir la sobrecarga de rendimiento. Sin embargo, esto puede afectar las métricas de traza, ya que el Datadog Agent necesita todos los spans para calcular métricas precisas. 

Muy pocos SDK admiten esta configuración y, por lo general, no se recomienda su uso.

### Muestreo de OpenTelemetry {#opentelemetry-sampling}

Los mecanismos de muestreo nativos del SDK de OpenTelemetry reducen la cantidad de spans enviados al colector de Datadog, lo que resulta en métricas de traza muestreadas y potencialmente inexactas.

### Muestreo de X-Ray {#x-ray-sampling}

Los spans de X-Ray se muestrean antes de enviarse a Datadog, lo que significa que las métricas de traza podrían no reflejar todo el tráfico.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_collection/
[2]: /es/tracing/trace_pipeline/ingestion_mechanisms
[3]: /es/tracing/glossary/#trace-metrics
[4]: /es/tracing/guide/setting_primary_tags_to_scope/#add-additional-primary-tags-in-datadog
[5]: /es/metrics/types/?tab=count#metric-types
[6]: /es/metrics/types/?tab=distribution#metric-types
[7]: /es/metrics/types/?tab=gauge#metric-types
[8]: /es/internal_developer_portal/catalog/#service-types
[9]: /es/tracing/glossary/#services
[10]: /es/tracing/guide/configure_an_apdex_for_your_traces_with_datadog_apm/
[11]: /es/opentelemetry/setup/collector_exporter/#span-metrics-connector
[12]: /es/opentelemetry/ingestion_sampling/