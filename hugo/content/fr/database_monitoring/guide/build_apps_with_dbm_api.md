---
further_reading:
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/query_metrics/
  tag: Documentation
  text: Explorer les métriques de requête
- link: /database_monitoring/query_samples/
  tag: Documentation
  text: Échantillons de requêtes et plans d'exécution
- link: /api/latest/metrics/
  tag: Documentation
  text: API de métriques
title: Création d'applications avec l'API Database Monitoring
---
Les données de Database Monitoring sont accessibles via la Datadog API, ce qui vous permet de créer des outils personnalisés, des pipelines d'analyse automatisés et des intégrations avec des systèmes externes. Ce guide explique les entités de données capturées par DBM, comment interroger chacune d'elles via l'API et comment les combiner pour répondre aux questions sur les performances des requêtes.

## Entités de données {#data-entities}

DBM capture trois types de données distincts, chacun étant accessible via un endpoint différent.

| Entité | Description | API |
|--------|-------------|-----|
| **Métriques de requête** | Séries temporelles de performances agrégées par requête normalisée, balisées par `query_signature` et `database_instance` | API scalaire de métriques |
| **Échantillons de requêtes** | Instantanés ponctuels des requêtes actives capturés par le Datadog Agent | Endpoint d'analyse des logs DBM |
| **Plans d'exécution** | Plans d'exécution de requêtes collectés en continu avec les échantillons de requêtes | Endpoint d'analyse des logs DBM |

Deux champs servent de clés de jointure pour les trois types d'entités :

- `query_signature` — un hash du texte SQL normalisé qui identifie de manière unique une requête, quel que soit le host qui l'a exécutée
- `database_instance` — identifie l'instance de base de données spécifique, vous permettant de corréler les métriques et les échantillons du même host lorsque la même requête s'exécute sur plusieurs instances

## Avant de commencer {#before-you-begin}

- Vous devez avoir [configuré Database Monitoring][2].
- Vous devez disposer d'une **clé d'API Datadog** et d'une **clé d'application sans restriction de périmètre**. L'endpoint d'analyse des logs DBM nécessite le périmètre `built_in_features`, qui n'est disponible que pour les clés d'application sans restriction de périmètre.
  - Trouvez ou créez vos clés d'API sur {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}.
  - Trouvez ou créez vos clés d'application sur {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Application Keys{{< /ui >}}.

Définissez ces variables d'environnement avant d'exécuter les exemples ci-dessous :

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"    # Must be an unscoped application key for DBM endpoints
export DD_SITE="datadoghq.com"        # Replace with your Datadog site
export NOW=$(date -u +%s000)          # Current time in milliseconds
export FROM=$(( NOW - 4*3600*1000 ))  # 4 hours ago in milliseconds
```

Consultez les [sites Datadog][3] pour obtenir la valeur `DD_SITE` correcte pour votre organisation.

## Métriques de requête {#query-metrics}

Les métriques de requête sont des séries temporelles de performance agrégées sur des requêtes normalisées. Elles sont disponibles en tant que métriques Datadog standard (par exemple, `postgresql.queries.time`, `postgresql.queries.count`) taguées par `query_signature`, `host`, `service` et d'autres tags d'infrastructure. Utilisez l'[API de métriques scalaires][1] pour les récupérer.

**Endpoint :** `POST https://api.<DD_SITE>/api/v2/query/scalar`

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

| Champ | Description |
|-------|-------------|
| `data.type` | Doit être `scalar_request` |
| `data.attributes.from` / `to` | Plage de temps en **millisecondes** depuis l'époque Unix |
| `data.attributes.formulas[].formula` | Référence une requête nommée par son champ `name` |
| `data.attributes.formulas[].limit` | Classe et limite les résultats ; `order` est `desc` ou `asc` |
| `data.attributes.queries[].data_source` | Doit être `metrics` |
| `data.attributes.queries[].query` | Chaîne de requête de métrique. Définissez le périmètre à l'aide de tags (par exemple, `{env:prod}`) et regroupez avec `by {tag}`. Métriques DBM clés : `postgresql.queries.time`, `postgresql.queries.count`, `postgresql.queries.errors`, `postgresql.queries.rows` |
| `data.attributes.queries[].aggregator` | Comment réduire la plage de temps en une valeur scalaire : `sum`, `avg`, `max` ou `min` |

Le tableau de réponse `columns` contient une colonne `group` (avec des valeurs `query_signature`) et une colonne `number` (avec les valeurs de métrique agrégées), alignées par index.

## Échantillons de requêtes {#query-samples}

Les échantillons de requêtes sont des instantanés ponctuels des requêtes actives capturés par le Datadog Agent. Ils sont stockés en tant qu'enregistrements `dbm_type:activity` dans l'index `databasequery` et sont accessibles via l'endpoint de liste de l'analyse des logs.

Avant d'écrire une requête par programmation, vous pouvez tester et valider la syntaxe de recherche de manière interactive sur la [page Query Samples][4].

**Endpoint :** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| Champ | Description |
|-------|-------------|
| `list.indexes` | Doit être `["databasequery"]` |
| `list.limit` | Nombre d'événements à renvoyer (max 1 000) |
| `list.search.query` | Syntaxe de recherche Datadog. `dbm_type:activity` limite les résultats aux échantillons de requêtes. Affinez les résultats avec `@db.query_signature:<sig>`, `service:<name>`, `env:<env>`, `host:<host>` ou `@db.instance:<instance>` |
| `list.sorts` | Ordre de tri ; `time.order` est `desc` ou `asc` |
| `list.time.from` / `to` | Plage temporelle en **millisecondes** depuis l'époque Unix |

Chaque enregistrement dans `result.events` contient les détails de la requête sur `event.custom.db`, notamment :

| Attribut | Description |
|-----------|-------------|
| `event.custom.db.statement` | Texte SQL normalisé |
| `event.custom.db.query_signature` | Hachage de signature de requête |
| `event.custom.db.wait_event` | Nom de l'événement d'attente actif, le cas échéant |
| `event.custom.db.wait_event_type` | Catégorie d'événement d'attente (par exemple, `Lock`, `IPC`) |
| `event.custom.db.rows` | Nombre de lignes renvoyées ou affectées |

## Plans d'exécution {#explain-plans}

Les plans d'exécution sont des plans d'exécution de requêtes capturés en continu par le Datadog Agent parallèlement aux échantillons de requêtes. Ils sont stockés en tant qu'enregistrements `dbm_type:plan` dans le même index. Utilisez `@db.query_signature` pour récupérer les plans d'une requête spécifique. Il peut exister plusieurs plans pour une même requête si le planificateur a choisi des stratégies différentes au fil du temps.

**Endpoint :** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| Champ | Description |
|-------|-------------|
| `list.search.query` | `dbm_type:plan` limite les résultats aux plans d'exécution. Ajoutez `@db.query_signature:<sig>` pour récupérer les plans pour une requête spécifique |

Chaque enregistrement dans `result.events` contient les détails du plan à `event.custom.db`, notamment :

| Attribut | Description |
|-----------|-------------|
| `event.custom.db.statement` | Texte SQL normalisé pour la requête |
| `event.custom.db.query_signature` | Hachage de signature de requête |
| `event.custom.db.plan.definition` | Plan d'exécution PostgreSQL au format JSON (encodé sous forme de chaîne) |
| `event.custom.db.plan.cost` | Coût total estimé par le planificateur |
| `event.custom.db.plan.signature` | Hachage de la structure du plan, utilisé pour identifier des plans distincts pour une même requête |
| `event.custom.db.plan.type` | `real` pour les [plans d'exécution réels SQL Server][5]. Les plans estimés collectés par l'Agent n'ont pas de type |
| `event.custom.db.plan.source` | Pour les plans d'exécution réels SQL Server, l'événement Extended Events qui a capturé le plan : `xe_query_post_execution_plan_profile` ou `xe_query_post_execution_showplan` |

## Exemple : identifier les principales requêtes comportant des analyses séquentielles {#example-identify-top-queries-with-sequential-scans}

L'exemple suivant combine les trois types d'entités pour produire un rapport de vos requêtes à plus fort impact qui contiennent des analyses séquentielles dans leurs plans d'exécution. Les analyses séquentielles (analyses complètes de tableau) lisent chaque ligne d'un tableau et peuvent dégrader considérablement les performances à mesure que la taille du tableau augmente.

L'approche :
1. Interrogez les métriques de `postgresql.queries.time` pour trouver les 100 principales requêtes selon leur temps d'exécution total
2. Pour chaque `query_signature`, récupérez le plan d'exécution le plus récent depuis DBM
3. Analysez le JSON du plan pour repérer les nœuds `Seq Scan` et indiquez le tableau et le coût estimé

### Prérequis {#prerequisites}

Python 3.8 ou version ultérieure avec la bibliothèque `requests` :

```shell
pip install requests
```

### Code {#code}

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

### Exécutez le script {#run-the-script}

```shell
export DD_SITE="datadoghq.com"       # Replace with your Datadog site
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"   # Must be an unscoped application key

python identify_sequential_scans.py
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/metrics/#query-scalar-data-across-multiple-products
[2]: /fr/database_monitoring/setup_postgres/
[3]: /fr/getting_started/site/
[4]: https://app.datadoghq.com/databases/samples
[5]: /fr/database_monitoring/guide/sql_real_execution_plans/