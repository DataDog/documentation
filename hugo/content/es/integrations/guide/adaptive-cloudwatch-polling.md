---
description: Sondeo adaptativo de métricas de CloudWatch
further_reading:
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
title: Sondeo adaptativo de métricas de CloudWatch
---
## Descripción general {#overview}

Cuando Datadog consulta métricas en CloudWatch en su nombre, incurre en costos de AWS CloudWatch debido a las llamadas a la API de `GetMetricData` (GMD).

El sondeo adaptativo le ayuda a ahorrar costos al reducir la frecuencia de sondeo de las métricas que no se han consultado (utilizadas en monitores, paneles, notebooks o consultas de métricas) durante al menos 30 días. El sondeo de métricas no consultadas se limita automáticamente a intervalos de una hora.

Para ver qué métricas no se han consultado, vaya a la página [Metrics Catalog][2] y filtre por la faceta **Query Activity** en el [panel de facetas][3].

**Nota**: Las métricas recién agregadas se consideran no consultadas de forma predeterminada.

## Consideraciones {#considerations}

* Las métricas utilizadas en Datadog monitors siempre se consideran activas.
* Las métricas personalizadas no se incluyen en el sondeo adaptativo.

### Varias cuentas de AWS {#multiple-aws-accounts}

El sondeo adaptativo se aplica a todas las cuentas de AWS monitoreadas por Datadog.

### ¿Qué sucede cuando se consulta una métrica cuyo sondeo se ha ralentizado? {#what-happens-when-a-slowed-metric-is-queried}

Tan pronto como la métrica se consulta desde cualquier interfaz (como un panel, monitor, notebook, Metrics Explorer o consulta de API), Datadog restablece para esa métrica la frecuencia de sondeo activa de cada 10 minutos.

**Nota:** Existe un breve retraso operativo de unos minutos entre el momento en que ocurre la consulta y el momento en que se produce el nuevo sondeo de datos.

Por ejemplo, si las métricas se sondearon por última vez a la 1:00 p. m. y se abre un panel que contiene una métrica cuyo sondeo se ha ralentizado a la 1:02 p. m., la métrica vuelve al estado activo, pero no se actualiza hasta el siguiente ciclo de sondeo, 8 minutos después, a la 1:10 p. m.  

### ¿Cómo se habilita el sondeo adaptativo o se deja de participar en él? {#how-do-you-enable-this-or-opt-out-of-adaptive-polling}

Todas las organizaciones de Datadog y las cuentas de AWS se inscriben automáticamente en el sondeo adaptativo. Para excluirse, comuníquese con [el soporte de Datadog](https://www.datadoghq.com/support/).

### Dashboards y notebooks sin abrir {#unopened-dashboards-and-notebooks}

Los Dashboards y notebooks solo ejecutan sus consultas de métricas cuando se abren. Si no se abren, las métricas en sus consultas pueden clasificarse como no consultadas.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/metric/catalog
[3]: /es/metrics/summary/#facet-panel