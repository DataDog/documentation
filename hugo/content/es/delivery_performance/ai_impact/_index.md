---
aliases:
- /es/dora_metrics/ai-impact/
- /es/dora_metrics/ai_impact/
description: Mida el impacto de los agentes de codificación y agentes de revisión
  de IA en el rendimiento de su entrega de software.
further_reading:
- link: /delivery_performance/ai_impact/setup
  tag: Documentación
  text: Configure AI Impact
- link: /delivery_performance/dora_metrics/
  tag: Documentación
  text: Obtenga información sobre DORA Metrics
- link: /delivery_performance/dora_metrics/setup/
  tag: Documentación
  text: Configure DORA Metrics.
- link: /delivery_performance/dora_metrics/calculation/
  tag: Documentación
  text: Aprenda cómo se calculan las DORA Metrics
- link: https://www.datadoghq.com/blog/devex-measurement-pitfalls-ai-era/
  tag: Blog
  text: 5 errores que debe evitar al medir la experiencia del desarrollador en la
    era de la IA
- link: https://www.datadoghq.com/blog/ai-impact/
  tag: Blog
  text: Mida el impacto real de las herramientas de codificación de IA en la entrega
    de software con Datadog AI Impact
- link: https://www.datadoghq.com/blog/how-to-measure-developer-experience-in-the-ai-era/
  tag: Blog
  text: Cómo medir la experiencia del desarrollador en la era de la IA
title: Impacto de la IA
---
{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
AI Impact está disponible para todos los clientes de Datadog en versión preliminar.
{{< /callout >}}

AI Impact mide cómo las herramientas de codificación de IA afectan el rendimiento de su entrega de software. Los líderes de ingeniería pueden comparar los resultados del trabajo que involucra herramientas de IA con otros trabajos, y comparar las herramientas entre sí para guiar las decisiones de adopción y estandarización. Desglose el impacto por repositorio, equipo, servicio y más.

<div class="alert alert-info">AI Impact muestra correlación, no causalidad. Una diferencia en los resultados entre el trabajo que involucra herramientas de IA y otro trabajo no prueba que una herramienta de IA haya causado la diferencia.</div>

## Primeros pasos {#getting-started}

Datadog detecta automáticamente cierta actividad de IA después de configurar [DORA Metrics][1] con datos de despliegue, confirmación y solicitudes de extracción. Las herramientas de IA pueden identificarse a través de firmas de coautoría, comentarios de revisión y otra información de autor en las confirmaciones que comúnmente indican la participación de la IA. Para capturar de manera más completa la actividad de IA en su organización, consulte [Set Up AI Impact][2] para configurar fuentes y reglas de mapeo que identifiquen sus herramientas de IA específicas y sus contribuciones.

## Agentes de codificación {#coding-agents}

La vista {{< ui >}}Coding Agents{{< /ui >}} cubre los asistentes de codificación, que ayudan a un desarrollador a escribir código, y los agentes autónomos, que crean solicitudes de extracción (PR) por su cuenta. Muestra qué tan ampliamente se adopta cada herramienta y compara el impacto de las herramientas en sus resultados de entrega. Las mismas métricas de impacto se aplican tanto a los asistentes de codificación como a los agentes autónomos. Agrupe los resultados por una dimensión como herramientas de IA, LLMs, equipos o repositorios.

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="Vista de agentes de codificación que muestra el impacto de los asistentes de codificación y los agentes autónomos" >}}

### Métricas de impacto para agentes de codificación {#impact-metrics-for-coding-agents}

Las métricas de impacto comparan las solicitudes de extracción, los despliegues y los autores asociados con el uso de IA con los que no lo están.

| Métrica | Definición |
|--------|------------|
| PR asistidas por IA | PR que contienen al menos una confirmación asistida por IA, divididas por el total de PR. |
| Rendimiento de PR | Número de PR implementadas por usuario por día para autores asistidos por IA en comparación con autores no asistidos. |
| Tiempo de ciclo de la solicitud de extracción | Tiempo mediano hasta la integración de las solicitudes de extracción asistidas por IA en comparación con las no asistidas. El reloj comienza con el primer commit de la solicitud de extracción o cuando esta se creó, lo que ocurra primero. |
| Tasa de fallos en cambios | Tasa de fallos ponderada por la proporción de confirmaciones asistidas por IA en cada despliegue, en comparación con la tasa ponderada para confirmaciones no asistidas. Por ejemplo, si una implementación fallida tiene 3 de 10 confirmaciones asistidas por IA, solo el 30% de ese fallo se atribuye a la IA. |
| Tiempo de recuperación | Tiempo mediano de recuperación de los despliegues fallidos que contienen commits asistidos por IA en comparación con los despliegues que no los contienen. |
| Tamaño de la solicitud de extracción (solo GitHub) | Promedio de líneas modificadas por solicitud de extracción asistida por IA en comparación con las no asistidas. |
| Tasa de fallos de CI | Porcentaje de trabajos de CI que fallan para las solicitudes de extracción asistidas por IA en comparación con las no asistidas. Requiere CI Visibility. |
| Tiempo con CI en estado de fallo | Tiempo total durante el cual CI permaneció en estado de fallo a lo largo de los commits de las solicitudes de extracción asistidas por IA en comparación con las no asistidas. Requiere CI Visibility. |
| Tasa de nuevas pruebas inestables | Porcentaje de solicitudes de extracción asistidas por IA que introducen al menos una nueva prueba inestable en comparación con las solicitudes de extracción no asistidas. Requiere Test Optimization. |
| Cobertura de parches | Porcentaje mediano de líneas modificadas cubiertas por pruebas en solicitudes de extracción asistidas por IA en comparación con las solicitudes de extracción no asistidas. Requiere Code Coverage. |

Para los campos que determinan el tamaño de la solicitud de extracción, la CI y las métricas de cobertura, consulte [Datos recopilados][4].

<div class="alert alert-info">La tasa de fallos en cambios solo incluye las implementaciones vinculadas a cambios en el código. Las implementaciones únicamente de configuración o de infraestructura se excluyen para ayudar a que la comparación refleje el impacto de la IA en los fallos relacionados con el código. Esto difiere de la Tasa de Fallos de Cambios de DORA estándar, que cuenta todos los tipos de implementaciones.</div>

<div class="alert alert-info">Solo para GitHub, las métricas a nivel de PR excluyen los PR cuyas confirmaciones son totalmente creadas por bots. Esto mantiene la actividad automatizada fuera de la línea base sin IA.</div>

### Cómo funciona la detección para agentes de codificación {#how-detection-works-for-coding-agents}

Datadog detecta cierta actividad de IA automáticamente después de configurar [DORA Metrics][1]. Las fuentes incluyen patrones de coautoría en metadatos de confirmación, integraciones de proveedores, etiquetas de solicitudes de extracción, reglas de mapeo y datos que usted mismo envía. Para obtener detalles sobre cómo Datadog detecta asistentes de codificación y agentes autónomos, consulte [Cómo funciona la detección de IA][3].

## Agentes de revisión {#review-agents}

La vista {{< ui >}}Review Agents{{< /ui >}} cubre los agentes de revisión, los cuales revisan solicitudes de extracción. Úsela para ver qué agentes brindan comentarios útiles, para que pueda decidir cuáles conservar o implementar de manera más amplia. Compare con qué frecuencia los desarrolladores abordan los hallazgos de cada agente, cómo se relacionan sus revisiones con la tasa de fallos en cambios y cuánto esfuerzo de revisión humana queda.

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="Vista de agentes de revisión que muestra el impacto de los agentes de revisión en las solicitudes de extracción" style="width:100%;" >}}

### Métricas de impacto para agentes de revisión {#impact-metrics-for-review-agents}

Las métricas de impacto comparan las solicitudes de extracción revisadas por agentes de revisión con las solicitudes de extracción que no son revisadas por agentes. Algunas métricas dependen de datos disponibles solo en GitHub, mientras que otras están disponibles para todos los proveedores de Git compatibles.

| Métrica | Definición | Disponibilidad |
|--------|------------|--------------|
| Solicitudes de extracción revisadas por agentes | El número y porcentaje de solicitudes de extracción que revisa un agente de revisión. | Todos los proveedores |
| Solicitudes de extracción con hallazgos | El número y porcentaje de solicitudes de extracción revisadas en las que el agente dejó al menos un hallazgo. | Solo GitHub |
| Hallazgos abordados | El número y porcentaje de cambios sugeridos por un agente que los desarrolladores abordan. Una sugerencia cuenta como abordada cuando el código al que apunta cambia posteriormente, lo que hace que GitHub la marque como **Outdated**. | Solo GitHub |
| Tasa de fallos en cambios | La tasa de fallos en cambios de las solicitudes de extracción revisadas por agentes de revisión en comparación con las solicitudes de extracción sin agentes de revisión. | Todos los proveedores |
| Comentarios de los revisores | El número promedio de comentarios que los revisores humanos dejan en las solicitudes de extracción revisadas por agentes de revisión, en comparación con las solicitudes de extracción sin agentes de revisión. | Solo GitHub |
| Tiempo de revisión | La mediana del tiempo desde que una solicitud de extracción se marca como lista para revisión hasta que se aprueba, en comparación con las solicitudes de extracción sin agentes de revisión. | Todos los proveedores |

### Cómo funciona la detección de agentes de revisión {#how-detection-works-for-review-agents}

Datadog detecta automáticamente los agentes de revisión comunes. En GitHub, una solicitud de extracción cuenta como revisada cuando un agente de revisión deja una reacción de pulgar hacia arriba en la solicitud de extracción o en un comentario de revisión, o deja un comentario de revisión. En otros proveedores de Git compatibles, el agente debe dejar un comentario de revisión. Para realizar un seguimiento de un agente de revisión personalizado, defina una regla de mapeo que coincida con el nombre de usuario del autor de sus comentarios de revisión o reacciones de GitHub. Consulte [Configurar agentes de revisión][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/delivery_performance/dora_metrics/setup/
[2]: /es/delivery_performance/ai_impact/setup/
[3]: /es/delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /es/delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /es/delivery_performance/ai_impact/setup/#set-up-review-agents