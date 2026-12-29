---
aliases:
- /es/real_user_monitoring/explorer/group/
description: Agrupe y agregue eventos de RUM por campos para analizar patrones, medir
  el rendimiento y obtener información sobre el comportamiento del usuario.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
title: Agrupar eventos de RUM
---
## Descripción general {#overview}

Los eventos de Real User Monitoring (RUM) son valiosos tanto individual como colectivamente. La consulta de búsqueda contiene información para agregar un subconjunto de eventos. 

{{< img src="real_user_monitoring/explorer/group_into_fields-2.png" alt="Sección de agrupación en campos de la consulta de búsqueda" style="width:100%;" >}}

Su selección de campos para agrupar, agregar y medir sus eventos se conserva a medida que cambia entre tipos de visualización.

## Agregar por campos {#aggregate-by-fields}

Todos los eventos de RUM que coinciden con su consulta de filtro se agregan en grupos según el valor de una o varias facetas de evento. Puede extraer las siguientes medidas además de los agregados:

- Conteo de eventos por grupo

  {{< img src="real_user_monitoring/explorer/group-count-of-events.png" alt="Agrupar por conteo de eventos" style="width:90%;" >}}

- Conteo de valores codificados únicos de una faceta por grupo

  {{< img src="real_user_monitoring/explorer/group-unique-count-coded-values-2.png" alt="Agrupar por conteo de valores codificados únicos" style="width:90%;" >}}

- Operaciones estadísticas (como mínimo, máximo, promedio y percentiles) sobre los valores numéricos de una faceta por grupo

  {{< img src="real_user_monitoring/explorer/group-statistical-operations-2.png" alt="Agrupar en campos usando operaciones estadísticas" style="width:90%;" >}}

Los eventos individuales con múltiples valores para una sola faceta pertenecen a ese número de agregados. Por ejemplo, un evento de RUM con los atributos `country:france` y `browser:chrome` se cuenta una vez en el agregado `country:france` y una vez en el agregado `browser:chrome`.

La agregación {{< ui >}}Group into fields{{< /ui >}} admite una dimensión para la visualización de [lista principal][1] y hasta tres dimensiones para las visualizaciones de [series temporales][2], [lista][3] y [tabla][4]. Cuando hay múltiples dimensiones, los valores principales se determinan según la primera dimensión, luego la segunda dimensión dentro de los valores principales de la primera dimensión, luego la tercera dimensión dentro de los valores principales de la segunda dimensión, y así sucesivamente.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize#top-list
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize#lists
[4]: /es/real_user_monitoring/investigate_problems/explore_retained_data/visualize#nested-tables