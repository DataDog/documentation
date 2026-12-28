---
description: Vea las versiones de una canalización y compare los cambios entre versiones.
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/update_existing_pipelines/
  tag: Documentación
  text: Actualizar una pipeline existente
- link: observability_pipelines/configuration/export_and_import_pipeline_configurations/
  tag: Documentación
  text: Exporte o importe configuraciones de canalización a JSON o Terraform
- link: observability_pipelines/configuration/set_up_pipelines/
  tag: Documentación
  text: Configure un pipeline
title: Historial de versiones de la canalización
---
## Descripción general {#overview}

Cada vez que implementa cambios en una canalización, Observability Pipelines guarda una nueva versión de esa canalización. Utilice la pestaña **Version History** para ver quién cambió una canalización y cuándo, y para revisar qué cambió entre las versiones.

## Vea el historial de versiones de una canalización {#view-the-version-history-of-a-pipeline}

1. Navegue a [Observability Pipelines][1].
1. Seleccione la canalización.
1. Haga clic en la pestaña **Version History**.

El lado izquierdo de la página enumera las versiones de la canalización, con la versión más reciente en la parte superior. Observability Pipelines conserva un máximo de 50 versiones para cada canalización. Cada versión muestra su número de versión, la fecha en que se creó y el usuario o la cuenta de servicio que la creó.

Seleccione una versión para ver su gráfico de canalización. El encabezado del gráfico muestra el número de versión, el usuario o la cuenta de servicio que creó la versión, y la fecha y hora en que se creó.

{{< img src="observability_pipelines/version_history/version_history_tab.png" alt="La pestaña Version History que muestra una lista de tres versiones y el gráfico de canalización para la Versión 2, con los componentes agregados y eliminados resaltados" style="width:100%;" >}}

## Revise los cambios en una versión {#review-changes-in-a-version}

El gráfico de canalización de una versión muestra los cambios desde la versión anterior. Por ejemplo, la Versión 2 muestra los cambios desde la Versión 1. Los componentes en el gráfico están etiquetados según el cambio:

| Etiqueta | Descripción |
|-------|-------------|
| **Added** | El componente es nuevo en esta versión. |
| **Removed** | El componente estaba en la versión anterior pero no está en esta versión. |
| **Modified** | El componente está en ambas versiones, pero su configuración cambió. |
| **Moved**    | El componente está en ambas versiones pero en diferentes posiciones en la configuración. |

### Vea un resumen de cambios {#see-a-summary-of-changes}

El resumen **Since Version N** en la parte superior del gráfico muestra cuántos componentes se agregaron y eliminaron. Para ver la lista completa de cambios:

1. Haga clic en el resumen (por ejemplo, **5 added 4 removed**).
1. Use el menú desplegable **Show** para filtrar la lista por tipo de cambio.
1. Haga clic en un elemento para ver el componente relacionado.

Cada cambio en la lista muestra el nombre del componente, el tipo de componente (fuente, grupo de procesadores, procesador o destino) y si se agregó, eliminó o modificó.

{{< img src="observability_pipelines/version_history/changes_dropdown.png" alt="El menú desplegable de resumen de cambios que enumera las fuentes, los grupos de procesadores y los destinos agregados y eliminados." style="width:60%;" >}}

### Compare la configuración de un componente {#compare-the-configuration-of-a-component}

Para comparar la configuración de un solo componente entre versiones:

1. Haga clic en el icono **</>** en el componente.
1. Haga clic en **Diff** para ver la configuración en la versión anterior junto a la configuración en la versión seleccionada. La comparación resalta las líneas eliminadas en rojo y las líneas agregadas en verde. Haga clic en **JSON** para ver la configuración del componente sin la comparación.

Para un componente agregado, la diferencia muestra la configuración completa como líneas nuevas.

{{< img src="observability_pipelines/version_history/source_diff.png" alt="La diferencia para una fuente HTTP/S Server agregada, con la configuración mostrada como líneas agregadas." style="width:80%;" >}}

Para un componente eliminado, la diferencia muestra la configuración completa como líneas eliminadas.

{{< img src="observability_pipelines/version_history/removed_component_diff.png" alt="La diferencia para un grupo de procesadores Spike Protection eliminado, con la configuración mostrada como líneas eliminadas." style="width:80%;" >}}

Para un componente modificado, la diferencia resalta las líneas que cambiaron.

{{< img src="observability_pipelines/version_history/modified_component_diff.png" alt="La diferencia para un procesador Spike Protection modificado, con el nombre de visualización cambiado resaltado." style="width:80%;" >}}

### Compare la configuración completa de la canalización {#compare-the-full-pipeline-configuration}

Para comparar la configuración completa de una versión con la versión anterior, haga clic en **View Diff**. Se abre una vista lado a lado de la configuración JSON de la canalización, con la versión anterior a la izquierda y la versión seleccionada a la derecha. Las líneas modificadas están resaltadas.

{{< img src="observability_pipelines/version_history/view_diff.png" alt="La ventana View Diff que muestra la configuración JSON de la versión 2 comparada con la versión 1." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines