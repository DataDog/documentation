---
description: Coloque datos en tiempo real de Datadog en una imagen cargada, como un
  plano de planta o un diagrama de proceso, para mostrar el estado de cada entidad
  en su ubicación.
further_reading:
- link: /dashboards/guide/graphing_json/
  tag: Documentación
  text: Creación de tableros mediante JSON
- link: /dashboards/widgets/geomap/
  tag: Documentación
  text: Widget de mapa geográfico
- link: /dashboards/querying/
  tag: Documentación
  text: Consulta
- link: /dashboards/guide/context-links/
  tag: Documentación
  text: Enlaces de contexto
- link: /notebooks/
  tag: Documentación
  text: Notebooks
title: Widget de mapa de imagen
widget_type: image_map
---
El widget de mapa de imagen coloca datos en tiempo real de Datadog en una imagen que usted carga, como un plano de planta, un diagrama de rack, un diseño de fábrica o un diagrama de proceso. Cada punto en la imagen representa una entidad, como un dispositivo, un área de producción o un paso en un proceso de negocio. El color del punto muestra el estado de esa entidad. Utilice el widget de mapa de imagen para:
- Monitoree el estado de los dispositivos de red, como puntos de acceso, conmutadores y firewalls, en sus ubicaciones en un plano de planta de oficina.
- Vea qué máquinas o áreas de producción en una planta de fábrica necesitan atención.
- Realice un seguimiento del estado de cada paso en un proceso de negocio o flujo de aplicación.
- Muestre el estado general del sistema en un centro de comando o en un panel de TV.

{{< img src="dashboards/widgets/image_map/image_map_overview.mp4" alt="Widget de mapa de imagen que muestra puntos de estado coloreados en un plano de planta." video=true >}}

## Configuración {#setup}

Para configurar un widget de mapa de imagen, configure su imagen y datos, y luego coloque puntos en la imagen.

### Configuración {#configuration}

1. Cargue una imagen. Los formatos admitidos son PNG, JPEG (`.jpg` o `.jpeg`) y GIF.
2. Elija los datos para graficar. Cada grupo en los resultados de la consulta se convierte en un punto que puede colocar en la imagen.

   | Fuente de datos | Notas |
   | ----------- | ----- |
   | Agent Observability | Grafique datos de sus aplicaciones y agentes de LLM, como el recuento de errores o la latencia de cada aplicación. Consulte la [documentación de Agent Observability][3] para configurar una consulta. |
   | Métricas de APM | Grafique métricas de traza, como el recuento de solicitudes, la tasa de errores o la latencia, de cada servicio o recurso. Consulte la [documentación de métricas de APM][1] para configurar una consulta. |
   | Tramos de APM | Grafique los valores calculados a partir de tramos indexados, como el recuento de errores o la duración de cada servicio. Consulte la [documentación de sintaxis de consultas de Trace Explorer][2] para configurar una consulta de tramos. |
   | Audit Trail | Grafique la actividad de los eventos de Audit Trail, como la cantidad de acciones de cada usuario o recurso. Consulte la [documentación de búsqueda de registros][4] para configurar una consulta. |
   | CI Pipelines | Grafique los resultados de las canalizaciones de CI, como el recuento de fallas o la duración de cada canalización. Consulte la [documentación de sintaxis de búsqueda de CI Visibility][5] para configurar una consulta. |
   | Pruebas de CI | Grafique los resultados de las pruebas, como el recuento de fallas o la duración de cada servicio de pruebas. Consulte la [documentación de sintaxis de búsqueda de Test Optimization][6] para configurar una consulta. |
   | Consultas de base de datos | Grafique el rendimiento de las consultas de Database Monitoring, como la latencia o el recuento de ejecuciones de cada servidor de base de datos. Consulte la [documentación de Database Monitoring][7] para configurar una consulta. |
   | Eventos | Grafique eventos de Datadog, como implementaciones o alertas, para cada fuente o etiqueta. Consulte la [documentación de búsqueda de eventos][8] para configurar una consulta de eventos. |
   | Registros | Grafique recuentos de registros o valores de atributos de registros, como la cantidad de registros de error de cada servidor. Consulte la [documentación de búsqueda de registros][4] para configurar una consulta de eventos de registro. |
   | Métricas | Grafique cualquier métrica, como el uso de CPU o memoria, para cada servidor o dispositivo. Consulte la [documentación de consultas][9] para configurar una consulta de métricas. |
   | NetFlow | Grafique datos de flujo de red, como el volumen de tráfico para cada dispositivo o interfaz. Consulte la [documentación de NetFlow Monitoring][10] para configurar una consulta. |
   | Product Analytics | Grafique la actividad del usuario, como sesiones o acciones para cada página o función. Consulte la [documentación de Product Analytics][11] para configurar una consulta. |
   | RUM | Grafique datos de usuarios móviles y de navegador, como sesiones, errores o tiempo de carga para cada vista o país. Consulte la [documentación de RUM][12] para configurar una consulta de RUM. |
   | Ejecuciones sintéticas | Grafique los resultados de las pruebas Synthetic, como la tasa de aprobación o el tiempo de respuesta para cada prueba o ubicación. Consulte la [documentación de resultados de Synthetic Monitoring][13] para configurar una consulta. |

   **Nota**: Para mostrar más de un valor por cada punto, agregue más consultas con el mismo group by. Puede combinar consultas con fórmulas.
3. En {{< ui >}}Select the column used to color elements{{< /ui >}}, elija la consulta o fórmula que establece el color y el valor mostrado de cada punto. Puede elegir cualquier consulta o fórmula numérica visible. De forma predeterminada, el widget utiliza la primera columna. Si elimina u oculta la columna seleccionada, el widget utiliza la primera columna numérica visible.
4. Coloque cada punto en la imagen. Consulte la sección [Colocar puntos en la imagen](#place-points-on-the-image).
5. (Opcional) En {{< ui >}}Visual formatting rules{{< /ui >}}, agregue reglas para colorear los puntos según su valor.
6. Ingrese un título para el widget.

### Colocar puntos en la imagen {#place-points-on-the-image}

Después de definir una consulta, el editor enumera una fila para cada grupo de resultados. Cada fila es un punto que puede colocar en la imagen. La lista organiza las filas en pestañas:

- {{< ui >}}All Available Data{{< /ui >}}: Todas las filas que devuelve la consulta.
- {{< ui >}}Placed{{< /ui >}}: Filas que están en la imagen.
- {{< ui >}}Not Placed{{< /ui >}}: Filas que aún no están en la imagen. Estas filas no aparecen en el widget.
- {{< ui >}}Unresolved{{< /ui >}}: Puntos colocados que no coinciden con ningún resultado de consulta. Esta pestaña aparece cuando al menos un punto no está resuelto. Consulte [Gestionar puntos no resueltos](#handle-unresolved-points).

Para colocar puntos en la imagen:

1. Busque la fila que desea colocar. Puede buscar en la lista y arrastrar filas desde cualquier pestaña excepto {{< ui >}}Unresolved{{< /ui >}}.
2. Arrastre la fila a la imagen en la ubicación de la entidad, como la posición del dispositivo en un plano de planta.
3. Repita el proceso para cada punto que desee mostrar.

Para mover un punto, arrástrelo a una nueva posición en la imagen. Puede mover tanto los puntos colocados como los no resueltos.

### Eliminar puntos {#remove-points}

Para eliminar un punto, realice una de las siguientes acciones:

- En la imagen, haga clic en el punto y haga clic en {{< ui >}}Remove{{< /ui >}}. También puede seleccionar el punto y presionar <kbd>Delete</kbd> o <kbd>Backspace</kbd>.
- En la lista de puntos, coloque el cursor sobre la fila del punto y haga clic en {{< ui >}}Remove{{< /ui >}}. Si colocó el punto más de una vez, haga clic en {{< ui >}}Remove N{{< /ui >}} para eliminar todas las ubicaciones.

Para eliminar todos los puntos en la pestaña {{< ui >}}Placed{{< /ui >}} o {{< ui >}}Unresolved{{< /ui >}}, haga clic en {{< ui >}}Remove all{{< /ui >}}.

### Gestionar puntos no resueltos {#handle-unresolved-points}

Cada punto colocado se guarda con las etiquetas de su grupo de resultados. Un punto se vuelve no resuelto cuando ningún resultado de consulta coincide con todas esas etiquetas. Esto puede ocurrir cuando:

- Usted edita la consulta o cambia el nombre de un valor de etiqueta.
- Un servidor deja de enviar datos.
- El rango de tiempo seleccionado no tiene datos para el grupo.
- Usted cambia el criterio de agrupación. Los puntos coinciden según su conjunto completo de etiquetas, por lo que cambiar el criterio de agrupación hace que todos los puntos existentes queden sin resolver.

Los puntos no resueltos permanecen en el widget, en gris y en sus posiciones guardadas, sin valor. Cuando regresa un resultado coincidente, el punto recupera su color y valor en la misma posición y vuelve a la pestaña {{< ui >}}Placed{{< /ui >}}.

La forma de manejar un punto no resuelto depende de la causa:

- **Falta temporal de datos o edición accidental**: deje el punto en su lugar o deshaga el cambio en la consulta. El punto se recupera automáticamente. Eliminar un punto no resuelto borra permanentemente su posición guardada.
- **Cambio permanente, como un cambio de nombre en el valor de una etiqueta**: el nuevo valor de la etiqueta aparece como un punto aparte en la pestaña {{< ui >}}Not Placed{{< /ui >}} y no puede reasignarle el punto existente. Coloque el nuevo punto y luego [elimine](#remove-points) el que no está resuelto. Si el cambio afecta a muchos puntos o widgets, actualice en su lugar el `row_tags` de cada punto en el [JSON del widget](#widget-json).

## Opciones de formato {#formatting-options}

Utilice las siguientes opciones para personalizar cómo se ven los puntos en el widget.

### Reglas de formato visual {#visual-formatting-rules}

Personalice el color de los puntos en su widget Image Map con reglas condicionales. Por ejemplo, defina umbrales que cambien el color de los puntos a verde, amarillo o rojo para mostrar el estado. Las reglas evalúan la columna seleccionada en {{< ui >}}Select the column used to color elements{{< /ui >}}.

### Etiquetas de punto {#point-labels}

Cada punto colocado muestra una etiqueta y el valor que determina su color. La etiqueta utiliza solo el primer valor de agrupación. Pase el cursor sobre un punto para ver todos sus valores de agrupación.

## JSON del widget {#widget-json}

Puede editar el JSON del widget Image Map para cambiar configuraciones que no están disponibles en el editor o para actualizar muchos puntos a la vez.

### Campos del widget {#widget-fields}

Los siguientes campos se aplican a todo el widget:

<table>
  <thead>
    <tr>
      <th style="width:35%">Campo</th>
      <th style="width:65%">Descripción</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>background_url</code></td>
      <td>La URL de la imagen sobre la cual se colocan los puntos.</td>
    </tr>
    <tr>
      <td><code>background_url_dark_theme</code></td>
      <td>(Opcional) La URL de una imagen para mostrar en lugar de <code>background_url</code> cuando Datadog usa el tema oscuro.</td>
    </tr>
  </tbody>
</table>

### Campos de punto {#point-fields}

Cada punto colocado es una entrada en `requests[].elements[]` con los siguientes campos:

<table>
  <thead>
    <tr>
      <th style="width:20%">Campo</th>
      <th style="width:80%">Descripción</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>type</code></td>
      <td>La forma del punto. El único valor admitido es <code>circle</code>.</td>
    </tr>
    <tr>
      <td><code>cx</code>, <code>cy</code></td>
      <td>La posición del centro del punto, en píxeles de la imagen original.</td>
    </tr>
    <tr>
      <td><code>r</code></td>
      <td>El radio del punto, en píxeles de la imagen original. El radio se ajusta proporcionalmente al tamaño de la imagen mostrada. El editor no tiene una configuración para el radio.</td>
    </tr>
    <tr>
      <td><code>row_tags</code></td>
      <td>Las etiquetas del grupo de resultados que representa el punto, como un mapa de claves de etiqueta a listas de valores. Edite este campo para reasignar un punto a un grupo diferente, por ejemplo, después de que se cambie el nombre de un valor de etiqueta.</td>
    </tr>
  </tbody>
</table>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/metrics/
[2]: /es/tracing/trace_explorer/query_syntax/
[3]: /es/llm_observability/
[4]: /es/logs/explorer/search_syntax/
[5]: /es/continuous_integration/explorer/search_syntax/
[6]: /es/tests/explorer/search_syntax/
[7]: /es/database_monitoring/
[8]: /es/events/explorer/searching/
[9]: /es/dashboards/querying/
[10]: /es/network_monitoring/netflow/
[11]: /es/product_analytics/
[12]: /es/real_user_monitoring/explorer/search_syntax/
[13]: /es/synthetics/explore/results_explorer/