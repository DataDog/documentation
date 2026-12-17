---
aliases:
- /es/monitors/monitor_types/metric
- /es/monitors/faq/what-is-the-do-not-require-a-full-window-of-data-for-evaluation-monitor-parameter
- /es/monitors/create/types/metric
description: Compare los valores de una métrica con un umbral definido por el usuario
further_reading:
- link: /monitors/notify/
  tag: Documentación
  text: Configure las notificaciones de seguimiento
- link: /monitors/downtimes/
  tag: Documentación
  text: Programe un tiempo de inactividad para silenciar un seguimiento
- link: /monitors/status/
  tag: Documentación
  text: Consulte el estado de su seguimiento
- link: /monitors/types/change-alert
  tag: Documentación
  text: Solucione problemas de monitores de alertas de cambio
title: Monitor de métricas
---
## Descripción general {#overview}

Los monitores de métricas son útiles para un flujo continuo de datos. Cualquier métrica enviada a Datadog puede generar una alerta si cruza un umbral durante un período de tiempo determinado.

Para crear un monitor de métricas en Datadog, navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][1] y seleccione el tipo de monitor {{< ui >}}Metric{{< /ui >}}.

## Elija el método de detección {#choose-the-detection-method}

{{< tabs >}}
{{% tab "Umbral" %}}

Una alerta de umbral compara los valores de las métricas con un umbral estático o un umbral relativo. Un umbral estático es un número fijo. Un umbral relativo se adapta a una línea base histórica de la misma consulta.

En cada evaluación de alerta, Datadog calcula el promedio, el mínimo, el máximo o la suma durante el período seleccionado y verifica si el resultado está por encima o por debajo del umbral, si es igual a él o si es distinto de él. Esto es para casos de alerta estándar donde conoce los valores esperados. El [tipo de métrica de distribución][1] ofrece la opción de umbral adicional de calcular percentiles durante el período seleccionado.

Para obtener más información, consulte la sección [Establecer condiciones de alerta](#set-alert-conditions).

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Los umbrales relativos están en Preview.
{{< /callout >}}

Los umbrales relativos pueden usar diferentes agregaciones para las ventanas de evaluación e históricas, incluidas las agregaciones de percentiles para métricas de distribución. Para ver ejemplos y las limitaciones de Preview, consulte [Umbrales relativos][2].

[1]: /es/metrics/distributions/
[2]: /es/monitors/guide/relative-thresholds/
{{% /tab %}}
{{% tab "Cambie" %}}

Una alerta de cambio compara el cambio absoluto o relativo (%) del valor entre hace `N` minutos y ahora con un umbral determinado. Los puntos de datos comparados no son puntos únicos, sino que se calculan utilizando los parámetros en la sección *definir la métrica*.

En cada evaluación de alerta, Datadog calcula la diferencia bruta (un valor positivo o negativo) entre la serie actual y la de hace `N` minutos, y luego calcula el promedio/mínimo/máximo/suma durante el período seleccionado. Se activa una alerta cuando esta serie calculada cruza el umbral.

Este tipo de alerta es útil para rastrear picos, caídas o cambios lentos en una métrica cuando no hay un umbral inesperado.

Para obtener más información, consulte la guía de [monitores de alerta de cambio][1].

[1]: /es/monitors/types/change-alert/
{{% /tab %}}
{{% tab "Anomalía" %}}

Una alerta de detección de anomalías utiliza el comportamiento pasado para detectar cuándo una métrica se comporta de forma anormal.

Las alertas de anomalías calculan un rango esperado de valores para una serie basándose en el pasado. Algunos de los algoritmos de anomalías utilizan la hora del día y el día de la semana para determinar el rango esperado, capturando así anomalías que no podrían detectarse mediante una simple alerta de umbral. Por ejemplo, la serie es inusualmente alta para las 5 a. m., aunque se consideraría normal a las 10 a. m.

En cada evaluación de alerta, Datadog calcula el porcentaje de la serie que cae por encima, por debajo y fuera del rango esperado. Se activa una alerta cuando este porcentaje cruza el umbral configurado.

Para obtener más información, consulte la página [Monitor de anomalías][1].

[1]: /es/monitors/types/anomaly/
{{% /tab %}}
{{% tab "Valores anómalos" %}}

Los monitores de valores anómalos detectan cuando un miembro de un grupo (hosts, zonas de disponibilidad, particiones, etc.) se comporta de manera inusual en comparación con el resto.

En cada evaluación de alerta, Datadog verifica si todos los grupos están agrupados y exhiben el mismo comportamiento. Se activa una alerta cuando uno o más grupos divergen del resto de los grupos.

Para obtener más información, consulte la página [Monitor de valores anómalos][1].

[1]: /es/monitors/types/outlier/
{{% /tab %}}
{{% tab "Pronóstico" %}}

Una alerta de pronóstico predice el comportamiento futuro de una métrica y lo compara con un umbral estático. Es muy adecuada para métricas con tendencias fuertes o patrones recurrentes.

En cada evaluación de alerta, una alerta de pronóstico predice los valores futuros de la métrica junto con los límites de desviación esperados. Se activa una alerta cuando cualquier parte de los límites cruza el umbral configurado.

Para obtener más información, consulte la página [Forecast Monitor][1].

[1]: /es/monitors/types/forecasts/
{{% /tab %}}
{{< /tabs >}}

## Defina la métrica {#define-the-metric}

Cualquier métrica que se reporte a Datadog está disponible para los monitores. Utilice el editor y los pasos a continuación para definir la métrica. Los parámetros de consulta varían ligeramente según el método de detección elegido.

{{< tabs >}}
{{% tab "Umbral" %}}

{{< img src="monitors/monitor_types/metric/metric_threshold_config.png" alt="defina la métrica para el monitor de métricas de detección de umbral" style="width:100%;">}}

| Paso                              | Requerido | Predeterminado        | Ejemplo           |
|-----------------------------------|----------|----------------|-------------------|
| Seleccione una métrica                   | Sí      | Ninguna           | `system.cpu.user` |
| Defina la `from`                 | No       | En todas partes     | `env:prod`        |
| Especifique la agregación de la métrica        | Sí      | `avg by`       | `sum by`          |
| Agrupar por                          | No       | Todo     | `host`            |
| Especifique la agregación de consulta del monitor | No       | `average`      | `sum`             |
| Ventana de evaluación                 | No       | `5 minutes`    | `1 day`           |

**Definiciones**

| Opción           | Descripción                                                                                                                                                                   |
|------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| average          | La serie se promedia para producir un solo valor que se compara con el umbral. Agrega la función `avg()` a la consulta de su seguimiento.                                   |
| max              | Si cualquier valor individual de la serie generada cruza el umbral, se activa una alerta. Agrega la función max() a la consulta de su monitor. Consulte la sección Notas para obtener información sobre el comportamiento adicional del umbral. |
| min              | Si todos los puntos de la ventana de evaluación de su consulta cruzan el umbral, se activa una alerta. Agrega la función min() a la consulta de su monitor. Consulte la sección Notas para obtener información sobre el comportamiento adicional del umbral.|
| sum              | Si la suma de todos los puntos de la serie cruza el umbral, se activa una alerta. Agrega la función `sum()` a la consulta de su monitor.                               |
| percentile(pXX)  | Si un porcentaje pXX de los puntos de la ventana de evaluación de su consulta cruza el umbral, se activa una alerta. Esta opción agrega una función `percentile` a la consulta de su monitor. Solo disponible para el tipo de métrica de distribución.
| Ventana de evaluación| El período de tiempo que evalúa el monitor. Utilice ventanas de tiempo preestablecidas como `5 minutes`, `15 minutes`, `1 hour` o `custom` para establecer un valor entre 1 minuto y 730 horas (1 mes). |

{{% /tab %}}
{{% tab "Cambie" %}}

{{< img src="monitors/monitor_types/metric/metric_change_alert_config.png" alt="defina la métrica para el monitor de métricas de detección de cambios" style="width:100%;">}}

| Paso                              | Requerido | Predeterminado        | Ejemplo           |
|-----------------------------------|----------|----------------|-------------------|
| Seleccione una métrica                   | Sí      | Ninguna           | `system.cpu.user` |
| Defina el `from`                 | No       | En todas partes     | `env:prod`        |
| Especifique la agregación de métricas        | No       | `avg by`       | `sum by`          |
| Agrupar por                          | No       | Todo     | `host`            |
| Especifique la agregación de consulta del monitor | No       | `average`      | `sum`             |
| Seleccione un tipo de cambio              | No       | `change `      | `% change`        |
| Ventana de evaluación                 | No       | `5 minutes`    | `1 day`           |
| Ventana de comparación                 | No       | `5 minutes`    | `1 month`         |

**Definiciones**

| Opción           | Descripción                                                                                                                                                                   |
|------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| change           | El cambio absoluto del valor.                                                                                                                                             |
| %&nbsp;change    | El cambio porcentual del valor en comparación con su valor anterior. Por ejemplo, el cambio porcentual para un valor anterior de 2 con un valor actual de 4 es 100%.            |
| average          | La serie se promedia para producir un solo valor que se compara con el umbral. Agrega la función `avg()` a la consulta de su seguimiento.                                   |
| max              | Si cualquier valor individual en la serie generada supera el umbral, se activa una alerta. Agrega la función max() a la consulta de su monitor. Consulte la sección Notas para obtener información sobre el comportamiento adicional del umbral. |
| min              | Si todos los puntos en la ventana de evaluación de su consulta superan el umbral, se activa una alerta. Agrega la función min() a la consulta de su monitor. Consulte la sección Notas para obtener información sobre el comportamiento adicional del umbral. |
| sum              | Si la suma de cada punto en la serie supera el umbral, se activa una alerta. Agrega la función `sum()` a la consulta de su monitor.                               |
| percentile(pXX)  | Si el pXX % de los puntos en la ventana de evaluación de su consulta supera el umbral, se activa una alerta. Esta opción agrega una función `percentile` a la consulta de su monitor. Solo disponible para el tipo de métrica de distribución.
| Ventana de evaluación| El período de tiempo que evalúa el monitor. Utilice ventanas de tiempo preestablecidas como `5 minutes`, `15 minutes`, `1 hour` o `custom` para establecer un valor entre 1 minuto y 730 horas (1 mes). |

{{% /tab %}}
{{< /tabs >}}

**Notas:**
  - Si utiliza una métrica de distribución con un agregador de percentiles, se especifica automáticamente un umbral de percentil coincidente. Las métricas con agregadores de percentiles no generan un gráfico de instantánea en el mensaje de notificaciones.
  - **max/min**: Estas descripciones de max y min suponen que el monitor emite una alerta cuando la métrica supera el umbral. Para los monitores que emiten una alerta cuando la métrica está por debajo del umbral, el comportamiento de max y min se invierte.
  - Definir métricas para monitores es similar a definir métricas para gráficos. Para obtener detalles sobre el uso de la opción `Advanced...`, consulte [Gráficos avanzados][2].
  - Existen diferentes comportamientos al utilizar `as_count()`. Consulte [as_count() en Evaluaciones de monitores][3] para obtener más detalles.
  Los grupos - `N/A` no se incluyen en los monitores, por lo que las claves de etiqueta deben tener un valor. 

## Establezca condiciones de alerta {#set-alert-conditions}

Active la alerta cuando la métrica tenga uno de los siguientes valores:
- `above`
- `above or equal to`
- `below`
- `below or equal to`
- `equal to`
- `not equal to`

Si el valor está entre cero y uno, se requiere un cero inicial. Por ejemplo, `0.3`.

Para configuraciones de umbral estático y relativo, consulte [Umbrales en la configuración del monitor][9].

### Condiciones de alerta avanzadas {#advanced-alert-conditions}

#### Ventana de datos {#data-window}

{{< ui >}}Require{{< /ui >}} o {{< ui >}}Do not require{{< /ui >}} una ventana completa de datos para la evaluación.

Esta configuración le permite cambiar cuándo el motor que emite alertas considera a un monitor como candidato para la evaluación.

{{< ui >}}Do not require{{< /ui >}} (Predeterminado): Un monitor se evalúa tan pronto como se reconoce. Considere usar este valor si sus puntos de datos pueden ser escasos. Con esta configuración, el monitor se evalúa incluso si hay un solo punto de datos en la ventana de evaluación.

{{< ui >}}Require{{< /ui >}}: Un monitor no se evalúa hasta que se considera que la ventana de evaluación está `filled` con datos. Para recibir una notificación si hay datos durante toda la ventana de evaluación, use esta opción.

Para determinar si la ventana de evaluación está `filled` con datos, esta se divide en intervalos más pequeños.

La siguiente lógica determina la duración del intervalo:

* Ventana de evaluación en minutos: la duración del intervalo es de 1 minuto
* Ventana de evaluación en horas: la duración del intervalo es de 10 minutos
* Ventana de evaluación en días: la duración del intervalo es de 1 hora
* Ventana de evaluación en meses: la duración del intervalo es de 4 horas

Para que se considere una "ventana completa", el monitor requiere:

1. Al menos un punto de datos en el primer intervalo. El primer intervalo es el más antiguo de la ventana en orden cronológico.
2. No más de tres intervalos sin puntos de datos en total.

Si se cumplen las condiciones, se evalúa el monitor. De lo contrario, la evaluación se cancela y el estado del monitor permanece sin cambios.

Por ejemplo, un monitor que evalúa durante los últimos `2h` se divide en 12 intervalos de 10 minutos. La ventana se considera completa si el primer intervalo tiene datos y, en total, hay como máximo tres intervalos vacíos.

| datos   | B0 | B1 | B2 | B3 | B4 | B5 | B6 | B7 | B8 | B9 | B10 | B11 | ¿Ventana completa?|
|--------|----|----|----|----|----|----|----|----|----|----|-----|-----|-------------|
| caso 1 | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | Sí         |
| caso 2 | x  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | No          |
| caso 3 | 1  | 1  | x  | x  | x  | 1  | 1  | 1  | 1  | 1  | 1   | 1   | Sí         |
| caso 4 | 1  | x  | x  | x  | 1  | 1  | 1  | 1  | x  | x  | 1   | 1   | No          |

Para obtener más información sobre la ventana de evaluación, consulte la página [Configuración del monitor][5].

#### Otras opciones {#other-options}

Para obtener instrucciones sobre las opciones de alerta avanzadas (sin datos, resolución automática), consulte la página de [Configuración del monitor][6].

## Notifications {#notifications}

Para obtener instrucciones sobre la sección {{< ui >}}Configure notifications and automations{{< /ui >}}, consulte las páginas de [Notifications][7] y [Configuración del monitor][8].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/create
[2]: /es/dashboards/querying/#advanced-graphing
[3]: /es/monitors/guide/as-count-in-monitor-evaluations/
[5]: /es/monitors/configuration/?tab=thresholdalert#evaluation-window
[6]: /es/monitors/configuration/#advanced-alert-conditions
[7]: /es/monitors/notify/
[8]: /es/monitors/configuration/?tab=thresholdalert#configure-notifications-and-automations
[9]: /es/monitors/configuration/?tab=thresholdalert#thresholds