---
description: Mida la economía unitaria combinando el gasto en la nube y en IA con
  los resultados de negocio que produce en Cloud Cost Management.
further_reading:
- link: /cloud_cost_management/planning/
  tag: Documentación
  text: Planificación
- link: /cloud_cost_management/ai_costs/
  tag: Documentación
  text: Costos de IA
- link: /cloud_cost_management/planning/budgets
  tag: Documentación
  text: Presupuestos
- link: /cloud_cost_management/tags/
  tag: Documentación
  text: Etiquetas
- link: /metrics/custom_metrics/
  tag: Documentación
  text: Custom Metrics
title: Resultados
---
<div class="alert alert-info">Outcomes está en versión preliminar.</div>

## Descripción general {#overview}

Cloud Cost Management Outcomes le ayuda a entender su {{< tooltip text="unit economics" tooltip="El costo de entregar una unidad de valor, como un pedido, un usuario activo o un millón de tokens." >}} al rastrear lo que le cuesta cada unidad de valor.

Un resultado combina una parte de su gasto con el resultado que produce, como tokens procesados, usuarios activos o pedidos completados, y muestra el costo por unidad a lo largo del tiempo. El gasto total le dice cuánto está pagando, pero no qué está obteniendo a cambio. Cuando su factura aumenta, Outcomes muestra si cada unidad también cuesta más. Si no es así, su gasto está creciendo con la demanda. Si es así, sus costos se están volviendo menos eficientes.

Con Outcomes, usted puede:

- Entender el retorno de la inversión de una función, producto o herramienta de IA
- Rastrear si su costo por unidad mejora o empeora con el tiempo
- Comparar la eficiencia entre proveedores, equipos y servicios
- Comenzar a partir de resultados sugeridos, o crear los suyos propios para que coincidan con las métricas que le importan a su negocio

## Primeros pasos {#getting-started}

Use Outcomes para entender qué le brinda su gasto.

1. Vaya a [**Cloud Cost > Plan > Outcomes**][1].
2. Revise los resultados que su organización está rastreando, junto con cualquier resultado sugerido por Datadog. Consulte la sección [Resultados sugeridos](#suggested-outcomes).
3. Comience a realizar un seguimiento de las sugerencias que le importan, o [cree su propio resultado](#create-an-outcome) para una función o servicio que desee medir.
4. Investigue los resultados donde el costo por unidad está aumentando. Para ver ejemplos, consulte la sección [Casos de uso](#use-cases).

## Ver resultados {#view-outcomes}

La página Outcomes muestra cada resultado que su organización rastrea como una tarjeta, para que pueda ver de un vistazo cuánto cuesta cada unidad de valor y cuál es su tendencia.

{{< img src="cloud_cost/planning/outcomes-overview-1.png" alt="La página Outcomes agrupada por equipo, con tarjetas que muestran el costo por unidad, el cambio respecto al período anterior y un gráfico de tendencias." style="width:100%;" >}}

Cada tarjeta muestra:

- {{< ui >}}Cost per unit{{< /ui >}}: El costo de cada resultado durante el período de tiempo seleccionado.
  - _Ejemplo: `$14.98 / 1M tokens` significa que gastó $14.98 por cada millón de tokens procesados._
- {{< ui >}}vs. previous period{{< /ui >}}: El cambio porcentual en el costo por unidad en comparación con el período anterior.
- {{< ui >}}Trend graph{{< /ui >}}: El costo por unidad a lo largo del tiempo. Pase el cursor sobre el gráfico para ver el valor en un día determinado.
- {{< ui >}}Created by{{< /ui >}}: Si Datadog sugirió el resultado o alguien de su organización lo creó, junto con los equipos o las etiquetas que tenga asignados.

## Resultados sugeridos {#suggested-outcomes}

Si ha configurado [AI Costs][2] para OpenAI o Anthropic, es posible que vea sugerencias como costo por 1M de tokens de OpenAI, costo por 1M de tokens de Anthropic, costo por usuario de OpenAI y costo por usuario de Anthropic.

{{< img src="cloud_cost/planning/outcomes-suggested-1.png" alt="Resultados sugeridos para tokens y usuarios de OpenAI y Anthropic, cada uno con botones Dismiss y Start tracking." style="width:100%;" >}}

Haga clic en {{< ui >}}Start tracking{{< /ui >}} para agregar una sugerencia a los resultados de su organización, o haga clic en {{< ui >}}Dismiss{{< /ui >}} para ocultar una que no sea relevante para usted.

## Crear un resultado {#create-an-outcome}

Los resultados personalizados le permiten medir el valor de cualquier cosa en la que gaste dinero. En lugar de exportar datos de costos y uso a una hoja de cálculo para calcular el costo por unidad manualmente, puede combinar una parte de su gasto con cualquier métrica en Datadog y realizar un seguimiento de la proporción a lo largo del tiempo.

1. Vaya a [**Cloud Cost > Plan > Outcomes**][1] y haga clic en {{< ui >}}New Outcome{{< /ui >}}.
2. {{< ui >}}Name the feature to track{{< /ui >}}: Dele a su resultado un nombre descriptivo, como `Cost per active Anthropic user`.
3. {{< ui >}}Define the cost{{< /ui >}}: Elija los costos que desea medir. Use {{< ui >}}Simple filtering{{< /ui >}} para seleccionar valores como {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Org Type{{< /ui >}} o {{< ui >}}Model{{< /ui >}}, y haga clic en {{< ui >}}+ Filter{{< /ui >}} para agregar más etiquetas. Para obtener más control, use {{< ui >}}Advanced filtering{{< /ui >}} para escribir una consulta de costos.
4. {{< ui >}}Define the outcome{{< /ui >}}: Consulte la métrica que representa el resultado por el que está pagando, como solicitudes de extracción fusionadas, sesiones de chat exitosas o usuarios activos.
5. {{< ui >}}Add tags{{< /ui >}}: Asigne el resultado a los [{{< ui >}}Teams{{< /ui >}}][4] responsables de él y agregue los {{< ui >}}Tags{{< /ui >}} por los que desee filtrar, para que las personas adecuadas puedan encontrarlo y hacerle seguimiento.
6. Revise el panel {{< ui >}}Preview{{< /ui >}}, luego haga clic en {{< ui >}}Save Outcome{{< /ui >}}.

{{< img src="cloud_cost/planning/outcomes-create-1.png" alt="El editor de resultados con campos de nombre, costo, resultado y etiqueta junto a una vista previa del costo por usuario de Anthropic." style="width:100%;" >}}

_Ejemplo: Aproximadamente $37.300 en gasto empresarial de Anthropic entre 46 usuarios activos representan un costo de $809.92 por usuario de Anthropic._

## Agregar resultados a paneles y notebooks {#add-outcomes-to-dashboards-and-notebooks}

Agregue resultados a [paneles][7] y [notebooks][8] para realizar un seguimiento de su economía unitaria junto con las métricas operativas que la impulsan. Por ejemplo, coloque el costo por pedido completado junto a la latencia de pago y las tasas de error para que pueda ver cómo los cambios en el rendimiento afectan lo que cuesta cada pedido.

## Casos de uso {#use-cases}

### Entienda el costo de cada usuario de IA {#understand-the-cost-of-each-ai-user}

Su organización paga por un plan empresarial de Anthropic y la adopción está creciendo. Finanzas quiere saber cuánto cuesta cada usuario activo y si ese costo se mantiene estable a medida que más personas comienzan a usarlo.

Para responder a esto, cree un resultado llamado `Cost per active Anthropic user`. En {{< ui >}}Define the cost{{< /ui >}}, establezca {{< ui >}}Provider{{< /ui >}} en `Anthropic` y {{< ui >}}Org Type{{< /ui >}} en `enterprise`. En {{< ui >}}Define the outcome{{< /ui >}}, consulte su métrica de uso de tokens de Anthropic y súmela por la etiqueta de usuario, como `user_name`. Aplique [`count_nonzero`][5] para contar cada usuario con uso de tokens durante el período de tiempo. Establezca la etiqueta de visualización en `Anthropic user`.

El resultado muestra lo que cuesta cada usuario activo a lo largo del tiempo. Si el costo por usuario aumenta más rápido que la adopción, un pequeño grupo de usuarios intensivos podría estar impulsando la mayor parte del gasto. Cree un resultado coincidente para cada proveedor de IA para compararlos lado a lado, y use los resultados para guiar la planificación de licencias y puestos.

Si le importa más la eficiencia que el número de empleados, realice un seguimiento del costo por 1M de tokens en su lugar. Un costo por 1M de tokens decreciente después de mover las cargas de trabajo a un modelo más pequeño muestra que el cambio redujo el costo de cada token.

### Entienda el costo de cada pedido {#understand-the-cost-of-each-order}

Su servicio de pago se ejecuta en computación en la nube y una base de datos administrada, y su factura de infraestructura crece cada mes. Usted desea saber si ese crecimiento proviene de más pedidos o de una infraestructura menos eficiente.

Para responder a esto, cree un resultado llamado `Cost per completed order`. En {{< ui >}}Define the cost{{< /ui >}}, filtre los recursos que sirven al proceso de pago, como aquellos etiquetados como `service:checkout`. En {{< ui >}}Define the outcome{{< /ui >}}, consulte la [métrica personalizada][6] que su aplicación emite para cada pedido completado y establezca la etiqueta de visualización en `order`.

Si el costo total aumenta pero el costo por pedido se mantiene estable, su gasto aumenta al ritmo de la demanda. Si el costo por pedido aumenta, busque cambios recientes que hayan hecho que su infraestructura sea menos eficiente. También puede usar este resultado para mostrar el impacto comercial de las optimizaciones, como el ajuste de tamaño o nuevos compromisos, en una unidad que los equipos de finanzas y productos comprendan.

El mismo enfoque funciona para cualquier resultado que pueda medir en Datadog, como el costo por solicitud de extracción fusionada, el costo por sesión de chat exitosa o el costo por solicitud de API.

## Permisos {#permissions}

| Acción | Permiso requerido |
|--------|---------------------|
| Ver resultados | `cloud_cost_management_read` |
| Crear, editar o eliminar un resultado | `cloud_cost_management_write` |

Para ver la lista completa de permisos de CCM, consulte la [documentación de permisos][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/outcomes
[2]: /es/cloud_cost_management/ai_costs/
[3]: /es/cloud_cost_management/setup/permissions
[4]: /es/account_management/teams/
[5]: /es/dashboards/functions/count/
[6]: /es/metrics/custom_metrics/
[7]: /es/dashboards/
[8]: /es/notebooks/