---
description: Aprenda a consultar registros almacenados en índices de BYOC for Logs
  con DDSQL en Datadog Notebooks.
further_reading:
- link: /ddsql_reference/
  tag: Documentación
  text: Referencia de DDSQL
- link: /notebooks/advanced_analysis/
  tag: Documentación
  text: Funciones de análisis en Notebooks
- link: /byoc-logs/operate/search_logs/
  tag: Documentación
  text: Buscar en BYOC for Logs
title: Consultar BYOC for Logs con DDSQL en Notebooks
---
<div class="alert alert-info">La compatibilidad de DDSQL con BYOC for Logs está en versión preliminar.</div>

## Descripción general {#overview}

Utilice [DDSQL][1] en [Datadog Notebooks][2] para ejecutar consultas SQL en registros almacenados en índices de BYOC (Bring Your Own Cloud) for Logs. Con DDSQL, puede:

- Agregar, agrupar en intervalos y clasificar datos de registros
- Aplicar funciones de cadena, tiempo y red
- Usar funciones de ventana
- Unir registros de más de un clúster de BYOC en una sola consulta

## Requisitos previos {#prerequisites}

- Una implementación de BYOC en ejecución con registros ingeridos.
- Acceso a [Datadog Notebooks][3].
- El nombre de su índice de BYOC, con el formato `byoc--<CLUSTER_NAME>--<INDEX_NAME>`. Puede encontrarlo en el [Log Explorer][4] en {{< ui >}}BYOC INDEXES{{< /ui >}}.

## Consultar registros de BYOC {#query-byoc-logs}

Para consultar registros de BYOC con DDSQL, agregue una celda de fuente de datos que seleccione registros de su índice de BYOC. Luego, consulte esa celda desde una celda de análisis.

### Agregar una fuente de datos de BYOC {#add-a-byoc-logs-data-source}

1. En un notebook, escriba `/datasource` y presione <kbd>Enter</kbd>, o haga clic en el mosaico {{< ui >}}Data Source{{< /ui >}} en la parte inferior de la página.
1. Seleccione {{< ui >}}Logs{{< /ui >}} como fuente de datos.
1. En la barra de búsqueda, ingrese una consulta que incluya su índice BYOC. Por ejemplo:

   ```text
   index:byoc--cluster-1--application service:(checkout OR payments)
   ```

   Para consultar todos los índices en un clúster, utilice `index:byoc--<CLUSTER_NAME>`.
1. Asigne a la celda un nombre corto, como `app_logs`. Utilice este nombre como nombre de la tabla en las consultas SQL.

Agregue una celda de fuente de datos independiente para cada conjunto de registros que desee consultar o unir. Los ejemplos en esta página utilizan dos fuentes de datos:

| Nombre de la fuente de datos | Consulta | Atributos utilizados en los ejemplos |
|------------------|-------|-----------------------------|
| `app_logs` | `index:byoc--cluster-1--application` | `@latency_ms` |
| `access_logs` | `index:byoc--cluster-2--access` | `@status_code`, `@duration_ms`, `@url`, `@user_agent` |

### Escriba una consulta SQL {#write-a-sql-query}

1. En un notebook, escriba `/sql` y presione <kbd>Enter</kbd>, o haga clic en el mosaico {{< ui >}}SQL Query{{< /ui >}} en la parte inferior de la página.
1. Escriba su consulta. Utilice el nombre de la celda de la fuente de datos como nombre de la tabla.
1. Haga clic en {{< ui >}}Run{{< /ui >}}.

Haga referencia a los atributos reservados, como `timestamp`, `host`, `service`, `status` y `message`, por su nombre. Haga referencia a otros atributos entre comillas dobles con el prefijo `@`, como `"@latency_ms"`. Por ejemplo:

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

## Ejemplos de consultas {#example-queries}

Para obtener la lista completa de sintaxis y funciones admitidas, consulte la [Referencia de DDSQL][1].

Los siguientes ejemplos utilizan las celdas de fuente de datos `app_logs` y `access_logs` descritas en la sección [Agregar una fuente de datos de BYOC](#add-a-byoc-logs-data-source). Reemplace los nombres de la tabla y los atributos por los suyos.

### Estadísticas de latencia por servicio {#latency-statistics-per-service}

Utilice esta consulta para comparar la latencia promedio, máxima y por percentiles entre servicios.

```sql
SELECT service,
       COUNT(*) AS events,
       ROUND(AVG("@latency_ms"), 2) AS avg_ms,
       MAX("@latency_ms") AS max_ms,
       APPROX_PERCENTILE(0.95) WITHIN GROUP (ORDER BY "@latency_ms") AS p95_ms,
       APPROX_PERCENTILE(0.99) WITHIN GROUP (ORDER BY "@latency_ms") AS p99_ms
FROM app_logs
GROUP BY service
ORDER BY p99_ms DESC
```

### Agrupar registros en intervalos de latencia {#bucket-logs-by-latency}

Utilice esta consulta para agrupar los registros en rangos de latencia y contar los registros en cada rango.

```sql
SELECT CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END AS latency_bucket,
       COUNT(*) AS events
FROM app_logs
GROUP BY CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END
ORDER BY latency_bucket
```

### Tasa de errores del servidor por servicio {#server-error-rate-per-service}

Utilice esta consulta para encontrar qué servicios devuelven la mayor proporción de respuestas 5xx.

```sql
SELECT service,
       COUNT(*) AS requests,
       SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) AS server_errors,
       ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS error_pct
FROM access_logs
GROUP BY service
ORDER BY error_pct DESC
```

### Volumen de registros por minuto {#log-volume-per-minute}

Utilice esta consulta para contar los registros en intervalos de un minuto e identificar picos o caídas en el volumen.

```sql
SELECT DATE_TRUNC('minute', timestamp) AS minute,
       COUNT(*) AS events
FROM app_logs
GROUP BY DATE_TRUNC('minute', timestamp)
ORDER BY minute
```

### Clasificar solicitudes por agente de usuario {#classify-requests-by-user-agent}

Utilice esta consulta para agrupar las solicitudes por tipo de cliente, como bots o dispositivos móviles, según el agente de usuario.

```sql
SELECT CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END AS client_type,
       COUNT(*) AS requests
FROM access_logs
GROUP BY CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END
ORDER BY requests DESC
```

### Tres hosts principales por servicio {#top-three-hosts-per-service}

Utilice esta consulta para clasificar los hosts por volumen de registros dentro de cada servicio y devolver los tres principales.

```sql
SELECT service, host, events
FROM (
  SELECT service,
         host,
         COUNT(*) AS events,
         ROW_NUMBER() OVER (PARTITION BY service ORDER BY COUNT(*) DESC) AS rn
  FROM app_logs
  GROUP BY service, host
) AS ranked
WHERE rn <= 3
ORDER BY service, events DESC
```

### Unir registros de dos clústeres BYOC {#join-logs-from-two-byoc-logs-clusters}

Utilice esta consulta para comparar la latencia de la aplicación de un clúster con la tasa de errores del servidor HTTP de otro clúster.

```sql
SELECT a.service,
       ROUND(a.avg_latency_ms, 2) AS app_avg_latency_ms,
       x.server_error_pct
FROM (SELECT service, AVG("@latency_ms") AS avg_latency_ms
      FROM app_logs
      GROUP BY service) AS a
INNER JOIN
     (SELECT service,
             ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS server_error_pct
      FROM access_logs
      GROUP BY service) AS x
  ON a.service = x.service
ORDER BY x.server_error_pct DESC
```

### Combinar consultas con una expresión de tabla común {#combine-queries-with-a-common-table-expression}

Utilice una expresión de tabla común (CTE) para definir un resultado intermedio y consultarlo por nombre. Esta consulta conserva solo los servicios con más de 100 registros.

```sql
WITH per_service AS (
  SELECT service, COUNT(*) AS events, AVG("@latency_ms") AS avg_ms
  FROM app_logs
  GROUP BY service
)
SELECT service, events, ROUND(avg_ms, 2) AS avg_ms
FROM per_service
WHERE events > 100
ORDER BY events DESC
```

## Limitaciones y recomendaciones {#limitations-and-recommendations}

- No se admiten los campos calculados en línea. Para obtener valores, utilice expresiones SQL en una celda de análisis, como sentencias `CASE` u operaciones aritméticas.
- Las funciones de expresiones regulares y `UNNEST` pueden superar el tiempo de espera al aplicarse a campos grandes, como `message`. Aplíquelas a atributos más cortos, como URL o agentes de usuario.
- Para utilizar funciones de direcciones de red en un atributo de dirección IP, convierta primero el atributo a `inet`. Por ejemplo: `CAST("@client_ip" AS inet) << CAST('10.0.0.0/8' AS inet)`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/ddsql_reference/
[2]: /es/notebooks/advanced_analysis/
[3]: https://app.datadoghq.com/notebook/list
[4]: https://app.datadoghq.com/logs