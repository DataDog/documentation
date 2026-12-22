---
aliases:
- /es/continuous_integration/explorer/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
description: Aprenda a buscar y filtrar sus ejecuciones de canalización en CI Visibility
  Explorer.
further_reading:
- link: /continuous_integration/pipelines/
  tag: Documentación
  text: Explore los datos de la canalización para resolver problemas de compilación
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: Blog
  text: Configure alertas de canalización con monitores de CI de Datadog
title: Continuous Integration Visibility Explorer
---
## Descripción general {#overview}

CI Visibility Explorer le permite [buscar y filtrar](#search-and-filter), [visualizar](#visualize) y [exportar](#export) ejecuciones de canalización en múltiples niveles usando cualquier etiqueta.

Navegue a [{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][5] para ver los resultados de ejecución de su canalización de CI en los siguientes niveles: {{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}}, {{< ui >}}Step{{< /ui >}} y {{< ui >}}Command{{< /ui >}}.

{{< img src="/continuous_integration/pipeline_executions.png" text="CI Pipeline Executions page" style="width:100%" >}}

## Facetas de CI predeterminadas {#default-ci-facets}

El panel {{< ui >}}CI{{< /ui >}} a la izquierda enumera las facetas predeterminadas que puede usar para buscar sus ejecuciones de canalización.

| Faceta | Descripción |
|---|---|
| Estado de CI | El estado de la ejecución de CI: `Success`, `Failure` o `Canceled`. |
| Instancia de CI | El nombre de la instancia del proveedor de CI. |
| Duración | La cantidad de tiempo que tarda en ejecutarse la canalización. |
| ID de la canalización | El ID de la canalización. |
| Proveedor de CI | El nombre del proveedor de CI. |
| Etiquetas de nodo | Las etiquetas del nodo. |
| Nombre del nodo | El nombre del nodo. |
| Canalización parcial | Se refiere a las ejecuciones de canalización de CI que incluyen reintentos, aprobaciones manuales u otras secuencias incompletas. |
| Reintento parcial | Indica si la ejecución de CI fue un reintento de una ejecución anterior. |
| Activado manualmente | Indica si la ejecución de CI fue activada manualmente. |
| Parámetros | Los parámetros definidos por el usuario cuando se activa una canalización o un trabajo. |
| Número de canalización | El número de la canalización. |
| URL de la canalización | La URL de la canalización. |
| Tiempo en cola | La duración total que un trabajo o tarea pasó esperando en la cola de CI antes de su ejecución. |
| Despliegue | El entorno de GitLab desplegado con una canalización de CI. |
| Acción de despliegue | La acción realizada dentro del entorno desplegado de GitLab. |
| Nombre del comando | El identificador definido por el usuario para un comando específico dentro de la canalización de CI. |
| Comando | La línea de comandos que se ejecutó para generar el span de pipeline personalizado. |
| Canalización descendente | Indica si esta canalización es descendente de otra canalización. |
| ID de canalización ascendente | Identificador de la ejecución de la canalización que precede y activa la canalización actual. |
| Nombre del paso | El nombre asignado a un paso específico dentro de una canalización de CI. |
| Dominio de error | El tipo de error para una ejecución de CI, como proveedor, usuario o desconocido. |
| Tiempo de ejecución | La duración total empleada en ejecutar la canalización de CI. |
| Tiempo de espera | El tiempo total empleado esperando la aprobación manual dentro de una ejecución de CI. |
| Es un despliegue | Indica si un trabajo dentro de la canalización inició un despliegue. |
| Contiene un despliegue | Indica si la canalización incluye algún trabajo que active un despliegue. |
| En la ruta crítica | Indica si el trabajo está en la ruta crítica de la ejecución de la canalización de CI. |

Para obtener más información sobre las facetas comunes que puede usar como parte de su consulta de búsqueda en CI Visibility Explorer, consulte [Facetas de ejecución de canalización][3]. 

## Detalles y trazas de las ejecuciones de canalización {#pipeline-executions-details-and-traces}

Puede ver datos agregados sobre las ejecuciones de canalizaciones durante el período de tiempo seleccionado. Utilice el campo de búsqueda y las facetas para limitar la lista a las ejecuciones que desea investigar. Cambie la lista para mostrar canalizaciones, etapas o trabajos usando los botones en la parte superior.

A continuación se muestran tres gráficos que visualizan las duraciones de sus canalizaciones más activas, sus canalizaciones fallidas a lo largo del tiempo y las ejecuciones de sus canalizaciones con una opción para alternar a la duración acumulada, respectivamente. Estos gráficos están limitados al nivel elegido en la parte superior izquierda ({{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}} y más).

{{< img src="ci/pipeline_explorer_trends.png" alt="Gráficos de tendencias de la vista del explorador para duración, ejecuciones con errores y ejecuciones" style="width:100%;">}}

Cada ejecución de canalización se reporta como una traza, que incluye información de la etapa y el trabajo. Acceda a las trazas de ejecución individuales de canalizaciones, etapas y trabajos haciendo clic en una ejecución de la lista (de manera similar a como se accede a una ejecución de canalización desde la vista Pipeline Details).

Los datos de las canalizaciones de CI están disponibles en [paneles][6] y [cuadernos][7], lo que permite a los equipos de ingeniería de compilación personalizar su comunicación sobre el trabajo de alta prioridad y las tendencias de CI a lo largo del tiempo.

## Buscar y filtrar {#search-and-filter}

Puede restringir, ampliar o cambiar su enfoque en un subconjunto de ejecuciones de canalizaciones haciendo clic en las facetas a la izquierda o escribiendo una consulta personalizada en la barra de búsqueda. Cuando selecciona y deselecciona facetas, la barra de búsqueda refleja automáticamente sus cambios. De manera similar, puede modificar la consulta de la barra de búsqueda o escribir una consulta desde cero en la barra de búsqueda para seleccionar y deseleccionar las facetas a la izquierda.

- Para aprender a buscar canalizaciones, consulte [Buscar y administrar][1].
- Para aprender a crear consultas, consulte [Sintaxis de búsqueda][2].

## Analice {#analyze}

Agrupe las ejecuciones de canalizaciones consultadas en entidades de nivel superior como campos, patrones y transacciones para derivar o consolidar información. Al usar [facetas][3], que no necesita crear para buscar atributos, puede realizar las siguientes acciones:

- Busque y haga un seguimiento del progreso de las pruebas que se ejecutan en una canalización de CI/CD.
- Investigue cada ejecución de trabajo de CI/CD para identificar y solucionar problemas en las ejecuciones de pruebas fallidas.

## Visualice {#visualize}

Seleccione un tipo de visualización para visualizar los resultados de sus filtros y agregaciones, y comprender mejor sus ejecuciones de canalizaciones. Por ejemplo, puede ver sus ejecuciones de canalizaciones en una lista para organizar los datos de sus canalizaciones en columnas, o en un [gráfico de series temporales][8] para medir los datos de sus canalizaciones a lo largo del tiempo.

## Exportar {#export}

[Exporte su vista][4] en CI Visibility Explorer para reutilizarla más tarde o en diferentes contextos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/continuous_integration/search
[2]: /es/continuous_integration/explorer/search_syntax
[3]: /es/continuous_integration/explorer/facets
[4]: /es/continuous_integration/explorer/saved_views
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://app.datadoghq.com/dashboard/lists
[7]: https://app.datadoghq.com/notebook/list
[8]: https://app.datadoghq.com/ci/pipeline-executions?viz=timeseries