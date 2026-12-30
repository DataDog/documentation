---
aliases:
- /es/real_user_monitoring/browser/optimizing_performance/recommendations/
description: Obtenga recomendaciones basadas en IA para mejorar el rendimiento, la
  disponibilidad y la confiabilidad del frontend de su aplicación según el análisis
  de datos de RUM y APM.
further_reading:
- link: https://www.datadoghq.com/blog/rum-optimization/
  tag: Blog
  text: 'De los datos a la acción: Optimice Core Web Vitals y más con Datadog RUM'
private: true
title: RUM Recommendations
---
{{< callout url="https://www.datadoghq.com/product-preview/rum-recommendations/" header="¡Únase a la vista previa!">}}
  RUM Recommendations está en versión preliminar.
{{< /callout >}}

## Descripción general {#overview}

RUM Recommendations destaca oportunidades para mejorar la disponibilidad, el rendimiento y la confiabilidad del frontend de su aplicación. Cada vista de su aplicación tiene su propio conjunto de recomendaciones, disponibles desde la [{{< ui >}}Optimization{{< /ui >}}página ][2].

{{< img src="real_user_monitoring/browser/optimizing_performance/rum-recommendations-overview.mp4" alt="Revisión de una recomendación de RUM de Bits AI para analizar una reproducción de sesión y aliviar la frustración del usuario." video="true">}}

Las recomendaciones le permiten:
- **Detectar** un problema, como una solicitud HTTP lenta o un tiempo de carga inicial de página lento
- **Evaluar la prioridad** según la descripción del problema y la cantidad de eventos y usuarios afectados 
- **Corregir** el problema con los cambios de código sugeridos

## Cómo funciona {#how-it-works}

Datadog analiza los datos de RUM y APM para generar recomendaciones para mejorar la disponibilidad, el rendimiento y la estabilidad del frontend de su aplicación. Se calcula un indicador de gravedad para cada recomendación, destacando las áreas de mayor impacto en las que enfocarse. La gravedad de una recomendación se determina por la cantidad de eventos y usuarios afectados.

Una vez que se haya abordado la recomendación, puede marcarla como resuelta. Las recomendaciones se resuelven automáticamente si ya no se detectan tras la implementación de una nueva versión de la aplicación.

## Tipos de recomendación {#recommendation-types}

La siguiente tabla describe los tipos de recomendación de RUM disponibles. Solo se admiten las aplicaciones que tienen instalado Browser SDK y utilizan [RUM Without Limits][1]. 

| Tipo de recomendación | Descripción |
|---------------------|-------------|
| Señal de frustración en un elemento de la página | Los usuarios están haciendo clic en un elemento estático que no produce ninguna acción en la página. |
| Mejorar el tiempo de carga inicial de la página reduciendo el tamaño del bundle | Un bundle de JavaScript grande afecta la carga y el paint inicial de la página. |


[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/rum/optimization