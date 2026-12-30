---
aliases:
- /es/metrics/otlp
description: Comprenda cómo los tipos de métricas OTLP (sumas, gauges, histogramas,
  resúmenes) se asignan a los tipos de métricas de Datadog.
further_reading:
- link: metrics/distributions
  tag: Documentación
  text: Obtenga más información sobre las distribuciones
- link: opentelemetry/
  tag: Documentación
  text: Obtenga más información sobre OpenTelemetry
- link: /opentelemetry/guide/otlp_delta_temporality/
  tag: Guía
  text: Producción de métricas de temporalidad delta con OpenTelemetry
title: Metrics Types OTLP
---
## Descripción general {#overview}

Datadog Agent y OpenTelemetry Collector pueden ingerir métricas en el formato OpenTelemetry (OTLP), que pueden producir las aplicaciones instrumentadas con OpenTelemetry.

Datadog Agent y OpenTelemetry Collector admiten los siguientes tipos de métricas OTLP:
- Sumas
- Gauges
- Histogramas
- Resúmenes

Estos tipos de métricas OTLP se asignan a los tipos de métricas de Datadog:

- RECUENTO
- GAUGE
- DISTRIBUCIÓN
- HISTOGRAMA (Explícito, Exponencial)

Una sola métrica OTLP puede asignarse a varias métricas de Datadog con un sufijo que indica su significado.

**Nota**: OpenTelemetry proporciona instrumentos de API de métricas (`Gauge`, `Counter`, `UpDownCounter`, `Histogram`, etcétera), cuyas mediciones pueden exportarse como métricas OTLP (Suma, Gauge, Histograma). Son posibles otras fuentes para las métricas OTLP. Las aplicaciones y bibliotecas pueden permitir personalizar las métricas OTLP que producen. Lea la documentación de su SDK de OpenTelemetry o de la aplicación que produce OTLP para comprender las métricas OTLP producidas y cómo personalizarlas.

**Nota**: El protocolo OpenTelemetry admite dos formas de representar métricas en el tiempo: [Temporalidad acumulativa y delta][2], lo que afecta a las métricas descritas a continuación. Establezca la preferencia de temporalidad de la implementación de OpenTelemetry en **DELTA**, ya que establecerla en CUMULATIVE puede descartar algunos puntos de datos durante el inicio de la aplicación (o del recopilador). Para obtener más información, lea [Producción de métricas de temporalidad delta con OpenTelemetry][3].

## Tipos de métricas {#metric-types}

### Asignación {#mapping}


{{< tabs >}}
{{% tab "Suma" %}}

Una suma de OTLP representa una suma de mediciones informadas durante un intervalo de tiempo. Por ejemplo, una suma se puede utilizar para realizar un seguimiento del número total de conexiones realizadas a una base de datos o del número total de solicitudes a un punto de conexión. Las sumas tienen dos características que influyen en la asignación:

- *Temporalidad de agregación*, que puede ser acumulativa o delta. Las métricas delta no tienen superposición en sus intervalos de tiempo, mientras que las métricas acumulativas representan un intervalo de tiempo desde un punto de inicio fijo en el tiempo.
- *Monotonicidad*. Las sumas monótonas nunca disminuyen y solo admiten la adición al recuento subyacente.

La asignación predeterminada es la siguiente:
1. Para sumas acumulativas monótonas, se calcula la diferencia entre puntos consecutivos y se informa a Datadog como un recuento. El primer punto se almacena pero se omite. Para recuperar el valor en la carga útil de OTLP, utilice la [`cumsum` función aritmética][1].
2. Las sumas acumulativas no monótonas se exportan como gauges de Datadog.
3. Las sumas delta se exportan como recuentos de Datadog.

   Si combina estos recuentos con métricas de tasa equivalentes de Datadog, consulte [Obtenga vistas precisas por segundo de los recuentos de OpenTelemetry][2].

[1]: /es/dashboards/functions/arithmetic/#cumulative-sum
[2]: /es/metrics/open_telemetry/query_metrics/#get-accurate-per-second-views-of-opentelemetry-counts
{{% /tab %}}
{{% tab "Gauge" %}}

Un gauge de OTLP representa un valor muestreado en un momento dado. Solo el último valor en un intervalo de tiempo determinado se incluye en las métricas de OTLP.

Los gauges de OTLP se asignan a los gauges de Datadog, ya que no proporcionan una semántica de agregación. Tanto los puntos de datos de gauge de tipo entero como los de punto flotante se asignan a números de punto flotante en el formato de Datadog. 

{{% /tab %}}
{{% tab "Histograma" %}}

OTLP define dos tipos de histograma para representar distribuciones de valores:

- **Histograma de cubetas explícitas**: utiliza límites de cubetas fijos, definidos por el usuario o predeterminados del SDK. Cada cubeta cuenta cuántos valores medidos caen dentro de sus límites. También almacena la suma, el recuento y, opcionalmente, el mínimo/máximo.
- **Histograma exponencial**: utiliza límites de cubetas calculados dinámicamente basados en un parámetro de escala (`base = 2^(2^(-scale))`), lo que permite un alto rango dinámico con un pequeño error relativo. Datadog admite escalas en el rango `[-4, 8]`.

Ambos tipos tienen una característica que influye en la asignación:

- *Temporalidad de agregación*, que puede ser acumulativa o delta. Las métricas delta no tienen superposición en sus intervalos de tiempo, mientras que las métricas acumulativas representan un intervalo de tiempo desde un punto de inicio fijo en el tiempo.

La asignación predeterminada para ambos tipos de temporalidad de histograma es la siguiente:

- **Delta (predeterminado y recomendado)**: Los histogramas de cubetas explícitas y exponenciales se ingieren de forma nativa y se almacenan conservando su estructura de cubetas original. Los histogramas con un recuento de 0 se descartan.
- **Acumulativa**: Se calcula la diferencia entre puntos consecutivos y se informa a Datadog como una distribución. Las diferencias con un recuento de 0 no se informan.

**Nota**: Consulte [Producción de métricas de temporalidad delta con OpenTelemetry][3] para obtener instrucciones de configuración.

Las agregaciones de percentiles se calculan directamente a partir de la estructura de cubetas nativa. El mínimo y el máximo se almacenan cuando se proporcionan; si no están presentes en los datos originales, se derivan de los límites de las cubetas.

[3]: /es/opentelemetry/guide/otlp_delta_temporality/

{{% /tab %}}
{{% tab "Resumen" %}}

Un resumen OTLP es un tipo heredado que transmite información de cuantiles sobre una población durante un intervalo de tiempo. Los SDK de OpenTelemetry no producen tipos de resumen OTLP, pero otros componentes pueden producirlos por compatibilidad con versiones anteriores.

`<METRIC_NAME>.sum`
: Suma de los valores desde que la aplicación comenzó a producir la métrica.<br>
**Tipo en la aplicación de Datadog**: COUNT

`<METRIC_NAME>.count`
: Número de valores en la población. <br>
**Tipo en la aplicación de Datadog**: COUNT

`<METRIC_NAME>.quantile`, etiquetado por `quantile`
: Valor de un cuantil determinado.<br>
**Tipo en la aplicación de Datadog**: GAUGE

{{% /tab %}}
{{< /tabs >}}

### Asignación de atributos {#attribute-mapping}

OTLP admite dos tipos de atributos: atributos a nivel de punto de datos y atributos de recurso. Estos atributos pueden seguir las convenciones semánticas de OpenTelemetry y tener una semántica bien conocida.

El Datadog Agent y la ingesta OTLP de Datadog asignan los atributos a nivel de punto de datos como etiquetas. Los atributos de recurso que siguen las convenciones semánticas de OpenTelemetry se asignan a las convenciones equivalentes de Datadog si existen.

Para agregar todos los atributos de recurso como etiquetas al usar el exportador HTTP OTLP del Collector, configure `resource_attributes_as_tags` en el [`dd-otel-metric-config` encabezado][6].

### Ejemplo {#example}

{{< tabs >}}
{{% tab "Suma" %}}

Suponga que utiliza un instrumento Counter de OpenTelemetry en una sola aplicación que, de forma predeterminada, exporta métricas de tipo suma acumulativa **monótona**. La siguiente tabla resume el comportamiento de Datadog:

| Período de recolección | Valores del contador    | Valor de suma OTLP | Valor reportado a Datadog | Tipo en la aplicación de Datadog | Notas                                          |
|-------------------|-------------------|----------------|---------------------------| ------------------- |------------------------------------------------|
| #1                | [1,1,1,2,2,2,3,3] | 15             | Ninguno                      |  COUNT              | El valor del primer período de recolección no se reporta. |
| #2                | [3,4,1,2]         | 25             | 10                        |  COUNT              | Se reporta la diferencia entre los valores.     |
| #3                | []                | 25             | 0                         |  COUNT              | No se reportaron nuevos valores en este periodo.    |

Suponga que usa un instrumento UpDownCounter de OpenTelemetry de una sola aplicación que, de forma predeterminada, exporta métricas del tipo Sum acumulativo. La siguiente tabla resume el comportamiento de Datadog:

| Período de recolección | Valores de UpDownCounter | Valor de Sum de OTLP | Valor reportado a Datadog | Tipo en la aplicación de Datadog |
|-------------------|----------------------|----------------|---------------------------| ------------------- |
| #1                | [1,1,1,2,2,2,3,3]    | 15             | 15                        | GAUGE               |
| #2                | [3,-4,1,2]           | 17             | 17                        | GAUGE               |
| #3                | [-1]                 | 16             | 16                        | GAUGE               |

{{% /tab %}}
{{% tab "Gauge" %}}

Suponga que usa un instrumento gauge de OpenTelemetry, `temperature`, de una sola aplicación.
La siguiente tabla resume el comportamiento de Datadog:

| Período de recolección | Instrumento gauge | Valor gauge de OTLP | Valor reportado a Datadog | Tipo en la aplicación de Datadog |
|-------------------|------------------|------------------|---------------------------| ------------------- |
| #1                | 71.5             | 71.5             | 71.5                      | GAUGE               |
| #2                | 72               | 72               | 72                        | GAUGE               |
| #3                | 70               | 70               | 70                        | GAUGE               |

{{% /tab %}}
{{% tab "Histogram" %}}

Suponga que usa un instrumento Histogram de OpenTelemetry, `request.response_time.histogram`, de dos servidores web: `webserver:web_1` y `webserver:web_2`. Suponga que en un período de recolección determinado, `webserver:web_1` informa la métrica con los valores `[1,1,1,2,2,2,3,3]`, y `webserver:web_2` informa la misma métrica con los valores `[1,1,2]`. Durante este período de recolección, las siguientes cinco agregaciones representan la distribución estadística global de todos los valores recolectados de ambos servidores web:

| Metric Name                                | Valor  | Tipo en la aplicación de Datadog |
| ------------------------------------------ | ------ | ------------------- |
| `avg:request.response_time.distribution`   | `1.73` | GAUGE               |
| `count:request.response_time.distribution` | `11`   | RECUENTO               |
| `max:request.response_time.distribution`   | `3`    | GAUGE               |
| `min:request.response_time.distribution`   | `1`    | GAUGE               |
| `sum:request.response_time.distribution`   | `19`   | COUNT               |

[Lea más sobre las distribuciones][1] para comprender cómo configurar agregaciones adicionales.

Como alternativa, si usa el modo `counters`, la opción `send_aggregation_metrics` está habilitada y los límites de los intervalos del histograma se establecen en `[-inf, 2, inf]`, se informan las siguientes métricas:

| Metric Name                                 | Valor  | Etiquetas                                | Tipo en la aplicación de Datadog |
| ------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`  | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`    | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.max`    | `3`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.min `   | `1`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.bucket` | `6`    | `lower_bound:-inf`, `upper_bound:2` | GAUGE               |
| `request.response_time.distribution.bucket` | `2`    | `lower_bound:2`, `upper_bound:inf`  | GAUGE               |

[1]: /es/metrics/distributions
{{% /tab %}}
{{% tab "Resumen" %}}

Suponga que envía una métrica OTLP Summary heredada, `request.response_time.summary`, de un servidor web. Suponga que, en un período de recolección determinado, el servidor web informa la métrica con los valores `[1,1,1,2,2,2,3,3]`. Se informarían las siguientes métricas si están habilitados los cuantiles mínimo, máximo y de la mediana:

| Metric Name                                   | Valor  | Etiquetas                                | Tipo en la aplicación de Datadog |
| --------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`    | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`      | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.quantile` | `1`    | `quantile:0`                        | GAUGE               |
| `request.response_time.distribution.quantile` | `2`    | `quantile:0.5`                      | GAUGE               |
| `request.response_time.distribution.quantile` | `3`    | `quantile:1.0`                      | GAUGE               |


{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/opentelemetry/schema_semantics/hostname/
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#temporality
[3]: /es/opentelemetry/guide/otlp_delta_temporality/
[4]: https://www.datadoghq.com/blog/engineering/computing-accurate-percentiles-with-ddsketch/
[5]: /es/metrics/distributions/
[6]: /es/opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header