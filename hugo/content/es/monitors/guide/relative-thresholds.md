---
description: Configure umbrales relativos (versión preliminar) para comparar valores
  de métricas con líneas base históricas, incluyendo consultas de percentiles, umbrales
  de recuperación y limitaciones.
title: Umbrales relativos
---
## Descripción general {#overview}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los umbrales relativos están en versión preliminar y están disponibles para monitores de métricas.
{{< /callout >}}

Los umbrales relativos le permiten alertar cuando una métrica se desvía de su comportamiento histórico, sin tener que elegir un umbral fijo.

En lugar de enviar una alerta cuando una métrica supera un valor específico, como 100 ms, envíe una alerta cuando supere un múltiplo de su línea base histórica. Por ejemplo, envíe una alerta cuando una métrica supere `1.5x` su promedio durante la última semana.

Los umbrales relativos son útiles para métricas cuyos valores normales varían entre servicios, hosts u otros grupos, o que cambian gradualmente con el tiempo. Proporcionan una alternativa a los umbrales estáticos y a la detección de anomalías cuando desea detectar un grado de cambio conocido.

## Cómo funcionan los umbrales relativos {#how-relative-thresholds-work}

Un umbral relativo compara dos valores:

- **Valor actual**: El valor de la métrica calculado durante la ventana de evaluación del monitor, como el promedio de los últimos 5 minutos.
- **Umbral histórico**: Un umbral calculado a partir de datos históricos de métricas y multiplicado por un factor.

Por ejemplo, configure un monitor para que envíe una alerta cuando:

`Average over the last 5 minutes > 1.5x the average over the last week`

Si la latencia de solicitud promedio histórica de un servicio es de 200 ms, su umbral de alerta es de 300 ms. Si el promedio histórico aumenta posteriormente a 250 ms, su umbral de alerta se convierte en 375 ms.

A diferencia de un umbral estático, el umbral se adapta al comportamiento histórico de la métrica.

### Línea base histórica {#historical-baseline}

El umbral histórico se calcula utilizando una agregación durante una ventana de tiempo más larga. La agregación y la ventana de tiempo determinan cómo responde la línea base al comportamiento pasado.

Los umbrales relativos admiten ventanas históricas de 1 semana a 6 meses.

Los umbrales históricos se recalculan diariamente a medianoche UTC. El umbral calculado permanece constante entre actualizaciones, mientras que el monitor continúa evaluando los valores actuales de la métrica según su frecuencia de evaluación configurada.

El recálculo diario proporciona una línea base estable que se ajusta a los cambios a largo plazo sin reaccionar inmediatamente a cada fluctuación a corto plazo.

### Monitores agrupados {#grouped-monitors}

Para los monitores agrupados por dimensiones como `service`, `host` o `region`, Datadog calcula un umbral histórico separado para cada grupo.

Por ejemplo, un monitor agrupado por `service` podría tener los siguientes valores:

| Servicio | Promedio histórico | Multiplicador | Umbral de alerta |
|---|---:|---:|---:|
| Servicio A | 100 ms | `1.5x` | 150 ms |
| Servicio B | 400 ms | `1.5x` | 600 ms |
| Servicio C | 800 ms | `1.5x` | 1.200 ms |

Cada servicio se evalúa de forma independiente con respecto a su propio umbral.

Los umbrales por grupo permiten que un solo monitor cubra servicios con diferentes características operativas normales sin requerir umbrales estáticos separados.

## Configurar un umbral relativo {#configure-a-relative-threshold}

Para configurar un umbral relativo:

1. Cree o edite un [monitor de métricas][1].
2. Defina la métrica y su ventana de evaluación.
3. En las condiciones de alerta, seleccione un umbral relativo.
4. Seleccione la agregación de umbral y la ventana de retrospectiva.
5. Establezca un multiplicador. Use un multiplicador mayor que uno para detectar aumentos o menor que uno para detectar caídas.
6. Opcionalmente, configure un umbral de recuperación.
7. Verifique los umbrales calculados en el gráfico de vista previa antes de guardar.

### Sintaxis de consulta {#query-syntax}

Los umbrales relativos son compatibles con los monitores de métricas que usan consultas de Formulas and Functions.

La consulta del monitor usa `threshold` como marcador de posición para el umbral calculado:

```text
formula("query1").rollup("avg").last("5m") > threshold
```

El umbral histórico se define en `options.thresholds.critical_query`:

```text
formula("query1").rollup("avg").last("1w").multiplier(1.5)
```

La consulta histórica tiene la siguiente estructura:

```text
formula("<EXPRESSION>").rollup("<AGGREGATION>").last("<WINDOW>").multiplier(<FACTOR>)
```

- `formula`: una fórmula que hace referencia a las variables de consulta de métricas. Las fórmulas pueden contener expresiones aritméticas.
- `rollup`: la agregación utilizada para calcular el valor histórico, como `avg` o `percentile`. La consulta del monitor y la consulta histórica pueden usar diferentes agregaciones.
- `last`: la ventana de retrospectiva histórica, como `1w` o `1mo`.
- `multiplier`: un multiplicador numérico aplicado al valor histórico agregado. Requerido para la consulta del umbral de alerta.

El multiplicador se aplica al resultado de la agregación histórica, en lugar de a los puntos de datos individuales. Para un umbral `1.5x`, use `.multiplier(1.5)` en la consulta.

El multiplicador de alerta debe ser mayor que cero, no debe ser igual a `1x` y no debe tener más de dos decimales.

Defina la consulta de recuperación opcional en `options.thresholds.critical_recovery_query` usando la misma sintaxis que `options.thresholds.critical_query`. El multiplicador de recuperación es opcional. Si se establece, debe estar estrictamente entre `1x` y el multiplicador de alerta.

### Ejemplos de API {#api-examples}

#### Alertar sobre un aumento {#alert-on-an-increase}

El siguiente ejemplo alerta cuando la duración promedio del trabajo durante 5 minutos excede `1.5x` su promedio semanal histórico, agrupado por trabajo.

```json
{
  "name": "Job duration above historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Job duration is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.2)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.job.duration{env:prod} by {job}"
      }
    ]
  }
}
```

Reemplace `example.job.duration` con su métrica.

En este ejemplo:

- El monitor entra en `ALERT` cuando la duración promedio actual excede `1.5x` el promedio semanal histórico.
- El monitor se recupera cuando el promedio actual cae hasta o por debajo de `1.2x` el promedio semanal histórico.
- Cada trabajo tiene su propio umbral calculado.

#### Alertar sobre una caída {#alert-on-a-drop}

El siguiente ejemplo alerta cuando el rendimiento promedio del servicio durante 15 minutos cae por debajo de `0.5x` su promedio semanal histórico, agrupado por servicio. Use `< threshold` en la consulta del monitor para una alerta de caída.

```json
{
  "name": "Service throughput below historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"15m\") < threshold",
  "message": "Service throughput is below its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.9)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.service.throughput{env:prod} by {service}"
      }
    ]
  }
}
```

Reemplace `example.service.throughput` con su métrica.

En este ejemplo:

- El monitor entra en `ALERT` cuando el rendimiento promedio durante 15 minutos cae por debajo de `0.5x` el promedio semanal histórico.
- El monitor se recupera cuando el promedio actual aumenta hasta o por encima de `0.9x` el promedio semanal histórico.
- Cada servicio tiene su propio umbral calculado.

Consulte la [Monitors API][2] para obtener opciones de configuración adicionales.

### Consultas de percentiles {#percentile-queries}

Los umbrales relativos admiten agregaciones de percentiles en [métricas de distribución][6] con percentiles habilitados. Elija la agregación para la ventana de evaluación del monitor independientemente de la agregación para la ventana histórica.

Para una variable de métrica como `p95:example.request.duration{env:prod} by {service}`:

- El prefijo `p95:` en la variable de métrica establece el rango de percentil, en este caso el percentil 95.
- `.rollup("percentile")` calcula ese percentil a través de los datos de distribución en la ventana especificada por `.last(...)`.
- `.rollup("avg")` promedia los valores de series temporales de la consulta durante esa ventana. Con una variable `p95:`, este es el promedio de los valores p95 en las series temporales.

**Nota:** Un promedio de valores p95 y un p95 calculado a través de los datos de distribución de toda la ventana pueden diferir. Usar `.rollup("avg")` con una variable `p95:` no cambia la variable a `avg:`.

Los siguientes ejemplos usan la misma variable `p95:` para ambas ventanas. Cada servicio tiene su propio umbral, y el multiplicador `1.5x` se aplica después de la agregación histórica.

| Comparación | Valor actual en 5 minutos | Umbral histórico en 1 semana |
|---|---|---|
| Percentil vs. percentil | p95 de los datos de distribución | `1.5x` el p95 de los datos de distribución |
| Percentil vs. promedio | p95 de los datos de distribución | `1.5x` el promedio de los valores de series temporales p95 |
| Promedio vs. percentil | Promedio de los valores de series temporales p95 | `1.5x` el p95 de los datos de distribución |

Reemplace `example.request.duration` con una métrica de distribución que tenga habilitados los percentiles.

{{< tabs >}}
{{% tab "Percentil vs. percentil" %}}

Alertar cuando la duración de las solicitudes en el p95 durante 5 minutos exceda `1.5x` el p95 histórico semanal.

```json
{
  "name": "Request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "Percentil vs. promedio" %}}

Alertar cuando la duración de las solicitudes en el p95 durante 5 minutos exceda `1.5x` el promedio de los valores de las series temporales de p95 durante la última semana.

```json
{
  "name": "Request duration p95 above historical average of p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"percentile\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{% tab "Promedio vs. percentil" %}}

Alertar cuando el promedio de los valores de las series temporales del p95 de la duración de las solicitudes durante 5 minutos exceda `1.5x` el p95 histórico semanal.

```json
{
  "name": "Average request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Average request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

{{% /tab %}}
{{< /tabs >}}

## Limitaciones {#limitations}

Los umbrales relativos tienen las siguientes restricciones:

| Restricción | Descripción |
|---|---|
| Tipos de monitor | Compatible con monitores de métricas que utilizan consultas de Formulas and Functions. |
| Ventana histórica | Debe tener una duración de entre 1 semana y 6 meses y ser al menos tan larga como la ventana de evaluación del monitor. |
| Tipos de umbral | Admite consultas de umbral crítico y consultas de umbral de recuperación crítico. Los umbrales de advertencia relativos no son compatibles en esta versión preliminar. |
| Umbrales estáticos | Los umbrales relativos y estáticos no se pueden combinar en el mismo monitor. |
| Resultado de la consulta | La consulta de umbral debe producir, para cada grupo coincidente, un umbral numérico que pueda compararse con el valor evaluado actual. |
| Datos históricos | Debe haber suficientes datos históricos disponibles para calcular el umbral de un grupo. |
| Frecuencia de actualización | Los umbrales históricos se recalculan diariamente en lugar de en cada evaluación del monitor. |

Las consultas del monitor y las consultas históricas deben producir resultados compatibles para la comparación. Si Datadog no puede calcular un umbral histórico para un grupo, el monitor no puede realizar la comparación para ese grupo. Por ejemplo, un grupo podría no tener datos históricos coincidentes.

Cuando los datos históricos no están disponibles, la [configuración para casos sin datos][3] del monitor determina cómo se maneja la ausencia de un resultado evaluable.

## Casos de uso para umbrales relativos {#use-cases-for-relative-thresholds}

Utilice umbrales relativos para detectar un cambio significativo respecto a una línea base establecida. El cambio esperado debería poder expresarse como una proporción.

{{% collapse-content title="Detecte regresiones de rendimiento" level="h3" expanded=false %}}

Monitoree métricas como la latencia de solicitud, la duración del procesamiento o el tiempo de procesamiento de la cola.

Por ejemplo, genere una alerta cuando el tiempo de ejecución de un trabajo exceda `1.5x` su promedio histórico. Un único monitor agrupado detecta regresiones en trabajos con diferentes tiempos de ejecución.

{{% /collapse-content %}}

{{% collapse-content title="Monitoree recursos con diferentes líneas base" level="h3" expanded=false %}}

Monitoree un conjunto de servicios o hosts sin elegir umbrales individuales para cada recurso.

Por ejemplo, un servicio podría consumir normalmente un 10% de CPU mientras que otro consume un 60%. Un umbral relativo puede identificar aumentos respecto al comportamiento normal de cada servicio utilizando un único monitor agrupado.

{{% /collapse-content %}}

{{% collapse-content title="Monitoree cargas de trabajo que crecen con el tiempo" level="h3" expanded=false %}}

Monitoree métricas donde el valor esperado aumenta o disminuye gradualmente a medida que un negocio o servicio evoluciona.

Por ejemplo, genere una alerta cuando la duración de un trabajo de procesamiento de datos programado regularmente exceda `1.5x` su promedio histórico.

Debido a que el umbral se adapta con el tiempo, no necesita ajustar repetidamente un umbral estático a medida que cambian las condiciones operativas normales.

{{% /collapse-content %}}

## Alternativas a los umbrales relativos {#alternatives-to-relative-thresholds}

Un umbral relativo compara los valores actuales con una línea base histórica agregada que se actualiza una vez al día. Este enfoque funciona mal cuando una métrica tiene un punto de falla fijo, una línea base cercana a cero, patrones recurrentes fuertes, historial limitado o un rango esperado que cambia más de una vez al día. Las siguientes secciones describen cada caso y recomiendan una alternativa.

{{% collapse-content title="Métricas con un límite absoluto conocido" level="h3" expanded=false %}}

Si una métrica tiene un límite de falla claro, utilice un umbral estático.

Por ejemplo, alertar cuando el uso del disco supera el 90% suele ser más apropiado que alertar cuando el uso del disco supera `1.5x` su promedio histórico.

Un umbral relativo puede aumentar junto con una degradación sostenida, lo que podría permitir que un valor poco saludable se convierta en parte de la línea base.

{{% /collapse-content %}}

{{% collapse-content title="Líneas base cercanas a cero" level="h3" expanded=false %}}

Las comparaciones relativas pueden ser engañosas cuando los valores históricos son cero o pequeños.

Por ejemplo, aumentar de un error por hora a tres errores por hora es un aumento del 200%, pero podría no representar un incidente significativo.

Considere usar un umbral absoluto cuando los cambios pequeños en métricas de bajo volumen no deban activar alertas.

{{% /collapse-content %}}

{{% collapse-content title="Métricas con estacionalidad diaria o semanal" level="h3" expanded=false %}}

Los umbrales relativos agregan datos históricos durante un período más largo en lugar de modelar el comportamiento esperado para una hora del día o día de la semana en particular.

Por ejemplo, el volumen de solicitudes podría ser constantemente menor durante la noche que durante el horario laboral. Comparar el tráfico nocturno con el promedio de toda una semana podría generar alertas no deseadas.

Para métricas con patrones recurrentes fuertes, considere un [monitor de detección de anomalías][4] o una [alerta de cambios][5].

{{% /collapse-content %}}

{{% collapse-content title="Grupos de corta duración o datos dispersos" level="h3" expanded=false %}}

Los umbrales relativos requieren suficientes datos históricos para calcular una línea base significativa.

Los servicios nuevos, los recursos temporales o las métricas cuyos datos se reportan con poca frecuencia podrían no tener suficientes observaciones históricas. Esto puede impedir la evaluación o producir líneas base que no representen con precisión el comportamiento normal.

Para estos casos, considere un umbral estático o un monitor diseñado en torno a la frecuencia esperada de los datos.

{{% /collapse-content %}}

{{% collapse-content title="Rangos esperados que cambian continuamente" level="h3" expanded=false %}}

Los umbrales históricos se actualizan diariamente y tienen como objetivo detectar desviaciones del comportamiento a largo plazo.

Si el rango esperado necesita adaptarse continuamente a las condiciones cambiantes, considere otro método de detección, como la detección de anomalías.

{{% /collapse-content %}}

[1]: /es/monitors/types/metric/
[2]: /es/api/latest/monitors/#create-a-monitor
[3]: /es/monitors/configuration/?tab=thresholdalert#no-data
[4]: /es/monitors/types/anomaly/
[5]: /es/monitors/types/change-alert/
[6]: /es/metrics/distributions/#enabling-advanced-query-functionality