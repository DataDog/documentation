---
further_reading:
- link: /account_management/billing/usage_metrics/finalized_usage_metrics/
  tag: Documentación
  text: Métricas de uso finalizadas
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: Documentación
  text: Métricas de uso estimado
title: Métricas de uso
---
Las dos fuentes principales para explorar el uso como métricas en Datadog son las métricas de uso finalizadas y las métricas de uso estimado (EUMs).

## Métricas de uso finalizadas {#finalized-usage-metrics}

{{< img src="account_management/billing/usage_metrics/finalized-usage-query.png" alt="Realice una consulta con la fuente Usage para Indexed Logs con una agregación de suma por hora." style="width:100%;" >}}

Las métricas de uso finalizadas reflejan el uso procesado y los valores sobre los que se basa su facturación. Utilícelas en paneles y monitores de uso para ver sus tendencias de uso a lo largo del tiempo y mantener su uso alineado con lo que espera. Las métricas de uso finalizadas tienen una latencia de 4-24 horas, según el producto.

Para obtener más información, consulte [Métricas de uso finalizadas][1].

## Métricas de uso estimado {#estimated-usage-metrics}

{{< img src="account_management/billing/usage_metrics/estimated-usage-query.png" alt="Consulta de métricas para datadog.estimated_usage.hosts con la suma de todos los valores." style="width:100%;" >}}

Las métricas de uso estimado son estimaciones casi en tiempo real de su uso, generalmente con una diferencia del 10-20 % respecto del uso facturado. Utilice las EUMs para ver cómo sus cambios afectan su uso y detectar picos inesperados a tiempo.

Para obtener más información, consulte [Métricas de uso estimado][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/billing/usage_metrics/finalized_usage_metrics/
[2]: /es/account_management/billing/usage_metrics/estimated_usage_metrics/