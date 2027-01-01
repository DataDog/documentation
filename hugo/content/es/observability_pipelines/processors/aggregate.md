---
description: Aprenda a usar el procesador Aggregate para combinar múltiples métricas
  con los mismos valores de etiqueta en una sola muestra.
disable_toc: false
products:
- icon: metrics
  name: Métricas
  url: /observability_pipelines/configuration/?tab=metrics#pipeline-types
title: Procesador Aggregate
---
{{< product-availability >}}

## Descripción general {#overview}

El procesador Aggregate combina múltiples métricas con los mismos valores de etiqueta en una sola muestra según el modo de agregación seleccionado. La agregación de métricas puede ayudar a reducir el volumen y los costos de sus métricas.

## Configuración {#setup}

Para configurar el procesador Aggregate:

1. Defina una consulta de filtro. Consulte la [Sintaxis de búsqueda de métricas][1] para obtener información sobre cómo crear consultas.
    - Las métricas que no coinciden con la consulta de filtro se envían al siguiente paso de la canalización.
    - Las métricas que coinciden con la consulta se agregan y las métricas agregadas se envían al siguiente paso de la canalización.
1. En el menú desplegable **Mode**, seleccione la función de agregación que desea utilizar. Consulte la sección [Modos](#modes) para obtener detalles.
1. En el campo **Interval**, ingrese la ventana de tiempo en segundos para agregar las métricas. El valor máximo es de 60 segundos.

### Configuración opcional {#optional-settings}

**Use event timestamp** está habilitado de forma predeterminada y agrupa las métricas en ventanas de tiempo según la marca de tiempo de cada métrica. Desactívelo para agrupar las métricas según el momento en que el Worker las procesa. Consulte la sección [Agrupación por marca de tiempo](#grouping-by-timestamp) para obtener más información.

**Allowed lateness** está disponible cuando **Use event timestamp** está habilitado. En el campo **Allowed lateness**, ingrese la cantidad de segundos que una ventana de tiempo acepta métricas tardías después de su hora de finalización. Ingrese `0` para descartar todas las métricas tardías. Consulte la sección [Métricas tardías](#late-metrics) para obtener más información.

**Nota**: Un mayor retraso permitido aumenta el uso de memoria.

## Cómo funciona el procesador {#how-the-processor-works}

### Agrupación por marca de tiempo {#grouping-by-timestamp}

Cuando **Use event timestamp** está habilitado, el procesador agrupa las métricas por la marca de tiempo de cada métrica, no por el tiempo de ingesta (cuando el Worker procesa la métrica).

Las ventanas de tiempo comienzan en momentos fijos basados en el intervalo. Por ejemplo, con un intervalo de 10 segundos, las primeras tres ventanas son:

- 12:00:00 a 12:00:10
- 12:00:10 a 12:00:20
- 12:00:20 a 12:00:30

Una métrica con una marca de tiempo de 12:00:07 entra en la ventana de 12:00:00 a 12:00:10 si la métrica llega dentro del retraso permitido.

Agrupar métricas por marca de tiempo es útil para destinos que utilizan la marca de tiempo de la métrica como clave. Por ejemplo, Datadog Metrics sobrescribe valores anteriores que tienen la misma marca de tiempo. Agrupar métricas por marca de tiempo evita que muestras distintas se sobrescriban entre sí.

#### Métricas tardías {#late-metrics}

El periodo de gracia de **Allowed lateness** comienza al finalizar la ventana y se basa en el reloj del sistema del Worker. Después de que finaliza el periodo de gracia, el procesador cierra la ventana permanentemente y envía sus métricas agregadas. El procesador descarta cualquier métrica posterior para esa ventana y las cuenta en la métrica `pipelines.component_discarded_events_total`. Consulte [Pipelines Usage Metrics][3] para obtener más información.

Por ejemplo, con un intervalo de 10 segundos y un retraso permitido de 5 segundos, la ventana de 12:00:00 a 12:00:10 acepta métricas hasta las 12:00:15 según el reloj del sistema del Worker. Para una métrica con una marca de tiempo de 12:00:07:

- Si la métrica llega a las 12:00:13, se agrega a la ventana de 12:00:00 a 12:00:10.
- Si la métrica llega a las 12:00:16, se descarta porque la ventana se cerró a las 12:00:15.

A las 12:00:15, el procesador envía las métricas agregadas para la ventana de 12:00:00 a 12:00:10.

## Modos {#modes}

El procesador Aggregate puede combinar métricas en una sola métrica según los siguientes modos. Algunos modos están disponibles solo para [tipos de métrica][2] específicos, incrementales o absolutos.

| Modo   | Descripción                                                                            | Métricas incrementales | Métricas absolutas |
| ------ | -------------------------------------------------------------------------------------- | :-----------------: | :--------------: |
| Auto   | Modo predeterminado. Suma las métricas incrementales y utiliza el valor más reciente para las métricas absolutas. | {{< X >}}           | {{< X >}}        |
| Sum    | Suma los valores de las métricas.                                                                | {{< X >}}           |                  |
| Count  | Cuenta la cantidad de veces que se recibe la métrica.                                     | {{< X >}}           | {{< X >}}        |
| Latest | Devuelve el valor de métrica más reciente.                                                       |                     | {{< X >}}        |
| Max    | Devuelve el valor máximo de la métrica.                                                      |                     | {{< X >}}        |
| Mean   | Devuelve el valor promedio de la métrica.                                                         |                     | {{< X >}}        |
| Min    | Devuelve el valor mínimo de la métrica.                                                      |                     | {{< X >}}        |

[1]: /es/observability_pipelines/search_syntax/metrics/
[2]: /es/observability_pipelines/configuration/?tab=metrics#metrics-data
[3]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/