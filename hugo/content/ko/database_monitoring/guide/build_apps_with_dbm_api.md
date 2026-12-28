---
further_reading:
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/query_metrics/
  tag: 설명서
  text: 쿼리 메트릭 탐색
- link: /database_monitoring/query_samples/
  tag: 설명서
  text: 쿼리 샘플 및 실행 계획
- link: /api/latest/metrics/
  tag: 설명서
  text: Metrics API
title: Database Monitoring API를 사용한 애플리케이션 구축
---
Database Monitoring 데이터는 Datadog API를 통해 액세스할 수 있으며, 이를 통해 사용자 지정 도구, 자동화된 분석 파이프라인 및 외부 시스템과의 통합을 구축할 수 있습니다. 이 가이드에서는 DBM이 캡처하는 데이터 엔터티, API를 통해 각 엔터티를 쿼리하는 방법, 그리고 이를 결합하여 쿼리 성능에 대한 질문에 답하는 방법을 설명합니다.

## 데이터 엔터티 {#data-entities}

DBM은 세 가지 고유한 유형의 데이터를 캡처하며, 각 데이터는 서로 다른 엔드포인트를 통해 액세스할 수 있습니다.

| 엔터티 | 설명 | API |
|--------|-------------|-----|
| **쿼리 메트릭** | 정규화된 쿼리당 집계된 성능 시계열, `query_signature` 및 `database_instance` | 로 태그 지정됨 메트릭 스칼라 API|
| **쿼리 샘플** | Datadog Agent가 캡처한 활성 쿼리의 시점 스냅샷 | DBM 로그 분석 엔드포인트 |
| **실행 계획** | 쿼리 샘플과 함께 지속적으로 수집되는 쿼리 실행 계획 | DBM 로그 분석 엔드포인트 |

세 가지 엔터티 유형 모두에서 조인 키 역할을 하는 두 가지 필드는 다음과 같습니다.

- `query_signature` — 어떤 호스트에서 실행되었는지와 관계없이 쿼리를 고유하게 식별하는 정규화된 SQL 텍스트의 해시
- `database_instance` — 특정 데이터베이스 인스턴스를 식별하여 동일한 쿼리가 여러 인스턴스에서 실행될 때 동일한 호스트의 메트릭과 샘플을 상호 연결할 수 있도록 합니다

## 시작하기 전에 {#before-you-begin}

- [Database Monitoring이 구성][2]되어 있어야 합니다.
- **Datadog API 키**와 **범위가 지정되지 않은 애플리케이션 키**가 있어야 합니다. DBM 로그 분석 엔드포인트에는 `built_in_features` 범위가 필요하며, 이는 범위가 지정되지 않은 애플리케이션 키에서만 사용할 수 있습니다.
  - {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}에서 API 키를 찾거나 생성하세요.
  - {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Application Keys{{< /ui >}}에서 애플리케이션 키를 찾거나 생성하세요.

아래 예제를 실행하기 전에 다음 환경 변수를 설정하세요.

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"    # Must be an unscoped application key for DBM endpoints
export DD_SITE="datadoghq.com"        # Replace with your Datadog site
export NOW=$(date -u +%s000)          # Current time in milliseconds
export FROM=$(( NOW - 4*3600*1000 ))  # 4 hours ago in milliseconds
```

조직에 맞는 `DD_SITE` 값은 [Datadog 사이트][3]를 참조하세요.

## 쿼리 메트릭 {#query-metrics}

쿼리 메트릭은 정규화된 쿼리에 대한 집계된 성능 시계열입니다. 이 메트릭은 `query_signature`, `host`, `service` 및 기타 인프라 태그로 태그가 지정된 표준 Datadog 메트릭(예: `postgresql.queries.time`, `postgresql.queries.count`)으로 제공됩니다. [스칼라 메트릭 API][1]를 사용하여 조회하세요.

**엔드포인트:** `POST https://api.<DD_SITE>/api/v2/query/scalar`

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

| 필드 | 설명 |
|-------|-------------|
| `data.type` | `scalar_request` |여야 합니다.
| `data.attributes.from` / `to` | Unix 에포크 이후 **밀리초** 단위의 시간 범위 |
| `data.attributes.formulas[].formula` | 이름이 지정된 쿼리를 `name` 필드로 참조합니다 |
| `data.attributes.formulas[].limit` | 결과의 순위를 매기고 개수를 제한하며, `order` 값은 `desc` 또는 `asc` |입니다.
| `data.attributes.queries[].data_source` | `metrics` |여야 합니다.
| `data.attributes.queries[].query` | 메트릭 쿼리 문자열입니다. 태그로 범위를 지정하고(예: `{env:prod}`) `by {tag}`에 따라 그룹화합니다. 주요 DBM 메트릭: `postgresql.queries.time`, `postgresql.queries.count`, `postgresql.queries.errors`, `postgresql.queries.rows` |
| `data.attributes.queries[].aggregator` | 시간 범위를 스칼라로 축소하는 방법: `sum`, `avg`, `max` 또는 `min` |

응답 `columns` 배열에는 인덱스를 기준으로 서로 대응하는 `group` 열(`query_signature` 값 포함) 하나와 `number` 열(집계된 메트릭 값 포함) 하나가 포함되어 있습니다.

## 쿼리 샘플 {#query-samples}

쿼리 샘플은 Datadog Agent가 캡처한 활성 쿼리의 특정 시점 스냅샷입니다. 이 샘플은 `databasequery` 인덱스에 `dbm_type:activity` 레코드로 저장되며 로그 분석 목록 엔드포인트를 통해 액세스할 수 있습니다.

프로그래밍 방식으로 쿼리를 작성하기 전에 [쿼리 샘플 페이지][4]에서 대화형으로 검색 구문을 프로토타이핑하고 유효성을 검사할 수 있습니다.

**엔드포인트:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| 필드 | 설명 |
|-------|-------------|
| `list.indexes` | `["databasequery"]` |여야 합니다.
| `list.limit` | 반환할 이벤트 수(최대 1000개) |
| `list.search.query` | Datadog 검색 구문. `dbm_type:activity` 쿼리 샘플을 필터링합니다. `@db.query_signature:<sig>`, `service:<name>`, `env:<env>`, `host:<host>` 또는 `@db.instance:<instance>` |을 사용하여 결과를 좁히세요.
| `list.sorts` | 정렬 순서이며, `time.order` 값은 `desc` 또는 `asc` |입니다.
| `list.time.from` / `to` | Unix 에포크 이후 **밀리초** 단위의 시간 범위 |

`result.events`의 각 레코드에는 `event.custom.db`의 쿼리 세부 정보가 포함되며, 항목은 다음과 같습니다.

| 속성 | 설명 |
|-----------|-------------|
| `event.custom.db.statement` | 정규화된 SQL 텍스트 |
| `event.custom.db.query_signature` | 쿼리 서명 해시 |
| `event.custom.db.wait_event` | 활성 대기 이벤트 이름(있는 경우) |
| `event.custom.db.wait_event_type` | 대기 이벤트 범주(예: `Lock`, `IPC`) |
| `event.custom.db.rows` | 반환되거나 영향을 받은 행 수 |

## 실행 계획 {#explain-plans}

실행 계획은 Datadog Agent가 쿼리 샘플과 함께 지속적으로 캡처하는 쿼리 실행 계획입니다. 이 계획은 동일한 인덱스에 `dbm_type:plan` 레코드로 저장됩니다. `@db.query_signature`을 사용하여 특정 쿼리에 대한 계획을 검색하세요. 플래너가 시간이 지남에 따라 다른 전략을 선택한 경우 동일한 쿼리에 대해 여러 계획이 존재할 수 있습니다.

**엔드포인트:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| 필드 | 설명 |
|-------|-------------|
| `list.search.query` | `dbm_type:plan` 값으로 실행 계획을 필터링합니다. `@db.query_signature:<sig>`을 추가하여 특정 쿼리 |에 대한 계획을 검색합니다.

`result.events`의 각 레코드에는 `event.custom.db`의 계획 세부 정보가 포함되어 있으며, 여기에는 다음이 포함됩니다.

| 속성 | 설명 |
|-----------|-------------|
| `event.custom.db.statement` | 쿼리에 대한 정규화된 SQL 텍스트 |
| `event.custom.db.query_signature` | 쿼리 서명 해시 |
| `event.custom.db.plan.definition` | PostgreSQL JSON 실행 계획(문자열 인코딩됨) |
| `event.custom.db.plan.cost` | 플래너의 예상 총 비용 |
| `event.custom.db.plan.signature` | 동일한 쿼리에 대해 서로 다른 계획을 식별하는 데 사용되는 계획 구조의 해시 |
| `event.custom.db.plan.type` | `real`는 [SQL Server 실제 실행 계획][5]에 사용됩니다. Agent가 수집한 예상 계획에는 유형이 없습니다. |
| `event.custom.db.plan.source` | SQL Server 실제 실행 계획의 경우, 계획을 캡처한 Extended Events 이벤트: `xe_query_post_execution_plan_profile` 또는 `xe_query_post_execution_showplan` |

## 예: 순차 스캔이 포함된 상위 쿼리 식별 {#example-identify-top-queries-with-sequential-scans}

다음 예제는 세 가지 엔터티 유형을 모두 결합하여 실행 계획에 순차 스캔이 포함된 가장 영향력이 큰 쿼리 보고서를 생성합니다. 순차 스캔(전체 표 스캔)은 표의 모든 행을 읽으며 표 크기가 커짐에 따라 성능을 크게 저하시킬 수 있습니다.

접근 방식:
1. `postgresql.queries.time` 메트릭을 쿼리하여 총 실행 시간 기준 상위 100개 쿼리 찾기
2. 각 `query_signature`에 대해 DBM에서 가장 최근 실행 계획 가져오기
3. 계획 JSON에서 `Seq Scan` 노드를 구문 분석하고 표와 예상 비용 보고

### 전제 조건 {#prerequisites}

Python 3.8 이상 및 `requests` 라이브러리:

```shell
pip install requests
```

### 코드 {#code}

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

### 스크립트 실행 {#run-the-script}

```shell
export DD_SITE="datadoghq.com"       # Replace with your Datadog site
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"   # Must be an unscoped application key

python identify_sequential_scans.py
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/latest/metrics/#query-scalar-data-across-multiple-products
[2]: /ko/database_monitoring/setup_postgres/
[3]: /ko/getting_started/site/
[4]: https://app.datadoghq.com/databases/samples
[5]: /ko/database_monitoring/guide/sql_real_execution_plans/