---
aliases:
- /es/product_analytics/analytics_explorer/events
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
title: Panel lateral de eventos
---
## Descripción general {#overview}

El Product Analytics Explorer muestra eventos individuales en un formato de panel lateral:

{{< img src="real_user_monitoring/explorer/events/performance_side_panel.png" alt="Gráfico de rendimiento de la aplicación y Core Web Vitals en la pestaña Performance" width="80%" >}}

La información de contexto general se proporciona en la parte superior. Desplácese hasta el waterfall para ver el contenido del evento. 

El contexto sobre sus usuarios y sus aplicaciones, incluidos el OS, el país, la versión del código y otros datos, se captura cuando se genera el evento. El contexto también se refiere al evento en sí, el cual incluye información específica del tipo de evento. Por ejemplo, el panel lateral de eventos muestra la ruta de la vista, mientras que el panel lateral {{< ui >}}Errors{{< /ui >}} muestra el mensaje de error.

## Panel lateral de eventos {#event-side-panel}

Para abrir el panel lateral de eventos en el [Analytics Explorer][1], haga clic en una fila de la tabla en el tipo de visualización {{< ui >}}List{{< /ui >}}. Alternativamente, haga clic en la lista del panel lateral que se muestra después de hacer clic en {{< ui >}}Show related events{{< /ui >}}. 

El panel lateral de eventos muestra toda la información relativa a un evento de Product Analytics. El waterfall muestra las vistas y acciones relacionadas.

## Atributos {#attributes}

Product Analytics recopila información contextual de forma predeterminada. También puede agregar atributos de contexto adicionales con la [Global Context API][2].

{{< img src="real_user_monitoring/explorer/events/attributes.png" alt="Pestaña de atributos" width="80%" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/explorer
[2]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes