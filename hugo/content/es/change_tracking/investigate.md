---
description: Encuentre los cambios con mayor probabilidad de explicar una regresión
  en paneles, páginas de estado de monitores, páginas de servicios y el RUM Explorer,
  o búsquelos con Change Explorer, Semantic Search, widgets y Bits Chat.
further_reading:
- link: https://www.datadoghq.com/blog/ai/investigate-production-alerts/
  tag: Blog
  text: Cómo ajustamos Qwen3.5-9B para la atribución de cambios en alertas de producción
- link: /change_tracking/change_types/
  tag: Documentación
  text: Tipos de cambios rastreados
- link: /dashboards/change_overlays/
  tag: Documentación
  text: Superposiciones de cambios
- link: /watchdog/faulty_deployment_detection/
  tag: Documentación
  text: Detección de implementaciones defectuosas
- link: /monitors/status/
  tag: Documentación
  text: Monitor Status Page
title: Investigue con cambios relevantes
---
## Descripción general {#overview}

Change Tracking hace que los cambios estén disponibles en los productos de Datadog, incluidos los paneles, las páginas de estado de monitores, las páginas de servicios y el RUM Explorer. También puede preguntar sobre cambios en Bits Chat, consultar datos de cambios en widgets de panel y notebook, o buscar cambios por síntoma.

## Investigue cambios en los productos de Datadog {#investigate-changes-across-datadog-products}

Change Tracking está disponible en varias páginas de Datadog.

| Dónde | Lo que ve | Requisitos |
| --- | --- | --- |
| Dashboards | Una línea de tiempo de cambios sobre el panel, superposiciones de cambios en widgets de series temporales y cambios en la tarjeta de triaje que se abre desde anomalías del panel. | Las superposiciones de cambios requieren al menos un widget de series temporales. Consulte [Superposiciones de cambios][1]. |
| Widgets de panel y notebook | Datos de cambios como fuente de datos en widgets como Series temporales, Tabla y Lista principal. | {{< ui >}}Service{{< /ui >}} es un filtro obligatorio. |
| Páginas de estado de monitores | Una línea de tiempo de cambios en la parte superior de la página, alineada con los gráficos de eventos de la alerta. | La consulta, los grupos o las etiquetas del monitor deben delimitarlo a algo que Change Tracking pueda hacer coincidir, como un servicio, servidor, recurso de Kubernetes, aplicación RUM, aplicación de LLM Observability o recurso en la nube. Los tipos de monitores sin un gráfico de evaluación, como los monitores Synthetic y los monitores composite, no muestran una línea de tiempo de cambios. |
| Páginas de servicio | Una línea de tiempo de cambios en la sección {{< ui >}}Service Summary{{< /ui >}}. | Un servicio de APM. Para ver los despliegues, el servicio necesita una etiqueta `version`. Consulte [Tipos de cambios rastreados][2]. |
| RUM Explorer | Marcadores de cambio en la parte superior del gráfico en la vista List de RUM Explorer, para correlacionar regresiones de frontend con despliegues de frontend y cambios de marcadores de frontend. | [Seguimiento de despliegues de RUM][3] y [seguimiento de marcadores de RUM][4] para cambios de marcadores. Filtre el Explorador por una aplicación o vista de RUM. |
| Change Explorer | Una búsqueda de cambios fuera de la línea de tiempo de cambios en la página que está viendo, incluida Semantic Search para describir un cambio o su impacto en lenguaje natural. | Change Explorer está en Preview. Semantic Search está disponible para cambios de marcadores y despliegues. Semantic Search para despliegues requiere [Source Code Integration][5]. |

Haga clic en un cambio en cualquiera de estas páginas para abrir el panel lateral.

### En un panel {#on-a-dashboard}

En los paneles, Datadog muestra los cambios más relevantes para lo que está viendo. De forma predeterminada, las superposiciones de cambios utilizan los filtros de la barra de búsqueda del panel. Datadog preselecciona el servicio más relevante cuando hay uno disponible, junto con cualquier variable de plantilla compatible.

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="Un panel con superposiciones de cambios activadas, que muestra una línea de tiempo de cambios para el servicio más relevante." style="width:100%;" >}}

1. Navegue a su [panel][6].
1. Si las superposiciones de cambios aún no están activadas, haga clic en {{< ui >}}Show Overlays{{< /ui >}} en la parte superior de la página.
1. (Opcional) Para elegir qué cambios aparecen, seleccione un tipo de cambio de APM o RUM y agregue filtros.
1. Pase el cursor sobre un indicador o superposición de cambio para obtener un resumen, o haga clic en él para abrir el panel lateral.

Los cambios también aparecen en la tarjeta de triaje que se abre desde una anomalía resaltada en un widget de panel. La sección {{< ui >}}Relevant changes{{< /ui >}} muestra los cambios que ocurrieron poco antes de la anomalía y que podrían haberla causado. Haga clic en un cambio para abrir el panel lateral, o haga clic en {{< ui >}}View all{{< /ui >}} para listar todos los cambios relevantes.

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="Una tarjeta de triaje abierta desde un pico en un gráfico de un panel, con una sección de cambios relevantes que lista un despliegue que ocurrió 9 minutos antes del pico." style="width:80%;" >}}

### En widgets de panel y notebook {#in-dashboard-and-notebook-widgets}

Utilice Change Tracking como fuente de datos en widgets de panel y notebook para consultar datos de cambios directamente.

1. En un panel o notebook, agregue o edite un tipo de widget compatible: series temporales, Query Value, tabla, Treemap, lista principal, Pie Chart, Change o Bar Chart.
1. En el menú desplegable {{< ui >}}data source{{< /ui >}}, seleccione {{< ui >}}Change Tracking{{< /ui >}}.
1. Configure sus filtros. {{< ui >}}Service{{< /ui >}} es obligatorio.
1. (Opcional) Para los widgets que admiten agrupación, use {{< ui >}}Group by{{< /ui >}} para dividir los resultados.

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="Un editor de widgets con Change Tracking seleccionado como fuente de datos." style="width:100%;" >}}

Para widgets de series temporales, también puede habilitar Change Tracking como una {{< ui >}}Event Overlay{{< /ui >}} para dibujar cambios sobre la serie.

Para abrir el panel lateral desde un widget, haga clic en un punto de datos y seleccione {{< ui >}}View changes{{< /ui >}}.

### En una página de estado del monitor {#on-a-monitor-status-page}

En las páginas de estado del monitor, un banner de resumen sobre la línea de tiempo de cambios muestra el número de cambios en el marco temporal actual. Cuando el monitor ha emitido una alerta en el marco temporal, el banner también destaca cualquier cambio que Datadog marque como posiblemente defectuoso. Datadog marca estos cambios basándose en señales como [Watchdog Faulty Deployment Detection][7], que identifica despliegues que introdujeron nuevos errores o aumentaron las tasas de error. En las páginas de estado del monitor y en los paneles, los cambios marcados se resaltan en rosa.

Para los monitores cuyo contexto es un servicio de APM y que emitieron una alerta en el marco temporal actual, Datadog clasifica automáticamente los cambios relevantes por causa probable, incluidos los cambios en las dependencias del servicio. Los cambios con mayor probabilidad de explicar la alerta más reciente aparecen primero en el panel lateral. Para otros monitores, Datadog muestra todos los cambios que coinciden con el contexto del monitor.

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="Una página de estado del monitor con un banner de despliegue defectuoso sobre la línea de tiempo de cambios." style="width:100%;" >}}

1. Vaya a la [página de estado del monitor][8] del monitor que está investigando.
1. Para monitores con varios gráficos (uno por cada grupo de `group by` en la consulta del monitor), filtre por un grupo individual para ver la línea de tiempo de cambios.
1. Encuentre la línea de tiempo de cambios en la parte superior de la página. Si la línea de tiempo está contraída, expándala.
1. Lea la línea de tiempo junto con los gráficos de eventos para alinear los cambios con la alerta.
1. Haga clic en un indicador de cambio, o en el recuento de cambios en el banner, para abrir el panel lateral. Los cambios clasificados se ordenan por relevancia de forma predeterminada.

### En una página de servicio {#on-a-service-page}

1. Vaya a la [página de servicio][9] para el servicio que está investigando.
1. Encuentre la línea de tiempo de cambios en la sección {{< ui >}}Service Summary{{< /ui >}}.
1. Haga clic en un indicador de cambio para abrir el panel lateral.

### En RUM Explorer {#on-the-rum-explorer}

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="El RUM Explorer en la vista List, con marcadores de cambio en la parte superior del gráfico Session count." style="width:100%;" >}}

1. Vaya al [RUM Explorer][10].
1. Establezca {{< ui >}}Visualize as{{< /ui >}} en {{< ui >}}List{{< /ui >}} y filtre Explorer por una aplicación o vista de RUM. Los marcadores de cambio aparecen solo en la vista List y solo cuando Explorer está filtrado por una aplicación o vista.
1. Encuentre los marcadores de cambio en la parte superior del gráfico. Un marcador puede representar un solo cambio o un grupo de cambios. Un marcador con una barra vertical es un solo cambio.
1. Haga clic en un marcador para abrir el panel lateral.

### Busque cambios con Change Explorer {#search-for-changes-with-change-explorer}

Para buscar cambios en lenguaje natural, pregúntele a Bits en [Bits Chat][11]. Para buscar cambios fuera de Bits, utilice Change Explorer.

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Change Explorer está en versión preliminar. Haga clic en <strong>Request Access</strong> y complete el formulario para solicitar acceso.
{{< /callout >}}

Utilice Change Explorer para buscar cambios fuera de la línea de tiempo de cambios en la página que está viendo. Con Semantic Search, puede buscar cambios describiendo un cambio o su impacto en lenguaje natural. Semantic Search está disponible para cambios en marcadores y despliegues.

**Requisito previo**: Para buscar despliegues con Semantic Search, configure [Source Code Integration][5] para los servicios y repositorios asociados. Los cambios en los marcadores se pueden buscar sin esa integración.

1. En Change Explorer, haga clic en {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}} para cambiar la barra de búsqueda a Semantic Search.
1. Describa el cambio o su impacto en lenguaje natural. Por ejemplo, "Los usuarios no pueden completar el pago porque el botón Submit ha desaparecido".

## Comprenda un cambio con Change Analysis {#understand-a-change-with-change-analysis}

Change Analysis es un resumen generado por IA en el panel lateral de cambios. Describe qué actualizó un cambio de marcador o un despliegue y enumera los recursos afectados por el cambio.

- **Marcadores**: Change Analysis utiliza su código fuente cuando [Source Code Integration][5] está configurada. Sin ella, Change Analysis utiliza el nombre del marcador y otros metadatos del marcador.
- **Despliegues**: Change Analysis se genera a partir de su código fuente y requiere [Source Code Integration][5]. Change Analysis para despliegues está en versión preliminar. Para solicitar acceso, únase a [Semantic Search for Changes Preview][12].

## Pregunte sobre los cambios con IA {#ask-about-changes-with-ai}

Puede preguntar sobre los cambios en lenguaje natural, desde Datadog o desde sus propias herramientas de IA:

- En [Bits Chat][11], pregúntele a Bits qué cambió en un servicio.
- Utilice su propio agente de IA para acceder a los cambios con estas herramientas de [Datadog MCP Server][13]:
  - `get_change_stories` (conjunto de herramientas `core`) recupera eventos de cambio para un servicio de APM durante un intervalo de tiempo, filtrado opcionalmente por entorno, etiquetas o tipo de cambio.
  - `semantic_search_change_stories` (conjunto de herramientas `apm`, en versión preliminar) ejecuta Semantic Search para buscar cambios. Las herramientas en versión preliminar no están incluidas en `toolsets=all`; agregue `apm` al parámetro `toolsets` por nombre.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/dashboards/change_overlays/
[2]: /es/change_tracking/change_types/
[3]: /es/real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /es/real_user_monitoring/enrich_rum_data/track_feature_flags/
[5]: /es/source_code/
[6]: /es/dashboards/
[7]: /es/watchdog/faulty_deployment_detection/
[8]: /es/monitors/status/
[9]: /es/tracing/services/service_page/
[10]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[11]: /es/bits_ai/bits_chat/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /es/mcp_server/