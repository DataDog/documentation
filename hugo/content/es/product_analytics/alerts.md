---
description: Reciba notificaciones cuando una métrica de embudo de Product Analytics
  cruce un umbral.
further_reading:
- link: /product_analytics/charts/funnel_analysis/
  tag: Documentación
  text: Análisis de embudo
- link: /monitors/notify/
  tag: Documentación
  text: Notificaciones de seguimiento
title: Alertas
---
## Descripción general {#overview}

Las alertas de Product Analytics le notifican cuando una métrica comercial clave, como la tasa de conversión del proceso de pago, cruza un umbral. Alerts solo está disponible para gráficos de embudo. Cree una alerta directamente desde un [embudo][1], establezca un umbral y elija a quién notificar.

## Crear una alerta {#create-an-alert}

Puede crear una alerta desde cualquier gráfico de embudo en Product Analytics o desde un widget de embudo en un panel.

1. Abra el embudo sobre el que desea crear la alerta.
2. Haga clic en el icono de campana en la esquina superior derecha, junto a {{< ui >}}Share{{< /ui >}}.
3. Elija una dirección, {{< ui >}}is above{{< /ui >}} o {{< ui >}}is below{{< /ui >}}, e ingrese el valor del umbral.
4. Utilice el gráfico {{< ui >}}Preview{{< /ui >}} para comparar su umbral con los valores recientes. Consulte la sección [Elija un umbral](#choose-a-threshold).
5. (Opcional) Seleccione los destinatarios en {{< ui >}}Deliver to{{< /ui >}}, luego revise el mensaje de notificación.
6. Haga clic en {{< ui >}}Create{{< /ui >}}.

{{< img src="product_analytics/alerts/alerts-create-alert.png" alt="Cree un panel de alertas con criterios que activan la alerta cuando la tasa de usuarios únicos convertidos está por debajo de un umbral, un gráfico de vista previa y opciones de notificación con destinatarios y un mensaje." style="width:100%;">}}

### Lo que almacena la alerta {#what-the-alert-stores}

Cuando crea una alerta, Datadog guarda una copia de la configuración del embudo con la alerta:

- Los pasos y su orden
- Filtros globales y filtros por paso
- La configuración de la métrica de la barra {{< ui >}}Viewing{{< /ui >}}: qué se cuenta (por ejemplo, {{< ui >}}Unique converted users{{< /ui >}}), cómo se mide (por ejemplo, {{< ui >}}Rate{{< /ui >}}) y qué pasos cubre (por ejemplo, {{< ui >}}All steps{{< /ui >}})
- La ventana de conversión (el ajuste {{< ui >}}Converted within{{< /ui >}})
- El marco temporal del gráfico, que se convierte en la ventana de evaluación de la alerta

Esta definición pertenece a la alerta, no al gráfico, por lo que un embudo puede servir de base para varias alertas sobre diferentes métricas. Por ejemplo, un embudo de pago puede tener una alerta sobre la tasa de conversión de extremo a extremo y otra sobre el tiempo de conversión. Cada alerta se evalúa de forma independiente.

## Ventana de evaluación y frecuencia {#evaluation-window-and-frequency}

Cada vez que Datadog evalúa la alerta, calcula la métrica durante el período más reciente de la misma duración que el marco temporal del embudo. La frecuencia con la que Datadog evalúa la alerta depende de la duración del marco temporal:

| Marco temporal del embudo               | Frecuencia de evaluación |
|---------------------------------|----------------------|
| Menos de 24 horas              | Cada minuto         |
| De 24 horas a menos de 48 horas  | Cada 10 minutos     |
| 48 horas o más                | Cada 30 minutos     |

Por ejemplo, si el embudo muestra la última semana, Datadog evalúa la alerta cada 30 minutos. Cada evaluación analiza los datos de los últimos siete días.

Cuando la métrica cruza el umbral, la alerta entra en el estado {{< ui >}}Alert{{< /ui >}} y Datadog envía una notificación.

## Elija un umbral {#choose-a-threshold}

Si el umbral está demasiado cerca del rendimiento normal, la alerta se activa con frecuencia y su equipo aprende a ignorarla. Si está demasiado lejos, la alerta nunca se activa.

El gráfico {{< ui >}}Preview{{< /ui >}} muestrea la métrica a lo largo del historial reciente utilizando la ventana de evaluación de la alerta y traza el umbral sobre esos valores. Ajuste el umbral para que se sitúe fuera del rango normal del embudo, incluyendo la variación típica de los días de semana y fines de semana. El umbral aún debería detectar cambios que requieran atención inmediata.

{{< img src="product_analytics/alerts/alerts-evaluation-preview.png" alt="Criterios de alerta para la tasa de usuarios convertidos únicos desde Add to Cart hasta Checkout, con un campo de dirección y umbral y un gráfico de vista previa de la tasa durante los últimos siete días." style="width:100%;">}}

## Personalice la notificación {#customize-the-notification}

Datadog genera un mensaje de notificación predeterminado para cada alerta. Edite el mensaje para agregar los detalles que su equipo necesita y seleccione los destinatarios en {{< ui >}}Deliver to{{< /ui >}}. Si una alerta no tiene destinatarios, Datadog registra cuándo se activa pero no notifica a nadie. Alerts admite todos los [canales de notificación][2] disponibles para Datadog monitors, incluidos Slack, correo electrónico, PagerDuty y webhooks.

Para reducir las notificaciones repetidas, elija con qué frecuencia enviar una notificación en {{< ui >}}Send notification{{< /ui >}}:

- {{< ui >}}Once{{< /ui >}}
- {{< ui >}}Hourly{{< /ui >}}
- {{< ui >}}Daily{{< /ui >}}

## Administrar alertas {#manage-alerts}

Para ver todas las alertas de Product Analytics en su organización, vaya a [{{< ui >}}Product Analytics > Settings > Alerts{{< /ui >}}][3]. La lista muestra el estado, nombre, condición, tipo, gráfico vinculado, creador y hora de la última modificación de cada alerta. Utilice las pestañas {{< ui >}}Needs attention{{< /ui >}}, {{< ui >}}Healthy{{< /ui >}} y {{< ui >}}Muted{{< /ui >}} para filtrar la lista.

{{< img src="product_analytics/alerts/alerts-list.png" alt="Página de lista de alertas que muestra tres alertas de embudo de Product Analytics con el estado, nombre, condición, gráfico vinculado, creador y hora de la última modificación de cada alerta." style="width:100%;">}}

Seleccione una alerta para abrir su panel de detalles, que muestra el valor actual, el umbral de alerta y el historial de evaluación de la alerta. Desde el panel de detalles, puede:

- {{< ui >}}Edit{{< /ui >}} la dirección, el umbral y el mensaje de notificación. No puede cambiar la definición del embudo. Para realizar el seguimiento de una configuración de embudo diferente, elimine la alerta y cree otra.
- {{< ui >}}Mute alert{{< /ui >}} para detener las notificaciones sin eliminarla, por ejemplo, durante un lanzamiento planificado o una interrupción conocida.
- {{< ui >}}Delete{{< /ui >}} la alerta.

{{< img src="product_analytics/alerts/alerts-details-panel.png" alt="Panel de detalles de la alerta que muestra la tasa actual de usuarios convertidos únicos del 54.78% frente a un umbral inferior al 55%, con un gráfico de historial de evaluación y una línea discontinua que marca el umbral." style="width:100%;">}}

Para ver las alertas activas en un embudo guardado o en un widget de panel, ábralo y haga clic en el icono de campana.

### Editar un embudo que tiene alertas {#edit-a-funnel-that-has-alerts}

Cada alerta mantiene su propia copia de la definición del embudo, por lo que editar un gráfico nunca cambia lo que evalúa una alerta.

Cuando guarda un cambio en el embudo que afecta su definición, Datadog pregunta qué hacer con las alertas vinculadas a él. Los cambios que afectan la definición incluyen:

- Agregar, eliminar o reordenar pasos, o cambiar los filtros de un paso
- Cambiar un filtro global
- Cambiar la ventana de conversión
- Cambiar la duración del marco temporal, que es la ventana de evaluación

Elija una de las siguientes opciones:

- **Unlink**: La alerta permanece activa y continúa evaluando su definición almacenada, pero ya no está vinculada al gráfico.
- **Delete**: Datadog elimina la alerta.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/product_analytics/charts/funnel_analysis/
[2]: /es/monitors/notify/
[3]: https://app.datadoghq.com/product-analytics/settings/alerts