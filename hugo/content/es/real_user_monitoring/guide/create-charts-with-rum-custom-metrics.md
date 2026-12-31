---
description: Aprenda a visualizar sus métricas personalizadas de RUM como gráficos
  en paneles y notebooks.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/create_custom_metrics
  tag: Documentación
  text: Genere Custom Metrics a partir de Eventos de RUM
- link: /real_user_monitoring/guide/alerting-with-rum
  tag: Documentación
  text: Cree alertas con datos de RUM
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: Documentación
  text: Dashboards de RUM
- link: /dashboards/
  tag: Documentación
  text: Dashboards
title: Cree gráficos con Custom Metrics de RUM
---
## Descripción general {#overview}

Las [métricas personalizadas basadas en RUM][1] le permiten resumir datos de eventos de sus aplicaciones móviles y de navegador y visualizar tendencias durante un máximo de 15 meses. Después de [crear una métrica personalizada][1], puede usarla en cualquier lugar donde aparezcan las métricas de Datadog, incluidos paneles, notebooks y SLOs.

## Agregue una métrica personalizada de RUM a un panel {#add-a-rum-custom-metric-to-a-dashboard}

1. Abra un panel existente o [cree un panel][2].
2. Haga clic en **Add Widgets** y seleccione un tipo de widget. Consulte [Elija el widget adecuado](#choose-the-right-widget) para obtener orientación.
3. En el editor de widgets, establezca la fuente de datos en **Metrics**.
4. Ingrese el nombre de su métrica personalizada, por ejemplo `rum.sessions.count_by_geography`.
5. Aplique filtros de etiquetas para delimitar los datos, por ejemplo `env:prod`.
6. Seleccione una etiqueta de **group by** para desglosar los datos, por ejemplo `@application.name`.
7. Haga clic en **Save** para agregar el widget a su panel.

## Elija el widget adecuado {#choose-the-right-widget}

La siguiente tabla asigna casos de uso comunes de RUM a tipos de widgets:

| Caso de uso | Widget recomendado |
|---|---|
| Tasa de error o recuento de sesiones a lo largo del tiempo | Series temporales |
| Páginas principales por tiempo de carga | Lista principal |
| KPI único, como la tasa sin fallos | Query Value |
| Distribución de tiempos de carga (requiere [agregación de percentiles][3]) | Distribution |
| Desglose por país o versión | Geomapa o lista principal |

## Combine métricas con fórmulas {#combine-metrics-with-formulas}

Puede combinar múltiples métricas personalizadas de RUM en un solo widget usando fórmulas. Esto es útil para calcular valores derivados como tasas y proporciones.

Por ejemplo, para calcular una tasa sin fallos, cree dos métricas personalizadas:
- **`rum.sessions.crash_free`**: Un conteo de sesiones que se completan sin fallos.
- **`rum.sessions.total`**: Un conteo de todas las sesiones.

En el editor de widgets, agregue ambas métricas como consultas separadas y luego ingrese la fórmula `a / b * 100` para calcular el porcentaje.

{{< img src="real_user_monitoring/guide/create-charts-with-custom-metrics/custom-metrics-formulas-example.png" alt="Editor de widgets que muestra dos consultas de métricas personalizadas de RUM combinadas con una fórmula para calcular la tasa sin fallos como porcentaje." style="width:100%;" >}}

## Use variables de plantilla para gráficos reutilizables {#use-template-variables-for-reusable-charts}

Las variables de plantilla le permiten crear paneles que funcionan en múltiples aplicaciones, entornos o versiones sin duplicar widgets.

Para agregar una variable de plantilla a un panel:

1. Haga clic en **Add Variable** en la parte superior del panel.
2. Seleccione **Metrics** como fuente de datos.
3. Elija una clave de etiqueta como `application.name`, `env` o `version`.

Después de agregar la variable, haga referencia a ella en las consultas de los widgets usando la sintaxis `$variable_name`. Por ejemplo, filtre un widget a `application.name:$application` para permitir que los usuarios seleccionen qué aplicación mostrar.

## Ejemplos de gráficos {#charting-examples}

### Realice un seguimiento de la deserción en el embudo de conversión por país {#track-conversion-funnel-drop-off-by-country}

Utilice un widget de **Geomap** con una métrica personalizada que cuente las sesiones de pago completadas agrupadas por país. Filtre por `@session.type:user` para excluir el tráfico sintético y agrupe por la etiqueta `@geo.country` para visualizar dónde abandonan los usuarios su embudo de conversión.

### Monitoree la tasa sin fallos por versión de lanzamiento {#monitor-crash-free-rate-by-release-version}

Utilice un widget de **series temporales** con el patrón de fórmula de la sección [Combine métricas con fórmulas](#combine-metrics-with-formulas) para realizar un seguimiento de la tasa sin fallos a lo largo del tiempo. Agrupe por `version` para comparar la estabilidad entre lanzamientos y detectar regresiones introducidas por compilaciones específicas.

### Visualice las tendencias de rendimiento de carga de página {#visualize-page-load-performance-trends}

Utilice un widget de **Distribution** con una métrica de distribución que tenga habilitada la agregación de percentiles para mostrar los valores P50, P75, P90 y P99. Filtre por un nombre de vista específico para centrarse en una página crítica, como un flujo de pago o de registro.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /es/real_user_monitoring/measure_health_with_metrics/create_custom_metrics#percentile-aggregation