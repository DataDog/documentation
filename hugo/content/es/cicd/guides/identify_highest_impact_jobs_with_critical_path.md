---
aliases:
- /es/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
description: Aprenda a identificar los trabajos de CI que se encuentran en la ruta
  crítica para mejorar la duración de sus canalizaciones de CI.
further_reading:
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: Documentación
  text: Aprenda a buscar y administrar las ejecuciones de sus canalizaciones
- link: continuous_integration/search/#highlight-critical-path
  tag: Documentación
  text: Resalte la ruta crítica en la ejecución de su canalización
title: Identifique trabajos de CI en la ruta crítica para reducir la duración de la
  canalización
---
## Descripción general {#overview}

Esta guía explica cómo identificar los trabajos de CI que se encuentran en la ruta crítica para ayudarle a determinar qué trabajos priorizar para reducir la duración total de las canalizaciones de CI.

### Comprender la ruta crítica en una canalización de CI {#understanding-the-critical-path-in-a-ci-pipeline}

La ruta crítica de una ejecución de una canalización de CI es la secuencia más larga de trabajos de CI que determina la duración total de esa ejecución de la canalización. Esencialmente, es la ruta a través del gráfico de dependencias de los trabajos de CI que toma más tiempo en completarse. Para reducir la duración total de la ejecución de una canalización de CI, necesita acortar la duración de los trabajos de CI a lo largo de esta ruta crítica.

{{< img src="continuous_integration/critical_path_highlight_pipeline.png" alt="Resaltado de trabajos en la ruta crítica durante la ejecución de una canalización." width="90%">}}

Observar la duración del trabajo puede no ser suficiente. Los trabajos de CI normalmente se ejecutan en paralelo con otros trabajos, lo que significa que la reducción del tiempo de ejecución de la canalización está determinada por la reducción del **tiempo exclusivo** del trabajo de CI.

El tiempo exclusivo de un trabajo en la ruta crítica representa la cantidad de tiempo que el runner de CI ha dedicado a ejecutar un trabajo específico, excluyendo el tiempo de ejecución de otros trabajos que se estaban ejecutando en paralelo.

{{< img src="continuous_integration/critical_path_highlight_pipeline_exclusive_time.png" alt="Resalte el tiempo exclusivo de los trabajos en la ruta crítica durante la ejecución de una canalización." width="90%">}}

Si un trabajo de CI `job1` está en la ruta crítica con una duración de 100 ms y se ejecuta en paralelo con un trabajo de CI `job2`, que tiene una duración de 80 ms, el tiempo exclusivo de `job1` en la ruta crítica es de 20 ms. Esto significa que reducir la duración del `job1` en más de 20 ms solo disminuiría la duración total de la canalización en 20 ms.

## Identifique los trabajos de CI clave para mejorar su canalización de CI {#identify-the-key-ci-jobs-to-improve-your-ci-pipeline}

### Uso de la faceta {#using-the-facet}

Puede usar la faceta `@ci.on_critical_path` o `@ci.critical_path.exclusive_time` para identificar qué trabajos de CI están en la ruta crítica de sus canalizaciones de CI. Al usar esas facetas, puede crear paneles y notebooks personalizados según sus necesidades.

{{< img src="continuous_integration/critical_path_facets.png" alt="Filtrar usando facetas de ruta crítica" width="90%">}}

Tenga en cuenta que estas facetas solo están disponibles usando el `ci_level:job` en sus consultas.

### Uso de la plantilla de Dashboard {#using-the-dashboard-template}

También puede importar la plantilla de panel [CI Visibility - Critical Path][1]:
- Abra la plantilla de panel [civisibility-critical-path-dashboard.json][1] y copie el contenido en el portapapeles.
- Cree un [New Dashboard][2] en Datadog.
- Pegue el contenido copiado en el nuevo panel.
- Guarde el panel.

{{< img src="continuous_integration/critical_path_dashboard.png" alt="Panel de ruta crítica para CI Visibility" width="90%">}}

#### Terminología {#terminology}

| Columna                                | Descripción                                                                                                                                                      |
|---------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Tiempo exclusivo total en la ruta crítica | Suma de todo el tiempo exclusivo del trabajo. Estima el ahorro de tiempo potencial para las canalizaciones involucradas.                                      |
| Tiempo exclusivo promedio en la ruta crítica   | Tiempo exclusivo promedio de un trabajo en particular en la ruta crítica. Esto mide la reducción potencial de la duración de una canalización si el trabajo reduce su tiempo exclusivo. |
| Tasa en la ruta crítica                 | Mide con qué frecuencia un trabajo se encuentra en la ruta crítica.                                                                                                                |

##### Ejemplo {#example}

En la imagen anterior, podemos observar que un trabajo de CI llamado `metrics` es un candidato potencial para mejorar, ya que su tiempo exclusivo total es el más alto. El tiempo exclusivo promedio es de alrededor de 21 minutos, lo que significa que hay margen de mejora de hasta 21 minutos para este trabajo de CI. 

Dado que sabemos que este trabajo de CI se encuentra en la ruta crítica el 43.5% del tiempo, podríamos reducir la duración promedio de la canalización hasta en 21 minutos para el 43.5% de las ejecuciones de la canalización.

{{< img src="continuous_integration/critical_path_dashboard_outlier_job_highlighted.png" alt="Trabajo de CI que podría reducir su tiempo exclusivo." width="90%">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/resources/json/civisibility-critical-path-dashboard.json
[2]: /es/dashboards/
[3]: /es/continuous_integration/pipelines/gitlab/?tab=gitlabcom
[4]: /es/continuous_integration/search/#highlight-critical-path