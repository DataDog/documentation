---
description: Aprenda a usar el procesador Reduce para agrupar múltiples eventos de
  registro en un solo registro según los campos especificados y las estrategias de
  combinación.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Procesador Reduce
---
{{< product-availability >}}

## Descripción general {#overview}

El procesador Reduce agrupa múltiples eventos de registro en un solo registro, según los campos especificados y las estrategias de combinación seleccionadas. Los registros se agrupan en intervalos de 10 segundos. Una vez transcurrido el intervalo para el grupo, el registro reducido para ese grupo se envía al siguiente paso en la canalización.

## Configuración {#setup}

Para configurar el procesador Reduce:
1. Defina un {{< ui >}}filter query{{< /ui >}}. Solo se procesan los registros que coinciden con la consulta de filtro especificada. Los registros reducidos y los registros que no coinciden con la consulta de filtro se envían al siguiente paso en la canalización. Consulte [Sintaxis de búsqueda][1] para obtener más información.
2. En la sección {{< ui >}}Group By{{< /ui >}}, ingrese el campo por el cual desea agrupar los registros.
3. Haga clic en {{< ui >}}Add Group by Field{{< /ui >}} para agregar campos adicionales.
4. En la sección {{< ui >}}Merge Strategy{{< /ui >}}:
   - En {{< ui >}}On Field{{< /ui >}}, ingrese el nombre del campo con el que desea combinar los registros.
   - Seleccione la estrategia de combinación en el menú desplegable {{< ui >}}Apply{{< /ui >}}. Esta es la estrategia utilizada para combinar eventos. Consulte la sección [Estrategias de combinación](#merge-strategies) para ver las descripciones de las estrategias disponibles.
   - Haga clic en {{< ui >}}Add Merge Strategy{{< /ui >}} para agregar estrategias adicionales.

### Estrategias de combinación {#merge-strategies}

Estas son las estrategias de combinación disponibles para combinar eventos de registro.


| Nombre           | Descripción                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| Array          | Agrega cada valor a un arreglo.                                                                                    |
| Concat         | Concatena cada valor de cadena, delimitado con un espacio.                                                            |
| Concat newline | Concatena cada valor de cadena, delimitado con una nueva línea.                                                          |
| Concat raw     | Concatena cada valor de cadena, sin un delimitador.                                                               |
| Discard        | Descarta todos los valores excepto el primer valor que se recibió.                                                      |
| Flat unique    | Crea un arreglo plano de todos los valores únicos que se recibieron.                                                 |
| Longest array  | Conserva el arreglo más largo que se recibió.                                                                         |
| Max            | Conserva el valor numérico máximo que se recibió.                                                                 |
| Min            | Conserva el valor numérico mínimo que se recibió.                                                                 |
| Retain         | Descarta todos los valores excepto el último valor que se recibió. Funciona como una forma de fusionar al no conservar \`null\`. |
| Shortest array | Conserva el arreglo más corto que se recibió.                                                                        |
| Sum            | Suma todos los valores numéricos que se recibieron.                                                                        |

### Establezca la ventana de agregación {#set-the-aggregation-window}

Opcionalmente, utilice la variable de entorno `DD_OP_REDUCE_WINDOW_SECS` para establecer cuánto tiempo agrega eventos un procesador Reduce antes de enviar un registro reducido. La variable acepta valores de `1` a `300` segundos. El valor predeterminado es `10` segundos.

La configuración se aplica a cada procesador Reduce en el Worker. Los eventos coincidentes procesados por diferentes Workers no se combinan porque los Workers se ejecutan independientemente entre sí. Por ejemplo, si el evento A debería combinarse con el evento B pero los dos eventos terminan en diferentes Workers, los dos eventos no se combinan. Por lo tanto, aumentar el número de Workers en una canalización puede reducir el número de combinaciones.

Una ventana de agregación más larga permite que el procesador combine eventos que llegan con mayor separación, por lo que se combinan más eventos. Cada procesador Reduce mantiene sus grupos de eventos en la memoria hasta que se cierra la ventana. El uso de memoria aumenta con el tamaño de la ventana, la cantidad de grupos únicos y la cantidad de procesadores Reduce. Si la mayoría de los eventos son únicos, la memoria puede aumentar sustancialmente y el Worker puede quedarse sin memoria.

Una ventana de agregación más corta libera memoria antes, lo que puede ayudar a las canalizaciones de alto rendimiento. Sin embargo, se combinan menos eventos, por lo que se envían más eventos similares a los siguientes procesos.

Aumente la ventana de agregación gradualmente y monitoree el uso de memoria del Worker. Consulte [Métricas de proceso][5] para ver las métricas de memoria del Worker.

**Nota**: La variable de entorno `DD_OP_REDUCE_WINDOW_SECS` requiere la versión 2.25.0 o posterior de Worker.

## Métricas de salud {#health-metrics}

Para [métricas de componentes][2] y [métricas de búfer de procesador][3] emitidas por todos los procesadores, consulte la documentación de [Pipelines Usage Metrics][4].

### Métricas de Reduce {#reduce-metrics}

- Utilice la etiqueta `component_id` para filtrar o agrupar por componentes individuales.
- La etiqueta `component_type` es `reduce` para estas métricas.

`pipelines.stale_events_flushed_total`
: **Descripción**: El número de eventos obsoletos que el procesador ha enviado.
: **Tipo de métrica**: count

[1]: /es/observability_pipelines/search_syntax/logs/
[2]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[3]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[4]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[5]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics