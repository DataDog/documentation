---
aliases:
- /es/real_user_monitoring/explorer/saved_views/
description: Guarde las configuraciones del RUM Explorer, incluidas consultas, facetas,
  visualizaciones y rangos de tiempo, para un acceso rápido y para compartir con el
  equipo.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
title: Saved Views
---
## Descripción general {#overview}

Las Saved Views le permiten guardar el estado del RUM Explorer y facilitan la resolución de problemas al brindarle acceso rápido a consultas con alcance definido, facetas relevantes, opciones de visualización y el rango de tiempo. 

Las Saved Views pueden realizar un seguimiento de sus:

- Eventos de RUM (como sesiones, vistas, errores, acciones, recursos y tareas largas)
- Consultas de búsqueda (como usuarios principales y adopción de versiones de la aplicación)
- Orden de clasificación de columnas
- Rango de tiempo en vivo (como la última hora o la última semana)
- Visualizaciones (como un gráfico de series temporales, una lista principal, una tabla o un gráfico de embudo)
- Subconjunto de facetas

También puede usar Saved Views para compartir consultas y configuraciones comunes con sus compañeros de equipo.

## Vistas guardadas {#saved-views}

Para acceder a sus Saved Views, expanda {{< ui >}}> Views{{< /ui >}} a la izquierda sobre la pestaña {{< ui >}}Sessions & Replays{{< /ui >}} en el [RUM Explorer][1].

Todas las Saved Views, excepto la [vista predeterminada](#default-views), se comparten en toda la organización, incluidas:

- Saved Views personalizadas creadas por los usuarios. Estas pueden ser editadas por cualquier persona de su organización y muestran el avatar del usuario que creó la vista. Haga clic en {{< ui >}}Save{{< /ui >}} para crear una Saved View personalizada a partir del contenido actual en su RUM Explorer.
- Las plantillas de Saved View son Saved Views listas para usar que están predefinidas en el RUM Explorer. Puede usar estas plantillas para crear una Saved View con un avatar de Datadog. Desplácese hasta la parte inferior de la lista de Saved Views para acceder a las plantillas.
<br /><br />
  {{< img src="real_user_monitoring/explorer/rum-saved-views-2.png" alt="Acceda a las Saved Views haciendo clic en la pestaña a la izquierda de Real User Monitoring" width="90%" >}}

Usted puede:

- Cargar o recargar una Saved View
- Actualizar una Saved View con la configuración de la vista actual
- Renombrar o eliminar una Saved View
- Compartir una Saved View a través de un enlace corto
- Marque una Saved View como favorita para agregarla a su lista de Saved Views, accesible en el menú de navegación

<div class="alert alert-info">Las acciones de actualizar, renombrar y eliminar están deshabilitadas para los usuarios de solo lectura.</div>

## Vistas predeterminadas {#default-views}

Puede configurar una [Saved View](#saved-views) para que sea su página de inicio predeterminada en el [RUM Explorer][2]. Las vistas predeterminadas se establecen por usuario y no tienen impacto en su organización. 

Anule temporalmente su Saved View predeterminada al realizar una acción en la UI o abrir enlaces en el RUM Explorer que incorporen una configuración diferente.

En la entrada de la vista predeterminada del panel {{< ui >}}Views{{< /ui >}}, puede:

- Haga clic en la entrada para recargar su vista predeterminada
- Actualice su vista predeterminada con los parámetros actuales
- Restablezca su vista predeterminada a la configuración predeterminada para un reinicio desde cero

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/explorer
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/