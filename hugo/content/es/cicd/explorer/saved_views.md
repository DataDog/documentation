---
aliases:
- /es/continuous_integration/explorer/saved_views/
further_reading:
- link: /continuous_integration/explorer/search_syntax/
  tag: Documentación
  text: Aprenda a crear una consulta de búsqueda
- link: /continuous_integration/explorer
  tag: Documentación
  text: Obtenga información sobre el CI Visibility Explorer
title: Saved Views
---
## Descripción general {#overview}

Las Saved Views le permiten guardar el estado del [CI Visibility Explorer][2] en la [página de **Executions**][3] y facilitan la resolución de problemas al brindarle acceso rápido a consultas con alcance definido, facetas relevantes, opciones de visualización y el rango de tiempo. 

Las Saved Views pueden realizar un seguimiento de sus:

- Ejecuciones de pipelines
- Consultas de búsqueda (como trabajos fallidos)
- Orden de clasificación de columnas
- Rango de tiempo en vivo (como la última hora o la última semana)
- Visualizaciones (como una serie temporal, una lista principal, una tabla o un gráfico de distribución)
- Subconjunto de facetas

También puede usar Saved Views para compartir consultas y configuraciones comunes con sus compañeros de equipo.

## Vistas guardadas {#saved-views}

<div class="alert alert-info">Las acciones de actualizar, renombrar y eliminar están deshabilitadas para los usuarios de solo lectura.</div>

Para acceder a sus Saved Views, expanda {{< ui >}}> Views{{< /ui >}} a la izquierda en el [CI Visibility Explorer][1].

{{< img src="continuous_integration/saved-view-pipelines-executions.png" alt="Acceda a las Saved Views haciendo clic en la pestaña a la izquierda de CI Visibility" width="50%" >}}

Todas las Saved Views, excepto la [vista predeterminada](#default-views), se comparten en toda la organización, incluidas las Saved Views personalizadas creadas por los usuarios. Estas pueden ser editadas por cualquier persona de su organización y muestran el avatar del usuario que creó la vista. 

Haga clic en {{< ui >}}Save{{< /ui >}} para crear una Saved View personalizada a partir del contenido actual en el CI Visibility Explorer.

Usted puede:

- Cargar o recargar una Saved View
- Actualizar una Saved View con la configuración de la vista actual
- Renombrar o eliminar una Saved View
- Compartir una Saved View a través de un enlace corto
- Marque una Saved View como favorita para agregarla a su lista de Saved Views, accesible en el menú de navegación

## Vistas predeterminadas {#default-views}

Puede configurar una Saved View para que sea su página de inicio predeterminada en el [CI Visibility Explorer][2]. Las vistas predeterminadas se establecen por usuario y no tienen impacto en su organización. 

Anule temporalmente su Saved View predeterminada al realizar una acción en la UI o abrir enlaces en el explorador que incorporen una configuración diferente.

En la entrada de la vista predeterminada del panel {{< ui >}}Views{{< /ui >}}, puede:

- Haga clic en la entrada para recargar su vista predeterminada
- Actualice su vista predeterminada con los parámetros actuales
- Restablezca su vista predeterminada a la configuración predeterminada para un reinicio desde cero

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test-runs
[2]: /es/continuous_integration/explorer/
[3]: https://app.datadoghq.com/ci/pipeline-executions