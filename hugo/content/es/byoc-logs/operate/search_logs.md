---
aliases:
- /es/cloudprem/operate/search_logs/
description: Aprenda a consultar y analizar sus datos de BYOC Logs en Datadog
further_reading:
- link: /byoc-logs/ingest/
  tag: Documentación
  text: Ingrese registros a BYOC Logs
- link: /byoc-logs/operate/troubleshooting/
  tag: Documentación
  text: Solución de problemas de BYOC Logs
- link: /byoc-logs/guides/query_logs_with_ddsql/
  tag: Documentación
  text: Consulte BYOC Logs con DDSQL en Notebooks
- link: /logs/explorer/search_syntax/
  tag: Documentación
  text: Sintaxis de búsqueda de registros
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: Blog
  text: Unifique datos en Datadog BYOC con consultas entre clústeres para equipos
    y agentes de IA
title: Buscar en BYOC Logs
---
## Explore BYOC Logs en Log Explorer {#explore-byoc-logs-in-log-explorer}

Los nombres de los índices de BYOC (Bring Your Own Cloud) Logs siguen este formato:

```text
byoc--<cluster_id>--<index_name>
```

Para buscar en sus índices de BYOC Logs:

1. Vaya al [Datadog Log Explorer][1].
2. En el panel de facetas de la izquierda, bajo {{< ui >}}BYOC INDEXES{{< /ui >}}, seleccione uno o más índices para buscar.

Puede seleccionar un índice específico para limitar su búsqueda, o seleccionar todos los índices en un clúster para buscar en ellos.

También puede buscar un índice específico desde la barra de búsqueda utilizando su nombre calificado. Por ejemplo, para buscar el índice `application` en `cluster-1`:

```text
index:byoc--cluster-1--application
```

## Buscar en clústeres de BYOC Logs {#search-across-byoc-logs-clusters}

Utilice Log Explorer, paneles, monitores de registros o la API pública de registros para buscar en múltiples clústeres de BYOC Logs con una sola consulta. Los resultados de los clústeres seleccionados se combinan.

### Utilice Log Explorer {#use-log-explorer}

En la barra de búsqueda de [Log Explorer][1], anteponga `byoc--` a cada ID de clúster. Agrupe los ID entre paréntesis después de `index:`, separados por `OR`. Por ejemplo:

```text
index:(byoc--cluster-1 OR byoc--cluster-2)
```

Reemplace `cluster-1` y `cluster-2` con los ID de sus clústeres de BYOC Logs.

Los registros coincidentes de los clústeres seleccionados aparecen en una sola lista. Los cambios en los filtros de búsqueda y el intervalo de tiempo se aplican a todos los clústeres seleccionados.

### Utilice paneles y monitores de registros {#use-dashboards-and-log-monitors}

Ingrese una consulta entre clústeres, como `index:(byoc--cluster-1 OR byoc--cluster-2)`, en la consulta de búsqueda de registros de un [widget de panel][3] o [monitor de registros][4].

- En los paneles, visualice registros de múltiples clústeres de BYOC Logs, por ejemplo, para dar seguimiento a los errores de un servicio en distintas regiones.
- En los monitores de registros, alerte sobre condiciones que abarcan múltiples clústeres de BYOC Logs.

### Utilice Logs API {#use-the-logs-api}

Envíe una solicitud al [punto de conexión de búsqueda de registros][2] (`POST /api/v2/logs/events/search`). Establezca `filter.query` en una consulta que especifique múltiples clústeres de BYOC Logs. Por ejemplo:

```json
{
  "filter": {
    "from": "now-15m",
    "to": "now",
    "query": "index:(byoc--cluster-1 OR byoc--cluster-2)"
  }
}
```

## Consulte BYOC Logs con DDSQL {#query-byoc-logs-with-ddsql}

En [Datadog Notebooks][5], puede consultar índices de BYOC Logs con [DDSQL][6] (Preview). Agregue una celda de fuente de datos Logs llamada `app_logs` con una consulta como `index:byoc--cluster-1--application` y luego consulte la celda por nombre desde una celda de análisis SQL. Por ejemplo:

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

Para conocer los pasos de configuración y más ejemplos de consultas, consulte [Consulte BYOC Logs con DDSQL en Notebooks][7].

## Limitaciones de búsqueda {#search-limitations}

No puede consultar los índices de BYOC Logs junto con otros índices de registros de Datadog. Además, Flex Logs no es compatible con BYOC Logs.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /es/api/latest/logs/#search-logs
[3]: /es/dashboards/widgets/
[4]: /es/monitors/types/log/
[5]: /es/notebooks/advanced_analysis/
[6]: /es/ddsql_reference/
[7]: /es/byoc-logs/guides/query_logs_with_ddsql/