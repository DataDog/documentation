---
aliases:
- /es/monitors/service_level_objectives/burn_rate/
- /es/service_management/service_level_objectives/burn_rate/
description: Use Monitors para alertar sobre la tasa de consumo de un SLO
further_reading:
- link: https://learn.datadoghq.com/courses/understanding-slos
  tag: Centro de aprendizaje
  text: Comprender los Service Level Objectives (SLOs)
- link: https://www.datadoghq.com/blog/burn-rate-is-better-error-rate/
  tag: Blog
  text: La tasa de consumo es una mejor tasa de error
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: Blog
  text: Cree mejores SLO con SLI de RUM y sintéticos
title: Alertas de tasa de consumo
---
{{< jqmath-vanilla >}}

## Descripción general {#overview}

Las alertas de tasa de consumo de SLO le notifican cuando la tasa de consumo de su presupuesto de error de SLO ha excedido su umbral especificado y se mantiene durante un período de tiempo específico. Por ejemplo, puede configurar una alerta si se mide una tasa de consumo de 14.4 o más durante la última hora en los últimos 5 minutos para el objetivo de 30 días de su SLO. Y puede configurarla para que, opcionalmente, le advierta sobre un umbral ligeramente inferior al que desearía para una alerta, por ejemplo, si se observa una tasa de consumo de 7.2 o más.

Las alertas de tasa de consumo están disponibles para los siguientes tipos de SLO:

- [SLO basados en métricas][1], 
- [SLO basados en monitores][2] que solo están compuestos por tipos de monitor de métricas (monitores de métrica, integración, métrica de APM, anomalía, pronóstico o valor anómalo), y
- [SLO de intervalos de tiempo][7]

{{< img src="service_level_objectives/burn_rate/slo-burn-rate-alert-v2.png" alt="Configuración de alertas de tasa de consumo">}}

## Cómo funcionan los Burn Rate Alerts {#how-burn-rate-alerts-work}

Una tasa de consumo es un valor sin unidades [acuñado por Google][3] que indica qué tan rápido se consume su presupuesto de error en relación con la duración del objetivo de su SLO. Por ejemplo, para un objetivo de 30 días, una tasa de consumo de 1 significa que su presupuesto de error se consumiría por completo en exactamente 30 días si la tasa de 1 se mantuviera constante. Una tasa de consumo de 2 significa que el presupuesto de error se agotaría en 15 días si se mantiene constante, y una tasa de consumo de 3 significa 10 días, etc.

Esta relación está representada por la siguiente fórmula:

$${\text"duración del objetivo del SLO" \text" (7, 30 o 90 días)"} / \text"tasa de consumo" = \text"tiempo hasta que el presupuesto de error se consuma por completo"\$$

Una alerta de tasa de consumo utilizará la "tasa de error" reciente en su cálculo para medir la tasa de consumo observada. Tenga en cuenta que "tasa de error" significa la proporción de comportamiento incorrecto sobre el comportamiento total durante un *período determinado*:

$$\text"tasa de error" = 1 - {\text"comportamiento correcto durante el período de tiempo" / \text"comportamiento total durante el período de tiempo"}$$

Las unidades de "comportamiento" diferirán dependiendo del tipo de SLO. Los SLO basados en métricas rastrean la cantidad de ocurrencias de algo (como el número de solicitudes exitosas o fallidas), mientras que los SLO basados en monitores rastrean cantidades de tiempo (como el tiempo de inactividad y el tiempo de actividad de los monitores).

Cuando establece un objetivo para su SLO (como 99.9%), su presupuesto de error es la cantidad de falta de fiabilidad que se le permite tener:

$$\text"presupuesto de error" = 100% - \text"objetivo de SLO"$$

En otras palabras, su presupuesto de error (en forma fraccionaria) es la tasa de error ideal que usted debería mantener. Entonces, una tasa de consumo puede interpretarse alternativamente como un multiplicador de su tasa de error ideal. Por ejemplo, para un SLO del 99.9% en 30 días, si el SLO presenta una tasa de consumo de 10, el presupuesto de error se agotaría por completo en 3 días a ese ritmo y la tasa de error observada sería 10 veces la tasa de error ideal: 

$$(\text"tasa de consumo") (\text"tasa de error ideal") = \text"tasa de error observada"$$
$$(10)(0.001) = 0.01$$

Idealmente, siempre debería intentar mantener una tasa de consumo de 1 durante el período objetivo de su SLO (a medida que invierte en desarrollar su aplicación con nuevas funciones). Sin embargo, en la práctica, su tasa de consumo fluctuará a medida que los problemas o incidentes provoquen que su tasa de consumo aumente rápidamente hasta que el problema se resuelva. Por lo tanto, configurar alertas sobre las tasas de consumo le permite recibir notificaciones proactivas cuando un problema está consumiendo su presupuesto de error a una tasa elevada que podría causar que no cumpla con su objetivo de SLO.

Cuando configura una alerta de tasa de consumo, especifica el umbral de tasa de consumo junto con una "ventana de alerta larga" y una "ventana de alerta corta" durante las cuales se medirá la tasa de consumo observada. La ventana de alerta larga se especifica en horas y garantiza que el monitor mida la tasa de consumo durante un período lo suficientemente largo como para corresponder a un problema significativo. Esto evita que el monitor active alertas erráticas debido a problemas menores. La ventana de alerta corta se especifica en minutos. Asegura que el monitor se recupere rápidamente después de que el problema real haya terminado, verificando si la tasa de consumo reciente sigue estando por encima del umbral. Google recomienda que la ventana corta sea 1/12 de la ventana larga. Sin embargo, podrá personalizar la ventana corta mediante programación en Datadog a través de la API o con Terraform. Esta es la fórmula completa que muestra cómo se evalúa la alerta de tasa de consumo:

$$(\text"tasa de error de ventana larga" / {1 - \text"objetivo de SLO"} ≥ \text"umbral de tasa de consumo") ∧ (\text"tasa de error de ventana corta" / {1 - \text"objetivo de SLO"} ≥ \text"umbral de tasa de consumo") = \text"ALERT"$$

## Valores máximos de tasa de consumo {#maximum-burn-rate-values}

Como se indicó anteriormente, puede usar esta fórmula para evaluar la tasa de consumo observada tanto para la ventana larga como para la ventana corta: 

$$\text"tasa de error" / {1 - \text"objetivo de SLO"}$$

La tasa de error máxima que puede observar es 1 (por ejemplo, cuando el 100% del comportamiento total es un comportamiento incorrecto durante el período de tiempo determinado). Esto significa que existe un valor de tasa de consumo máximo posible que puede usar en sus alertas de tasa de consumo: 

$$\text"tasa de consumo máx." = 1 / {1 - \text"objetivo de SLO"}$$

Cuanto menor sea su objetivo de SLO, menor será su valor de tasa de consumo máximo posible. Si intentara establecer un umbral de tasa de consumo superior a este valor, sería imposible que la alerta se activara. Si establece la condición de una alerta de tasa de consumo en un valor superior al máximo determinado por la fórmula anterior, le está indicando a la alerta de tasa de consumo que le notifique cuando su SLO presente una tasa de error superior al 100% (lo cual es imposible). Por lo tanto, para evitar que se creen alertas inútiles accidentalmente, Datadog bloquea la creación de alertas de tasa de consumo que establezcan un valor de tasa de consumo más allá de su máximo.

## Selección de valores de tasa de consumo {#picking-burn-rate-values}

La selección de los valores de tasa de consumo para generar alertas depende del objetivo y la ventana de tiempo que utilice su SLO. Cuando configure una alerta de tasa de consumo, concéntrese en establecer el umbral de tasa de consumo y la ventana larga. Datadog recomienda mantener inicialmente la ventana corta como 1/12 de la ventana larga, como sugiere Google, y luego ajustar el valor si es necesario después de usar la alerta. Su tasa de consumo máxima posible estará limitada por la relación descrita en la sección anterior.

### Enfoque n.º 1: tiempo hasta el agotamiento del presupuesto de error {#approach-1-time-to-error-budget-depletion}

Para el umbral de tasa de consumo, recuerde la relación anterior:

$$\text"duración del objetivo de SLO (7, 30 o 90 días)" / \text"tasa de consumo" = \text"tiempo hasta que el presupuesto de error se consuma por completo"$$
Despeje la tasa de consumo y elija un plazo hasta el agotamiento total del presupuesto de error que indique un problema significativo. 

Para la ventana larga, elija un período de tiempo durante el cual se tendría que mantener una tasa de consumo elevada para indicar un problema real en lugar de un problema transitorio menor. Cuanto mayor sea la tasa de consumo que seleccione, más pequeña debe ser la ventana larga con la que la combine (para que los problemas de alta gravedad se detecten antes).

### Enfoque n.º 2: Consumo teórico del presupuesto de error {#approach-2-theoretical-error-budget-consumption}

Alternativamente, puede pensar en una combinación de tasa de consumo y ventana larga en términos de consumo teórico del presupuesto de error:

$$\text"tasa de consumo" = {\text"duración del objetivo de SLO (en horas) " * \text" porcentaje del presupuesto de error consumido"} / {\text"ventana larga (en horas) " * 100%}$$

Por ejemplo, para un SLO de 7 días, para recibir una alerta si el consumo teórico del presupuesto de error es del 10 % con 1 hora como ventana larga, la tasa de consumo seleccionada debería ser:

$$\text"tasa de consumo" = {7 \text"días" * 24 \text"horas" * 10% \text"del presupuesto de error consumido"} / {1 \text"hora" * 100%} = 16.8$$

**Nota:** Para los SLO basados en métricas, la relación en el enfoque n.º 2 extrapola el número total de ocurrencias contenidas en la ventana larga a la duración total del objetivo del SLO. En la práctica, el consumo del presupuesto de error observado no corresponderá exactamente a esta relación, ya que el total de ocurrencias rastreadas por el SLO basado en métricas en una ventana móvil probablemente diferirá a lo largo del día. Una alerta de tasa de consumo está diseñada para predecir cantidades significativas de consumo del presupuesto de error antes de que ocurran. Para los SLO basados en monitores, el consumo teórico del presupuesto de error y el consumo real del presupuesto de error son iguales porque el tiempo siempre avanza a una tasa constante. Por ejemplo, 60 minutos de datos del monitor siempre están contenidos en la ventana de 1 hora.

## Creación de un seguimiento {#monitor-creation}

1. Navegue a la [página de estado de SLO][4].
2. Cree un nuevo SLO o edite uno existente, luego haga clic en el botón {{< ui >}}Save and Set Alert{{< /ui >}}. Para los SLO existentes, también puede hacer clic en el botón {{< ui >}}Set up Alerts{{< /ui >}} en el panel lateral de detalles del SLO para ir directamente a la configuración de alertas.
3. Seleccione la pestaña {{< ui >}}Burn Rate{{< /ui >}} en {{< ui >}}Step 1: Setting alerting conditions{{< /ui >}}
4. Configure una alerta para que se active cuando se mida una determinada tasa de consumo durante una ventana larga específica:
   * El valor de la tasa de consumo debe estar en el rango de
     $$0 < \text"burn rate" ≤ 1 / {1 - \text"SLO target"}$$
   * Datadog admite un valor máximo de 48 horas para la ventana larga. Su ventana larga debe estar en el rango de `1 hour <= long window <= 48 hours`.
   * La ventana corta se calcula automáticamente en la UI como `short window = 1/12 * long window`.
   * Puede especificar un valor de ventana corta diferente utilizando la [API o Terraform](#api-and-terraform), pero siempre debe ser menor que la ventana larga.
5. Agregue [Información de notificación][4] en la sección {{< ui >}}Configure notifications and automations{{< /ui >}}.
6. Haga clic en el botón {{< ui >}}Save and Exit{{< /ui >}} en la página de configuración de SLO.

### Alerting para SLO con grupos {#alerting-for-slos-with-groups}

Para los SLO basados en métricas y los SLO Time Slice que contienen grupos, puede configurar alertas de tasa de consumo basadas en los grupos de SLO o en el SLO general. Si decide alertar en función de los grupos, puede configurar la [agregación de alertas][8] para usar alertas simples o múltiples. Para los SLO basados en monitores, solo puede configurar alertas de tasa de consumo basadas en el SLO general.

### Ejemplos {#examples}

A continuación se presentan tablas con los valores recomendados por Datadog para objetivos de 7, 30 y 90 días. 

- Estos ejemplos asumen un objetivo del 99.9 %, pero son razonables para objetivos tan bajos como el 96 % (la tasa de consumo máxima para el 96 % es 25). Sin embargo, si utiliza objetivos más bajos, es posible que requiera umbrales más bajos, como se describe en la sección [Valores máximos de la tasa de consumo](#maximum-burn-rate-values); Datadog recomienda que utilice [Enfoque n.º 2](#approach-2-theoretical-error-budget-consumption) con un valor menor para el consumo teórico del presupuesto de error o un valor mayor para la ventana larga.
- Para los SLO basados en métricas, el consumo teórico del presupuesto de error se calcula extrapolando el número total de ocurrencias observadas en la ventana larga de alerta hasta la duración total del objetivo del SLO. 

Para objetivos de 7 días:

| Tasa de consumo | Ventana larga | Ventana corta | Consumo teórico del presupuesto de error |
|---|---|---|---|
| 16.8  | 1 hora  | 5 minutos  | 10 %  |
| 5.6  | 6 horas  | 30 minutos  | 20 %  |
| 2.8  | 24 horas  | 120 minutos  | 40 %  |

Para objetivos de 30 días:

| Tasa de consumo | Ventana larga | Ventana corta | Consumo teórico del presupuesto de error |
|---|---|---|---|
| 14.4  | 1 hora  | 5 minutos  | 2 %  |
| 6  | 6 horas  | 30 minutos  | 5 %  |
| 3  | 24 horas  | 120 minutos  | 10 %  |

Para objetivos de 90 días:

| Tasa de consumo | Ventana larga | Ventana corta | Consumo teórico del presupuesto de error |
|---|---|---|---|
| 21.6  | 1 hora  | 5 minutos  | 1 %  |
| 10.8  | 6 horas  | 30 minutos  | 3 %  |
| 4.5  | 24 horas  | 120 minutos  | 5 %  |

**Recomendación:** Si nota que su alerta de tasa de consumo se activa de forma errática constantemente, esto indica que debería ampliar un poco la ventana corta. Sin embargo, tenga en cuenta que cuanto más amplíe la ventana corta, más tardará el monitor en recuperarse después de que termine un problema.

### API y Terraform {#api-and-terraform}

Puede crear alertas de tasa de consumo de SLO mediante el [punto de conexión de la API create-monitor][5]. A continuación se muestra un ejemplo de consulta para una alerta de tasa de consumo, que alerta cuando se mide una tasa de consumo de 14.4 durante la última hora y los últimos 5 minutos. Reemplace *slo_id* con el ID alfanumérico del SLO en el que desea configurar una alerta de tasa de consumo y reemplace *time_window* con uno de 7d, 30d o 90d, dependiendo de qué objetivo se utilice para configurar su SLO:

```
burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
```

Además, las alertas de tasa de consumo de SLO también se pueden crear utilizando el [recurso datadog_monitor en Terraform][6]. A continuación se muestra un ejemplo de archivo .tf para configurar una alerta de tasa de consumo para un SLO basado en métricas utilizando el mismo ejemplo de consulta anterior.

**Nota:** Las alertas de tasa de consumo de SLO solo son compatibles con el proveedor de Terraform v2.7.0 o anterior y con el proveedor v2.13.0 o posterior. Las versiones entre v2.7.0 y v2.13.0 no tienen soporte.

```
resource "datadog_monitor" "metric-based-slo" {
    name = "SLO Burn Rate Alert Example"
    type  = "slo alert"
    
    query = <<EOT
    burn_rate("slo_id").over("time_window").long_window("1h").short_window("5m") > 14.4
    EOT

    message = "Example monitor message"
    monitor_thresholds {
      critical = 14.4
    }
    tags = ["foo:bar", "baz"]
}
```


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/service_level_objectives/metric/
[2]: /es/service_level_objectives/monitor/
[3]: https://sre.google/workbook/alerting-on-slos/
[4]: https://app.datadoghq.com/slo
[5]: /es/api/v1/monitors/#create-a-monitor
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor
[7]: /es/service_level_objectives/time_slice
[8]: /es/monitors/configuration/#set-alert-aggregation