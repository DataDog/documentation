---
description: Aprenda cómo el Observability Pipelines Worker detecta anomalías en los
  registros.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Log Anomaly Detection
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!">}}
Log Anomaly Detection está en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

El Observability Pipelines Worker puede detectar anomalías en los registros enviados a sus destinos. El Worker detecta dos tipos de anomalías:

- Nuevos patrones de registros con un estado de advertencia o error
- Un aumento repentino de registros con un estado de advertencia o error

El Worker busca estas anomalías después de que los registros han pasado por todos los procesadores, pero antes de que se envíen a sus destinos. La detección de anomalías le brinda una vista agregada de sus anomalías para que pueda actuar sobre ellas. Por ejemplo, si ve una gran cantidad de registros `status:warn` agregados, puede agregar un [Sample processor][1] para muestrear esos registros antes de que se envíen a su destino.

**Nota**: Log Anomaly Detection está disponible para las versiones 2.25.0 y posteriores del Worker.

## Cómo se detectan las anomalías {#how-anomalies-are-detected}

El Worker envía los siguientes datos a Datadog:

- **Firmas de registros**: Representaciones tokenizadas de sus registros que describen su estructura, sin incluir los datos reales del registro.
- **Registros de muestra**: Un registro de muestra para cada [patrón de registro](#how-logs-are-grouped-by-patterns), enviado cada minuto. A diferencia de las firmas, los registros de muestra incluyen datos de registro.

Datadog agrupa los registros en patrones para determinar el comportamiento anómalo. Para obtener más detalles, consulte la sección [Cómo se agrupan los registros por patrones](#how-logs-are-grouped-by-patterns).

**Nota**: Cuando envía registros desde un servicio nuevo o a una canalización nueva, Datadog primero establece una línea base, por lo que puede tardar hasta 24 horas en detectar la primera anomalía.

### Cómo se agrupan los registros por patrones {#how-logs-are-grouped-by-patterns}

Los registros tienen el mismo patrón si tienen los mismos valores para lo siguiente:

- La firma (el campo `message` tokenizado)
- `env`
- `source`
- `service`
- `status`
- ID de la canalización
- Destino

Por ejemplo, si se envían los mismos registros a dos destinos, forman dos patrones separados.

### Estados de anomalía {#anomaly-statuses}

Cada anomalía tiene uno de los siguientes estados:

- {{< ui >}}Ongoing{{< /ui >}}: El Worker sigue recibiendo registros con los patrones anómalos.
- {{< ui >}}Resolved{{< /ui >}}: El Worker no ha recibido registros con los patrones anómalos durante 10 minutos.
- {{< ui >}}Expired{{< /ui >}}: La anomalía estuvo en estado {{< ui >}}Ongoing{{< /ui >}} durante más de 48 horas sin que se tomara ninguna medida, como agregar un [Sample processor][1]. Los registros con esos patrones ya no se consideran anómalos.

## Habilitar la detección de anomalías en registros {#enable-log-anomaly-detection}

Para habilitar la detección de anomalías en registros:

1. Navegue a [Observability Pipelines][2].
1. Seleccione su canalización.
1. Haga clic en el engranaje en la parte superior derecha de la página de su canalización y seleccione {{< ui >}}Pipeline Settings{{< /ui >}}.
1. Habilite {{< ui >}}Anomaly Detection{{< /ui >}}.
1. Haga clic en {{< ui >}}Done{{< /ui >}} y vuelva a implementar su canalización para que los cambios surtan efecto.

## Ver anomalías en registros {#view-log-anomalies}

Para ver anomalías en registros:

1. Navegue a [Observability Pipelines][2].
1. Expanda {{< ui >}}Watchdog Insights{{< /ui >}}.
1. Haga clic en una anomalía en la lista para abrir el panel lateral y ver detalles, como la cantidad de registros de error.

### Ver patrones para los registros enviados al destino de Datadog Logs {#view-patterns-for-logs-sent-to-the-datadog-logs-destination}

Para los registros enviados al destino de Datadog Logs e [indexados][3] en Datadog, puede ver un desglose visual de los patrones de registro encontrados. Para ver los patrones:

1. En el panel lateral de anomalías, vaya a la sección {{< ui >}}Next steps{{< /ui >}} para ver la lista de patrones.
1. En la columna {{< ui >}}Message{{< /ui >}}, coloque el cursor sobre un valor agregado para abrir {{< ui >}}Distribution of values by Pattern Inspector{{< /ui >}} y obtener una vista previa de una distribución de sus valores.
1. Haga clic en un patrón para ver una lista de registros de muestra.

{{< img src="observability_pipelines/log_anomaly_detection/pattern_distribution.png" alt="La sección Next steps muestra una lista de patrones de registro y una distribución de valores para un valor agregado resaltado." style="width:100%;" >}}

[1]: /es/observability_pipelines/processors/sample/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /es/logs/log_configuration/indexes/