---
aliases:
- /es/session_replay/browser/dev_tools
- /es/session_replay/mobile/dev_tools
- /es/real_user_monitoring/session_replay/dev_tools
- /es/real_user_monitoring/session_replay/mobile/dev_tools
- /es/product_analytics/session_replay/mobile/dev_tools
description: Utilice las Dev Tools de Session Replay para depurar e inspeccionar las
  grabaciones de sesión.
further_reading:
- link: /session_replay/
  tag: Documentación
  text: Session Replay
- link: https://www.datadoghq.com/blog/default-privacy-session-replay/
  tag: Blog
  text: Ofusque los datos del usuario con la configuración de privacidad predeterminada
    de Session Replay
title: Dev Tools de Session Replay
---
## Descripción general {#overview}

Dev Tools es un panel de depuración integrado en Session Replay que puede ayudarle a solucionar problemas en sus aplicaciones. Úselo para identificar problemas, rastrear solicitudes y comprender los cuellos de botella en el rendimiento, todo sin tener que reproducir el problema usted mismo. Las Dev Tools solo están disponibles para sesiones de [RUM][1] que se hayan conservado. No necesita configurar nada para usar Dev Tools.

## Dev Tools {#dev-tools}

Para acceder a Dev Tools, haga clic en el botón {{< ui >}}Dev Tools{{< /ui >}} en la vista de Session Replay. El botón {{< ui >}}</> Dev Tools{{< /ui >}} aparece a la derecha del botón {{< ui >}}Share{{< /ui >}}. Puede ver datos de rendimiento, registros de consola, errores y atributos sobre sus reproducciones.

### Rendimiento {#performance}

La pestaña {{< ui >}}Performance{{< /ui >}} muestra una cascada de eventos (como acciones, errores, recursos y tareas largas) y marcas de tiempo en una sesión.

Seleccione y aplique filtros como {{< ui >}}Action Name{{< /ui >}} y {{< ui >}}Resource Type{{< /ui >}} para cambiar el contexto de los recursos y los tipos de eventos mostrados. También puede arrastrar y soltar los controles deslizantes en la cascada para ampliar el rango de tiempo.

{{< img src="real_user_monitoring/session_replay/dev_tools/performance-filters-2.mp4" alt="Filtros de rendimiento" video="true" style="width:60%;">}}

### Console {#console}

La pestaña {{< ui >}}Console{{< /ui >}} muestra todos los [registros recopilados del navegador web][2] y los errores de cada vista.

Haga clic en {{< ui >}}Error{{< /ui >}}, {{< ui >}}Warn{{< /ui >}}, {{< ui >}}Info{{< /ui >}} y {{< ui >}}Debug{{< /ui >}} para filtrar sus registros según su gravedad. Para buscar estos registros en el [Log Explorer][3], haga clic en {{< ui >}}View in Log Explorer{{< /ui >}}.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-console-1.png" alt="Botón de vista de consola en Log Explorer" style="width:50%;">}}

El Log Explorer se abre en una pestaña separada con una consulta de búsqueda prellenada.

### Errors {#errors}

La pestaña {{< ui >}}Errors{{< /ui >}} muestra los [errores de RUM][4] y los problemas de [Error Tracking][5] relacionados con la sesión.

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-errors.png" alt="Pestaña Errors" style="width:100%;">}}

### Attributes {#attributes}

La pestaña {{< ui >}}Attributes{{< /ui >}} muestra todos los atributos relacionados con la sesión. Para obtener más información, consulte [Atributos predeterminados][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /es/logs/log_collection/javascript/
[3]: /es/logs/explorer/
[4]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[5]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /es/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes