---
further_reading:
- link: /database_monitoring/
  tag: Documentación
  text: Database Monitoring
- link: /database_monitoring/query_metrics/
  tag: Documentación
  text: Exploración de métricas de consultas
- link: /database_monitoring/query_samples/
  tag: Documentación
  text: Muestras de consultas y planes de ejecución
- link: /api/latest/metrics/
  tag: Documentación
  text: API de métricas
title: Creación de aplicaciones con la API de Database Monitoring
---
Los datos de Database Monitoring son accesibles a través de la Datadog API, lo que le permite crear herramientas personalizadas, canalizaciones de análisis automatizadas e integraciones con sistemas externos. Esta guía explica las entidades de datos que captura DBM, cómo consultar cada una a través de la API y cómo combinarlas para responder preguntas sobre el rendimiento de las consultas.

## Entidades de datos {#data-entities}

DBM captura tres tipos distintos de datos, cada uno accesible a través de un punto de conexión diferente.

| Entidad | Descripción | API |
|--------|-------------|-----|
| **Métricas de consulta** | Series temporales de rendimiento agregado por consulta normalizada, etiquetadas por `query_signature` y `database_instance` | API de métricas escalares |
| **Muestras de consultas** | Instantáneas puntuales de consultas activas capturadas por el Datadog Agent | Punto de conexión de análisis de registros de DBM |
| **Planes de ejecución** | Planes de ejecución de consultas recopilados continuamente junto con las muestras de consultas | Punto de conexión de análisis de registros de DBM |

Dos campos actúan como claves de unión en los tres tipos de entidades:

- `query_signature` — un hash del texto SQL normalizado que identifica de forma única una consulta, independientemente del servidor que la ejecutó
- `database_instance` — identifica la instancia de base de datos específica, lo que le permite correlacionar métricas y muestras del mismo servidor cuando la misma consulta se ejecuta en varias instancias

## Antes de comenzar {#before-you-begin}

- Debe tener [Database Monitoring configurado][2].
- Debe tener una **clave de API de Datadog** y una **clave de aplicación sin ámbito**. El punto de conexión de análisis de registros de DBM requiere el contexto `built_in_features`, que solo está disponible en claves de aplicación sin ámbito.
  - Encuentre o cree sus claves de API en {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}.
  - Encuentre o cree sus claves de aplicación en {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Application Keys{{< /ui >}}.

Establezca estas variables de entorno antes de ejecutar los ejemplos a continuación:

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"    # Must be an unscoped application key for DBM endpoints
export DD_SITE="datadoghq.com"        # Replace with your Datadog site
export NOW=$(date -u +%s000)          # Current time in milliseconds
export FROM=$(( NOW - 4*3600*1000 ))  # 4 hours ago in milliseconds
```

Consulte los [sitios de Datadog][3] para obtener el valor `DD_SITE` correcto para su organización.

## Métricas de consulta {#query-metrics}

Las métricas de consulta son series temporales de rendimiento agregadas sobre consultas normalizadas. Están disponibles como métricas estándar de Datadog (por ejemplo, `postgresql.queries.time`, `postgresql.queries.count`) etiquetadas por `query_signature`, `host`, `service` y otras etiquetas de infraestructura. Utilice la [API de métricas escalares][1] para recuperarlas.

**Punto de conexión:** `POST https://api.<DD_SITE>/api/v2/query/scalar`

```shell
curl -X POST "https://api.${DD_SITE}/api/v2/query/scalar" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "type": "scalar_request",
      "attributes": {
        "from": '"${FROM}"',
        "to": '"${NOW}"',
        "formulas": [
          {
            "formula": "query1",
            "limit": {
              "count": 100,
              "order": "desc"
            }
          }
        ],
        "queries": [
          {
            "name": "query1",
            "data_source": "metrics",
            "query": "sum:postgresql.queries.time{env:prod} by {query_signature,host,service}",
            "aggregator": "sum"
          }
        ]
      }
    }
  }'
```

| Campo | Descripción |
|-------|-------------|
| `data.type` | Debe ser `scalar_request` |
| `data.attributes.from` / `to` | Intervalo de tiempo en **milisegundos** desde la época Unix |
| `data.attributes.formulas[].formula` | Hace referencia a una consulta con nombre por su campo `name` |
| `data.attributes.formulas[].limit` | Clasifica y limita los resultados; `order` es `desc` o `asc` |
| `data.attributes.queries[].data_source` | Debe ser `metrics` |
| `data.attributes.queries[].query` | Cadena de consulta de métricas. Defina el contexto con etiquetas (por ejemplo, `{env:prod}`) y agrupe con `by {tag}`. Métricas clave de DBM: `postgresql.queries.time`, `postgresql.queries.count`, `postgresql.queries.errors`, `postgresql.queries.rows` |
| `data.attributes.queries[].aggregator` | Cómo contraer el intervalo de tiempo en un escalar: `sum`, `avg`, `max` o `min` |

La matriz de respuesta `columns` contiene una columna `group` (con valores `query_signature`) y una columna `number` (con los valores de métricas agregados), alineadas por índice.

## Muestras de consultas {#query-samples}

Las muestras de consultas son instantáneas puntuales de consultas activas capturadas por el Datadog Agent. Se almacenan como registros `dbm_type:activity` en el índice `databasequery` y son accesibles a través del punto de conexión de la lista de análisis de registros.

Antes de escribir una consulta mediante programación, puede crear prototipos y validar la sintaxis de búsqueda de forma interactiva en la [página Query Samples][4].

**Punto de conexión:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

```shell
curl -X POST "https://app.${DD_SITE}/api/v1/logs-analytics/list?type=databasequery" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "list": {
      "indexes": ["databasequery"],
      "limit": 25,
      "search": {
        "query": "dbm_type:activity @db.query_signature:44c22fe3377aff9b service:my-service env:prod"
      },
      "sorts": [
        {"time": {"order": "desc"}}
      ],
      "time": {
        "from": '"${FROM}"',
        "to": '"${NOW}"'
      }
    }
  }'
```

| Campo | Descripción |
|-------|-------------|
| `list.indexes` | Debe ser `["databasequery"]` |
| `list.limit` | Número de eventos que se devolverán (máx. 1000) |
| `list.search.query` | Sintaxis de búsqueda de Datadog. `dbm_type:activity` filtra las muestras de consultas. Reduzca los resultados con `@db.query_signature:<sig>`, `service:<name>`, `env:<env>`, `host:<host>` o `@db.instance:<instance>` |
| `list.sorts` | Orden de clasificación; `time.order` es `desc` o `asc` |
| `list.time.from` / `to` | Intervalo de tiempo en **milisegundos** desde la época Unix |

Cada registro en `result.events` contiene detalles de la consulta en `event.custom.db`, incluyendo:

| Atributo | Descripción |
|-----------|-------------|
| `event.custom.db.statement` | Texto SQL normalizado |
| `event.custom.db.query_signature` | Hash de firma de consulta |
| `event.custom.db.wait_event` | Nombre del evento de espera activo, si existe |
| `event.custom.db.wait_event_type` | Categoría del evento de espera (por ejemplo, `Lock`, `IPC`) |
| `event.custom.db.rows` | Número de filas devueltas o afectadas |

## Planes de ejecución {#explain-plans}

Los planes de ejecución son planes de ejecución de consultas capturados continuamente por el Datadog Agent junto con las muestras de consultas. Se almacenan como registros `dbm_type:plan` en el mismo índice. Utilice `@db.query_signature` para recuperar planes para una consulta específica. Pueden existir múltiples planes para la misma consulta si el planificador eligió diferentes estrategias a lo largo del tiempo.

**Punto de conexión:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

```shell
curl -X POST "https://app.${DD_SITE}/api/v1/logs-analytics/list?type=databasequery" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "list": {
      "indexes": ["databasequery"],
      "limit": 10,
      "search": {
        "query": "dbm_type:plan @db.query_signature:44c22fe3377aff9b"
      },
      "sorts": [
        {"time": {"order": "desc"}}
      ],
      "time": {
        "from": '"${FROM}"',
        "to": '"${NOW}"'
      }
    }
  }'
```

| Campo | Descripción |
|-------|-------------|
| `list.search.query` | `dbm_type:plan` filtra los planes de ejecución. Agregue `@db.query_signature:<sig>` para recuperar planes para una consulta específica |

Cada registro en `result.events` contiene detalles del plan en `event.custom.db`, incluyendo:

| Atributo | Descripción |
|-----------|-------------|
| `event.custom.db.statement` | Texto SQL normalizado para la consulta |
| `event.custom.db.query_signature` | Hash de firma de consulta |
| `event.custom.db.plan.definition` | Plan de ejecución de PostgreSQL en formato JSON (codificado como cadena) |
| `event.custom.db.plan.cost` | Costo total estimado por el planificador |
| `event.custom.db.plan.signature` | Hash de la estructura del plan, utilizado para identificar planes distintos para la misma consulta |
| `event.custom.db.plan.type` | `real` para [planes de ejecución reales de SQL Server][5]. Los planes estimados recopilados por el Agent no tienen tipo |
| `event.custom.db.plan.source` | Para los planes de ejecución reales de SQL Server, el evento de Extended Events que capturó el plan: `xe_query_post_execution_plan_profile` o `xe_query_post_execution_showplan` |

## Ejemplo: identificar las consultas principales con escaneos secuenciales {#example-identify-top-queries-with-sequential-scans}

El siguiente ejemplo combina los tres tipos de entidades para generar un informe de sus consultas de mayor impacto que contienen escaneos secuenciales en sus planes de ejecución. Los escaneos secuenciales (escaneos de tabla completa) leen cada fila en una tabla y pueden degradar el rendimiento significativamente a medida que aumenta el tamaño de la tabla.

El enfoque:
1. Consulte las métricas de `postgresql.queries.time` para encontrar las 100 consultas con mayor tiempo total de ejecución
2. Para cada `query_signature`, obtenga el plan de ejecución más reciente de DBM
3. Analice el JSON del plan para identificar los nodos `Seq Scan` e informe la tabla y el costo estimado

### Requisitos previos {#prerequisites}

Python 3.8 o posterior con la biblioteca `requests`:

```shell
pip install requests
```

### Código {#code}

{{< code-block lang="python" filename="identify_sequential_scans.py" disable_copy="false" >}}
#!/usr/bin/env python3
"""
Identify top PostgreSQL queries that contain sequential scans.

Uses the Datadog Metrics API to find the top 100 queries by total execution
time, then fetches their explain plans from Database Monitoring and reports
any that contain Seq Scan nodes.
"""

import json
import os
import sys
import time
from dataclasses import dataclass, field

import requests

# --- Configuration -----------------------------------------------------------

DD_SITE = os.environ.get("DD_SITE", "app.datadoghq.com")
DD_API_KEY = os.environ.get("DD_API_KEY", "")
DD_APP_KEY = os.environ.get("DD_APP_KEY", "")

if not DD_API_KEY or not DD_APP_KEY:
    sys.exit("Error: DD_API_KEY and DD_APP_KEY environment variables must be set.")

_bare_site = DD_SITE.removeprefix("app.").removeprefix("api.")
API_BASE_URL = f"https://api.{_bare_site}"
APP_BASE_URL = f"https://app.{_bare_site}"

HEADERS = {
    "DD-API-KEY": DD_API_KEY,
    "DD-APPLICATION-KEY": DD_APP_KEY,
    "Content-Type": "application/json",
}

# How far back to look when fetching metrics and explain plans (in hours).
LOOKBACK_HOURS = 4

# Number of top queries to analyze.
TOP_QUERY_LIMIT = 100


# --- Data classes ------------------------------------------------------------

@dataclass
class SeqScan:
    """A sequential scan node found in an explain plan."""
    table: str
    cost: float


@dataclass
class QueryReport:
    """A query that contains one or more sequential scan nodes."""
    query_signature: str
    sql: str
    seq_scans: list = field(default_factory=list)  # list[SeqScan]


# --- API helpers -------------------------------------------------------------

def get_top_queries(limit: int, lookback_hours: int) -> list:
    """
    Return the top N PostgreSQL queries by total execution time.

    Uses the scalar metrics API to query `postgresql.queries.time` grouped by
    `query_signature`, sorted in descending order.
    """
    # The scalar API expects milliseconds since epoch for from/to.
    now_ms = int(time.time() * 1000)
    start_ms = now_ms - (lookback_hours * 3600 * 1000)

    payload = {
        "data": {
            "type": "scalar_request",
            "attributes": {
                "formulas": [
                    {
                        "formula": "query1",
                        "limit": {"count": limit, "order": "desc"},
                    }
                ],
                "queries": [
                    {
                        "name": "query1",
                        "data_source": "metrics",
                        "query": "sum:postgresql.queries.time{*} by {query_signature}",
                        "aggregator": "sum",
                    }
                ],
                "from": start_ms,
                "to": now_ms,
            },
        }
    }

    resp = requests.post(
        f"{API_BASE_URL}/api/v2/query/scalar",
        headers=HEADERS,
        json=payload,
        timeout=30,
    )
    resp.raise_for_status()

    columns = resp.json()["data"]["attributes"]["columns"]
    group_col = next(c for c in columns if c["type"] == "group")
    value_col = next(c for c in columns if c["type"] == "number")

    results = []
    for group_values, total_time in zip(group_col["values"], value_col["values"]):
        # group_values is a list with one element per group-by tag
        query_signature = group_values[0] if isinstance(group_values, list) else group_values
        if query_signature:
            results.append({"query_signature": query_signature, "total_time": total_time})

    return results


def get_explain_plans(query_signature: str, lookback_hours: int) -> list:
    """
    Return the most recent explain plans for a given query signature.

    Queries the Database Monitoring endpoint for records of type `dbm_type:plan`
    matching the given `query_signature`.

    Note: This endpoint requires an unscoped application key.
    """
    now_ms = int(time.time() * 1000)
    start_ms = now_ms - (lookback_hours * 3600 * 1000)

    payload = {
        "list": {
            "indexes": ["databasequery"],
            "limit": 5,
            "search": {
                "query": f"dbm_type:plan @db.query_signature:{query_signature}",
            },
            "sorts": [{"time": {"order": "desc"}}],
            "time": {"from": start_ms, "to": now_ms},
        }
    }

    resp = requests.post(
        f"{APP_BASE_URL}/api/v1/logs-analytics/list?type=databasequery",
        headers=HEADERS,
        json=payload,
        timeout=30,
    )
    resp.raise_for_status()
    # Response uses result.events (v1 logs-analytics format)
    return resp.json().get("result", {}).get("events", [])


# --- Explain plan analysis ---------------------------------------------------

def find_seq_scans(plan_node: dict) -> list:
    """
    Recursively find all Seq Scan nodes in a PostgreSQL explain plan tree.

    Returns a list of SeqScan objects, each with the table name and total cost.
    """
    seq_scans = []

    if plan_node.get("Node Type") == "Seq Scan":
        seq_scans.append(
            SeqScan(
                table=plan_node.get("Relation Name", "unknown"),
                cost=float(plan_node.get("Total Cost", 0.0)),
            )
        )

    for child in plan_node.get("Plans", []):
        seq_scans.extend(find_seq_scans(child))

    return seq_scans


def extract_seq_scans_from_record(record: dict) -> tuple:
    """
    Extract the SQL text and sequential scan nodes from a DBM plan record.

    Returns (sql_text, list_of_SeqScan). Returns (None, []) if the record
    cannot be parsed.
    """
    # DBM v1 response: event data is under record["event"]["custom"]["db"]
    db = record.get("event", {}).get("custom", {}).get("db", {})

    sql = db.get("statement", "")
    plan_definition = db.get("plan", {}).get("definition", "")

    if not plan_definition:
        return sql, []

    try:
        plan_json = (
            json.loads(plan_definition)
            if isinstance(plan_definition, str)
            else plan_definition
        )
    except (json.JSONDecodeError, TypeError):
        return sql, []

    # PostgreSQL EXPLAIN JSON output can be a list with one element
    if isinstance(plan_json, list):
        plan_json = plan_json[0]

    root_node = plan_json.get("Plan", plan_json)
    return sql, find_seq_scans(root_node)


# --- Main --------------------------------------------------------------------

def analyze(limit: int = TOP_QUERY_LIMIT, lookback_hours: int = LOOKBACK_HOURS) -> list:
    """
    Fetch the top queries and return those that contain sequential scans.
    """
    print(f"Fetching top {limit} queries by total execution time (last {lookback_hours}h)...")
    top_queries = get_top_queries(limit=limit, lookback_hours=lookback_hours)

    if not top_queries:
        print("No query metrics found for the selected time window.")
        return []

    print(f"Found {len(top_queries)} queries. Checking explain plans...\n")

    reports = []
    for i, q in enumerate(top_queries, 1):
        sig = q["query_signature"]
        print(f"[{i:3d}/{len(top_queries)}] {sig[:24]}...", end="\r")

        plans = get_explain_plans(sig, lookback_hours=lookback_hours)
        if not plans:
            continue

        # Use the most recent plan record
        sql, seq_scans = extract_seq_scans_from_record(plans[0])

        if seq_scans:
            reports.append(QueryReport(query_signature=sig, sql=sql, seq_scans=seq_scans))

    print()  # clear the progress line
    return reports


def print_report(reports: list) -> None:
    """Print a formatted report of queries with sequential scans."""
    if not reports:
        print("No sequential scans found in the top queries for this time window.")
        return

    print(f"\n{'=' * 80}")
    print(f"  {len(reports)} top quer{'y' if len(reports) == 1 else 'ies'} with sequential scans")
    print(f"{'=' * 80}\n")

    for report in reports:
        sql_preview = report.sql[:200] + ("..." if len(report.sql) > 200 else "")
        print(f"Query signature : {report.query_signature}")
        print(f"SQL             : {sql_preview}")
        print(f"Sequential scans:")
        for scan in report.seq_scans:
            print(f"  Table: {scan.table:<30s}  Estimated cost: {scan.cost:.2f}")
        print()


if __name__ == "__main__":
    reports = analyze()
    print_report(reports)
{{< /code-block >}}

### Ejecute el script {#run-the-script}

```shell
export DD_SITE="datadoghq.com"       # Replace with your Datadog site
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"   # Must be an unscoped application key

python identify_sequential_scans.py
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/metrics/#query-scalar-data-across-multiple-products
[2]: /es/database_monitoring/setup_postgres/
[3]: /es/getting_started/site/
[4]: https://app.datadoghq.com/databases/samples
[5]: /es/database_monitoring/guide/sql_real_execution_plans/