---
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: データベースモニタリング
- link: /database_monitoring/query_metrics/
  tag: ドキュメント
  text: クエリメトリクスの調査
- link: /database_monitoring/query_samples/
  tag: ドキュメント
  text: クエリサンプルと実行計画
- link: /api/latest/metrics/
  tag: ドキュメント
  text: メトリクスAPI
title: Database Monitoring APIを使用したアプリケーションの構築
---
Database Monitoring データには Datadog API を通じてアクセスでき、この API を使用してカスタムツールや自動分析パイプラインを構築し、外部システムと連携できます。このガイドでは、DBMがキャプチャするデータエンティティ、APIを通じてそれぞれをクエリする方法、およびそれらを組み合わせてクエリパフォーマンスに関する疑問に答える方法について説明します。

## データエンティティ {#data-entities}

DBMは3種類の異なるデータを収集しており、それぞれ異なるエンドポイントからアクセス可能です。

| エンティティ | 説明 | API |
|--------|-------------|-----|
| **クエリメトリクス** | `query_signature`および`database_instance` | でタグ付けされた、正規化されたクエリごとの集計済みパフォーマンス時系列データ|
| **クエリサンプル** | Datadog Agentによって収集された、ある時点で実行中のクエリのスナップショット | DBMログ分析エンドポイント |
| **実行計画** | クエリサンプルとともに継続的に収集されるクエリ実行計画 | DBMログ分析エンドポイント |

3つのエンティティタイプすべてにおいて、以下の2つのフィールドが結合キーとして機能します。

- `query_signature` — どのホストで実行されたかに関係なくクエリを一意に識別する、正規化されたSQLテキストのハッシュ
- `database_instance` — 特定のデータベースインスタンスを識別し、同じクエリが複数のインスタンスで実行される場合に、同じホストのメトリクスとサンプルを関連付けるために使用します。

## 始める前に {#before-you-begin}

- [Database Monitoring の設定][2]を完了している必要があります。
- **Datadog APIキー**と**スコープなしのアプリケーションキー**が必要です。DBM ログ分析エンドポイントには `built_in_features` スコープが必要で、このスコープはスコープなしのアプリケーションキーでのみ利用できます。
  - {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}} で API キーを探すか、作成します。
  - {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Application Keys{{< /ui >}} でアプリケーションキーを探すか、作成します。

以下の例を実行する前に、これらの環境変数を設定します。

```shell
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"    # Must be an unscoped application key for DBM endpoints
export DD_SITE="datadoghq.com"        # Replace with your Datadog site
export NOW=$(date -u +%s000)          # Current time in milliseconds
export FROM=$(( NOW - 4*3600*1000 ))  # 4 hours ago in milliseconds
```

組織に適した `DD_SITE` の値については、[Datadog サイト][3]を参照します。

## クエリメトリクス {#query-metrics}

クエリメトリクスは、正規化されたクエリに関する集計済みのパフォーマンス時系列データです。これらは、`query_signature`、`host`、`service`、およびその他のインフラストラクチャタグでタグ付けされた標準の Datadog メトリクス(例: `postgresql.queries.time`、`postgresql.queries.count`)として利用できます。取得には[スカラーメトリクス API][1]を使用します。

**エンドポイント:** `POST https://api.<DD_SITE>/api/v2/query/scalar`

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

| フィールド | 説明 |
|-------|-------------|
| `data.type` | `scalar_request` | である必要があります
| `data.attributes.from` / `to` | Unixエポックからの **ミリ秒** 単位の時間範囲 |
| `data.attributes.formulas[].formula` | 名前付きクエリをその `name` フィールドで参照します |
| `data.attributes.formulas[].limit` | 結果をランク付けおよび制限します。`order` は `desc` または `asc` | です
| `data.attributes.queries[].data_source` | `metrics` | である必要があります
| `data.attributes.queries[].query` | メトリクスクエリ文字列。タグでスコープを指定し（例: `{env:prod}`）、`by {tag}` でグループ化します。主要な DBM メトリクス: `postgresql.queries.time`、`postgresql.queries.count`、`postgresql.queries.errors`、`postgresql.queries.rows` |
| `data.attributes.queries[].aggregator` | 時間範囲をスカラーに集約する方法: `sum`、`avg`、`max`、または `min` |

応答の `columns` 配列には、`query_signature` の値を含む `group` 列と、集計されたメトリクス値を含む `number` 列が 1 列ずつ含まれ、インデックスで対応付けられています。

## クエリサンプル {#query-samples}

クエリサンプルは、Datadog Agent によって取得されたアクティブなクエリの特定時点におけるスナップショットです。これらは `dbm_type:activity` レコードとして `databasequery` インデックスに保存され、ログ分析リストエンドポイントからアクセスできます。

プログラムでクエリを作成する前に、[クエリサンプルページ][4]で検索構文のプロトタイプを対話的に作成し、検証できます。

**エンドポイント:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| フィールド | 説明 |
|-------|-------------|
| `list.indexes` | `["databasequery"]` | である必要があります
| `list.limit` |  返すイベントの数（最大 1000） |
| `list.search.query` |  Datadog 検索構文。`dbm_type:activity`でクエリサンプルに絞り込みます。`@db.query_signature:<sig>`、`service:<name>`、`env:<env>`、`host:<host>`、または `@db.instance:<instance>` | を使用して結果を絞り込みます。
| `list.sorts` |  並べ替え順序。`time.order` は `desc` または `asc` | です。
| `list.time.from` / `to` | Unixエポックからの経過時間を**ミリ秒**で指定した期間|

`result.events`内の各レコードには、`event.custom.db`に次のようなクエリの詳細が含まれています。

|  属性 |  説明 |
|-----------|-------------|
| `event.custom.db.statement` |  正規化された SQL テキスト |
| `event.custom.db.query_signature` | クエリシグネチャハッシュ |
| `event.custom.db.wait_event` |  アクティブな待機イベント名（存在する場合） |
| `event.custom.db.wait_event_type` |  待機イベントカテゴリ（例: `Lock`、`IPC`） |
| `event.custom.db.rows` |  返された、または影響を受けた行数 |

##  実行計画 {#explain-plans}

実行計画とは、Datadog Agentがクエリサンプルとともに継続的に取得するクエリの実行計画です。これらは `dbm_type:plan` レコードとして同じインデックスに保存されます。`@db.query_signature` を使用して、特定のクエリの実行計画を取得します。プランナーが時間の経過とともに異なる戦略を選択した場合、同じクエリに対して複数のプランが存在する可能性があります。

**エンドポイント:** `POST https://app.<DD_SITE>/api/v1/logs-analytics/list?type=databasequery`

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

| フィールド | 説明 |
|-------|-------------|
| `list.search.query` | `dbm_type:plan`で実行計画に絞り込みます。`@db.query_signature:<sig>`を追加すると、特定のクエリ|の実行計画を取得できます。

`result.events`内の各レコードには、`event.custom.db`に次のような実行計画の詳細が含まれています。

| 属性 | 説明 |
|-----------|-------------|
| `event.custom.db.statement` | クエリの正規化されたSQLテキスト |
| `event.custom.db.query_signature` | クエリシグネチャハッシュ |
| `event.custom.db.plan.definition` | PostgreSQLのJSON形式の実行計画（文字列としてエンコード済み） |
| `event.custom.db.plan.cost` | プランナーによる推定総コスト |
| `event.custom.db.plan.signature` | プラン構造のハッシュ。同一クエリに対する異なるプランを識別するために使用されます |
| `event.custom.db.plan.type` | `real` [SQL Serverの実際の実行プラン][5]用。Agentによって収集された推定プランには、タイプ | がありません。
| `event.custom.db.plan.source` | SQL Serverの実際の実行プランの場合、プランを取得した拡張イベント（Extended Events）：`xe_query_post_execution_plan_profile` または `xe_query_post_execution_showplan` |

## 例: シーケンシャルスキャンを含む上位クエリの特定 {#example-identify-top-queries-with-sequential-scans}

以下の例では、これら 3 つのエンティティタイプすべてを組み合わせて、実行計画にシーケンシャルスキャンが含まれる最も影響の大きいクエリのレポートを作成します。シーケンシャルスキャン (フルテーブルスキャン) はテーブル内のすべての行を読み取るため、テーブルサイズが大きくなるにつれてパフォーマンスが大幅に低下する可能性があります。

アプローチ: 
1. クエリ `postgresql.queries.time` メトリクスを照会し、合計実行時間の上位 100 件のクエリを特定します
2. 各 `query_signature` について、DBM から最新の実行計画を取得します
3. 計画の JSON を解析して `Seq Scan` ノードを抽出し、テーブルと推定コストを報告します

### 前提条件 {#prerequisites}

Python 3.8 以降と `requests` ライブラリ: 

```shell
pip install requests
```

### コード {#code}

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

### スクリプトを実行 {#run-the-script}

```shell
export DD_SITE="datadoghq.com"       # Replace with your Datadog site
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"   # Must be an unscoped application key

python identify_sequential_scans.py
```

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/metrics/#query-scalar-data-across-multiple-products
[2]: /ja/database_monitoring/setup_postgres/
[3]: /ja/getting_started/site/
[4]: https://app.datadoghq.com/databases/samples
[5]: /ja/database_monitoring/guide/sql_real_execution_plans/