---
aliases:
- /es/monitors/service_level_objectives/event/
- /es/monitors/service_level_objectives/metric/
- /es/service_management/service_level_objectives/metric/
description: Utilice métricas para definir un objetivo de nivel de servicio
further_reading:
- link: /metrics/
  tag: Documentación
  text: Más información sobre las métricas
- link: /service_level_objectives/
  tag: Documentación
  text: Descripción general, configuración y cálculo de SLO
- link: https://www.datadoghq.com/blog/define-and-manage-slos/
  tag: Blog
  text: Mejores prácticas para administrar sus SLO con Datadog
- link: https://learn.datadoghq.com/courses/getting-started-slos
  tag: Centro de aprendizaje
  text: Introducción a Service Level Objectives (SLO)
title: SLO basados en métricas
---
## Descripción general {#overview}

Los SLO basados en métricas son útiles para un flujo de datos basado en conteos donde se diferencian los eventos buenos de los malos. Una consulta de métricas utiliza la suma de los eventos buenos dividida por la suma de los eventos totales a lo largo del tiempo para calcular un indicador de nivel de servicio (o SLI). Puede utilizar cualquier métrica para crear SLO, incluidas las métricas personalizadas generadas a partir de [segmentos de APM][1], [eventos de RUM][2] y [registros][3]. Para obtener una descripción general sobre cómo se configuran y calculan los SLO, consulte la página [Service Level Objective][4].

{{< img src="service_level_objectives/metric/metric_slo_side_panel.png" alt="Ejemplo de SLO basado en métricas" >}}

## Configuración {#setup}

En la [página de estado de SLO][5], haga clic en {{< ui >}}\+ New SLO{{< /ui >}}. Luego, seleccione [{{< ui >}}By Count{{< /ui >}}][6].

### Definir consultas {#define-queries}

1. Hay dos consultas que definir: {{< ui >}}Sum of the good events{{< /ui >}} y {{< ui >}}Sum of the bad events{{< /ui >}}. <br>Estas se utilizan para calcular el SLI, que se define como la relación entre los eventos buenos y la suma de los eventos buenos y malos.<br> <div class="alert alert-danger">Las consultas de eventos totales son una definición de SLO heredada. Aunque puede modificar los SLO que utilizan eventos totales a través de la interfaz de usuario y la API, para crear una consulta de eventos totales, debe utilizar la API. </div>
Sus consultas deben utilizar métricas COUNT, RATE o DISTRIBUTION habilitadas para percentiles para garantizar que el cálculo del SLO se comporte correctamente. Para obtener más información, consulte [Consultas][9].
1. Utilice el campo {{< ui >}}FROM{{< /ui >}} para incluir o excluir grupos específicos mediante etiquetas.
1. Para métricas DISTRIBUTION habilitadas para percentiles, debe utilizar el agregador `count values...` para especificar un umbral numérico para que la métrica realice el conteo. Esta función se llama Threshold Queries y permite contar los valores sin procesar que cumplen un umbral numérico para obtener los conteos del numerador y el denominador. Para obtener más información, consulte [Threshold Queries][7].
1. Opcionalmente, para métricas DISTRIBUTION habilitadas para percentiles, use el menú desplegable inmediatamente a la derecha del agregador `count values..` para desglosar su SLI por grupos específicos.
1. Opcionalmente, para métricas COUNT o RATE, use el agregador `sum by` para desglosar su SLI por grupos específicos.

**Ejemplo:** Si está rastreando códigos de retorno HTTP y su métrica incluye una etiqueta como `code:2xx OR code:3xx OR code:4xx OR code:5xx`. La suma de eventos buenos sería `sum:httpservice.hits{code:2xx} + sum:httpservice.hits{code:4xx}`. Y los eventos `bad` serían `sum:httpservice.hits{code:5xx}`.

¿Por qué se excluye `HTTP 3xx`? - Estos suelen ser redireccionamientos y no deben contar a favor ni en contra del SLI, pero otros códigos de error que no se basan en 3xx sí deberían hacerlo. En el caso `total`, se desean todos los tipos excepto `HTTP 3xx`; en el caso `numerator`, solo se desean códigos de estado de tipo `OK`.

#### Varios grupos para SLI basados en métricas {#multi-group-for-metric-based-slis}

Los SLI basados en métricas le permiten enfocarse en los atributos más importantes de sus SLI. Puede agregar grupos a sus SLI basados en métricas en el editor usando etiquetas como `datacenter`, `env`, `availability-zone`, `resource` o cualquier otro grupo relevante:

{{< img src="service_level_objectives/metric/good_bad_events_creation.png" alt="editor de SLO agrupados basados en métricas" >}}

Al agrupar estos SLI, puede visualizar el estado de cada grupo individual, los conteos de solicitudes buenas y el presupuesto de error restante en el panel de detalles:

{{< img src="service_level_objectives/metric/good_bad_events_status.png" alt="resultados de los grupos de SLO basados en métricas" >}}

De forma predeterminada, el gráfico de barras muestra los conteos generales de solicitudes buenas y malas para todo el SLO. Puede limitar el gráfico de barras a los conteos de solicitudes buenas y malas de un grupo individual haciendo clic en su fila correspondiente en la tabla. También puede mostrar u ocultar los conteos de solicitudes buenas o malas seleccionando la opción correspondiente en la leyenda situada justo debajo del gráfico de barras.

### Establezca sus objetivos de SLO {#set-your-slo-targets}

Un objetivo de SLO se compone del porcentaje objetivo y la ventana de tiempo. Cuando establece un objetivo para un SLO basado en métricas, el porcentaje objetivo especifica qué parte del total de eventos especificados en el denominador del SLO deben ser eventos buenos, mientras que la ventana de tiempo especifica el período móvil durante el cual se debe realizar el seguimiento del objetivo.

Ejemplo: `99% of requests should be error-free over the past 7 days`.

Mientras el SLO permanezca por encima del porcentaje objetivo, el estado del SLO se mostrará en texto verde. Cuando no se alcance el porcentaje objetivo, el estado del SLO se mostrará en texto rojo. También puede incluir un porcentaje de advertencia inferior al porcentaje objetivo para indicar cuándo se acerca a un incumplimiento del SLO. Cuando se infringe el porcentaje de advertencia (pero no se infringe el porcentaje objetivo), el estado del SLO se mostrará en texto amarillo.

**Nota:** Se permiten hasta tres decimales para los objetivos de SLO basados en métricas. La precisión mostrada en la interfaz de usuario de detalles del SLO será de hasta `num_target_decimal_places + 1 = 4 decimal places`. La precisión exacta mostrada dependerá de la magnitud de los valores en su consulta de denominador. Cuanto mayor sea la magnitud del denominador, mayor será la precisión que se puede mostrar hasta el límite de cuatro decimales.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/es/tracing/generate_metrics/
[2]: https://docs.datadoghq.com/es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[3]: https://docs.datadoghq.com/es/logs/log_configuration/logs_to_metrics/#overview
[4]: /es/service_level_objectives
[5]: https://app.datadoghq.com/slo
[6]: https://app.datadoghq.com/slo/new/metric
[7]: /es/metrics/distributions/#threshold-queries
[8]: /es/service_level_objectives/monitor/
[9]: https://docs.datadoghq.com/es/dashboards/querying/#advanced-graphing