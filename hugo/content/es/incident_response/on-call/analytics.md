---
further_reading:
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
- link: /incident_response/on-call/pages/
  tag: Documentación
  text: Pages
- link: /incident_response/on-call/escalation_policies/
  tag: Documentación
  text: Políticas de escalamiento
- link: /incident_response/on-call/notification_preferences/
  tag: Documentación
  text: Preferencias de notificación
title: On-Call Analytics
---
## Descripción general {#overview}

On-Call Analytics muestra cómo los avisos afectan a sus equipos y al personal de respuesta. Úselo para encontrar servicios y monitores ruidosos, medir cuánto tiempo tarda el personal de respuesta en reconocer y resolver los avisos, y ver cuándo se interrumpe a las personas durante el día.

Para abrir On-Call Analytics, vaya a [{{< ui >}}On-Call{{< /ui >}} > {{< ui >}}Analytics{{< /ui >}}][1]. La página tiene dos pestañas:

- [Page Review](#page-review): widgets preconfigurados que resumen la actividad de los avisos para su organización o para equipos seleccionados.
- [Explorer](#explorer): una interfaz de consulta para buscar, visualizar y exportar eventos individuales de On-Call.

## Page Review {#page-review}

{{< img src="incident_response/on-call/analytics/on-call-analytics-page-review.png" alt="La pestaña Page Review para todos los equipos durante la última semana, que muestra Total Pages, MTTA y MTTR en la sección On-Call Overview." style="width:100%;" >}}

La pestaña Page Review es un conjunto de widgets preconfigurados que resumen la actividad de los avisos. Responde a preguntas comunes sobre su experiencia de On-Call, como qué equipos reciben más avisos y si los avisos se reconocen a tiempo.

Use el filtro {{< ui >}}Team{{< /ui >}} para revisar uno o más equipos, o déjelo en {{< ui >}}All teams{{< /ui >}} para revisar toda la organización, y seleccione un rango de tiempo. El total de avisos, el tiempo medio de reconocimiento (MTTA) y el tiempo medio de resolución (MTTR) se comparan con el período anterior. Haga clic en {{< ui >}}View Pages{{< /ui >}} en una métrica para ver los avisos que la componen.

Use Page Review para:

- **Medir los tiempos de respuesta**: realice un seguimiento del MTTA y el MTTR a lo largo del tiempo, y revise las escalaciones y los avisos que se resolvieron automáticamente sin ser reconocidos.
- **Encontrar alertas ruidosas**: identifique los servicios y monitores que envían avisos con mayor frecuencia. Un número elevado de avisos resueltos automáticamente, o un solo monitor que genera la mayoría de los avisos, a menudo indica alertas que puede ajustar.
- **Comparar la carga de avisos**: vea qué equipos y miembros del personal de respuesta reciben la mayor cantidad de avisos, y cómo se desglosan los avisos por fuente, destino y urgencia. Las clasificaciones de los equipos aparecen solo cuando no se aplica ningún filtro de equipo.
- **Detectar interrupciones fuera del horario laboral**: revise un mapa de calor de notificaciones de alta urgencia por día y hora, en la zona horaria local de cada miembro del personal de respuesta.

## Explorer {#explorer}

La pestaña Explorer le permite consultar eventos de On-Call y crear sus propias visualizaciones. Seleccione un tipo de evento del menú desplegable {{< ui >}}Type{{< /ui >}}:

| Categoría | Tipos de evento |
|----------|-------------|
| Eventos de aviso | Created, Acknowledged, Acknowledgement Timeout, Escalated, Re-assigned, Resolved, On Hold, Released |
| Otros | Notification Sent, Shift Change |

Las columnas y facetas en Explorer cambian según el tipo de evento. Por ejemplo, los eventos Acknowledged incluyen al usuario que reconoció el aviso, la duración del aviso y el tiempo hasta el primer reconocimiento.

Filtre eventos con una consulta, como `page.target.team_handle:<TEAM_HANDLE>`, o con el panel de facetas, y seleccione un rango de tiempo. En {{< ui >}}Visualize as{{< /ui >}}, muestre los resultados como una lista, series temporales, lista principal, gráfico de barras o tabla. Haga clic en un evento en la vista de lista para ver todos sus atributos.

{{< img src="incident_response/on-call/analytics/on-call-analytics-explorer.png" alt="La pestaña Explorer que muestra eventos Acknowledged para un equipo como una lista principal, agrupados por el nombre del usuario que reconoció cada aviso." style="width:100%;" >}}

Por ejemplo, para ver qué miembros del personal de respuesta reconocen los avisos de un equipo y cuánto tiempo tardan:

1. En el menú desplegable {{< ui >}}Type{{< /ui >}}, seleccione {{< ui >}}Acknowledged{{< /ui >}}.
2. Ingrese `page.target.team_handle:<TEAM_HANDLE>` en la barra de búsqueda.
3. En {{< ui >}}Visualize as{{< /ui >}}, seleccione {{< ui >}}Top List{{< /ui >}}.
4. Para el campo {{< ui >}}by{{< /ui >}}, seleccione {{< ui >}}Page Acknowledged by User Name{{< /ui >}}.
5. Para comparar los tiempos de respuesta, reemplace {{< ui >}}All Events{{< /ui >}} con {{< ui >}}Time to 1st Acknowledge{{< /ui >}} y cambie {{< ui >}}Count of{{< /ui >}} a {{< ui >}}Avg of{{< /ui >}}.

Para exportar eventos, seleccione {{< ui >}}List{{< /ui >}} o {{< ui >}}Table{{< /ui >}} en {{< ui >}}Visualize as{{< /ui >}} y haga clic en {{< ui >}}Download as CSV{{< /ui >}}. Para reutilizar una visualización en otro lugar, haga clic en {{< ui >}}Save to Dashboards{{< /ui >}} o haga clic en {{< ui >}}More...{{< /ui >}} y seleccione {{< ui >}}Save to Notebook{{< /ui >}}. La visualización List no se puede guardar en un panel ni en un notebook.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/on-call/analytics