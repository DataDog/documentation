---
aliases:
- /ja/database_monitoring/custom_metrics/exploring_custom_metrics
description: custom_queriesオプションを使用して、独自のデータベーステーブルからメトリクスを収集し、Database Monitoringで表示してください。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /metrics/types/
  tag: ドキュメント
  text: メトリクスタイプ
title: Database MonitoringのCustom Metrics
---
`custom_queries`を使用して、Agentのデータベースユーザーが読み取れる任意のテーブルからメトリクスを収集してください。これにより、Database Monitoringが標準で収集するクエリパフォーマンスメトリクスに加えて、アプリケーションの状態を記録するテーブル、ビジネスカウンター、キューの深さなどのデータもDatadogで利用できるようになります。

## はじめに {#before-you-begin}

Datadog Agentがインストールされ、データベースインテグレーションが構成されている必要があります。Agentのデータベースユーザーには、クエリを実行するすべてのテーブルに対する`SELECT`が必要です。

## 構成 {#configuration}

インテグレーションの`conf.yaml`ファイルに`custom_queries`を追加してください。リスト内の各エントリは1つのSQLクエリを実行し、その出力列をメトリクスまたはタグにマッピングします。

| オプション | 必須 | 説明 |
| --- | --- | --- |
| `metric_prefix` | いいえ | このクエリによって出力されるすべてのメトリクスは、このプレフィックスで始まります。|
| `query` | はい | 実行するSQL。返されたすべての行が評価されます。複数行のクエリにはパイプ文字（`\|`）を使用してください。|
| `columns` | はい | クエリの`SELECT`と同じ順序の列のリスト。各列には`name`と`type`が必要です。`type`を`gauge`、`count`、`rate`、またはその他の[メトリクスタイプ][1]に設定してメトリクスを出力するか、`tag`に設定して列の値をこのクエリからのすべてのメトリクスのタグとして適用してください。|
| `tags` | いいえ | このクエリからのすべてのメトリクスに適用される静的タグのリスト。|
| `collection_interval` | いいえ | Agentがクエリを実行する頻度（秒単位）。デフォルト：15秒ごと。|

`metric_prefix`を設定した場合、メトリクス名は`<metric_prefix>.<column_name>`になります。それ以外の場合は、インテグレーションのデフォルトのプレフィックスが適用されます。たとえば、Postgres メトリクスは `postgresql.<column_name>` という名前になり、MySQL メトリクスは `<column_name>` という名前になります。

**注:**
- `columns` エントリの数は、クエリによって返される列の数と等しい必要があります。
- `columns` エントリの順序は、クエリによって返される列の順序と一致する必要があります。
- `columns` 内の少なくとも1つのエントリは、メトリクスタイプである必要があります（`tag` ではありません）。

### 列タイプ {#column-types}

カスタムクエリの各列には、メトリクスの集計方法と表示方法を制御するタイプが割り当てられます。

| タイプ | 説明 |
| --- | --- |
| `gauge` | 増減する可能性のある値（テーブルサイズなど）。|
| `count` | 前回の収集以降のイベント数。|
| `rate` | 1秒あたりのレート。|
| `monotonic_count` | 増加のみするカウンター。|
| `monotonic_gauge` | 単調増加するゲージ。|
| `temporal_percent` | 時間の割合。|
| `time_elapsed` | 時間単位での期間。|
| `tag` | メトリクスをグループ化またはフィルタリングするために使用され、単独のグラフとしてはプロットされません。|

`count` 列と `monotonic_count` 列は `sum` として集計されます。他のすべてのメトリクスタイプは `avg` として集計されます。

## 例 {#examples}

{{< tabs >}}
{{% tab "PostgreSQL" %}}

`custom_queries` を `postgres.d/conf.yaml` ファイルに追加してください。

クエリが `datadog` ユーザーがまだアクセスできないテーブルから読み取る場合は、最初に権限を付与してください。

```sql
GRANT SELECT ON <TABLE_NAME> TO datadog;
```

**例：** 次の `company` テーブルには従業員レコードが含まれています：

```text
id | name  | age | address    | salary
---------------------------------------
1  | Paul  | 32  | California | 20000
2  | Allen | 25  | Texas      | 30000
3  | Teddy | 23  | Norway     | 45000
```

`age` および `salary` をメトリクスとして収集し、`name` および `address` をタグとして使用するには：

```yaml
custom_queries:
  - metric_prefix: postgresql.employee
    query: SELECT age, salary, name, address FROM company
    columns:
      - name: employee_age
        type: gauge
      - name: employee_salary
        type: gauge
      - name: name
        type: tag
      - name: address
        type: tag
    tags:
      - source:hr_db
```

ファイルを更新した後、[Agent を再起動][2]してください。

完全な構成リファレンスについては、[Postgres カスタムメトリクス収集][3]を参照してください。

[2]: /ja/agent/configuration/agent-commands/#restart-the-agent
[3]: /ja/integrations/faq/postgres-custom-metric-collection-explained/
{{% /tab %}}

{{% tab "MySQL" %}}

`custom_queries` を `mysql.d/conf.yaml` ファイルに追加してください。

**重要：** すべてのテーブル参照には、データベース名（`database_name.table_name`）を含める必要があります。データベース名を省略すると、Agent は `No database selected` というエラーで失敗します。

**例：** `testdb` データベース内の次の `company` テーブルには、従業員レコードが含まれています：

```text
id | name  | age | address    | salary
---------------------------------------
1  | Paul  | 32  | California | 20000
2  | Allen | 25  | Texas      | 30000
3  | Teddy | 23  | Norway     | 45000
```

`age` および `salary` をメトリクスとして収集し、`name` および `address` をタグとして使用するには：

```yaml
custom_queries:
  - metric_prefix: mysql.employee
    query: SELECT age, salary, name, address FROM testdb.company
    columns:
      - name: employee_age
        type: gauge
      - name: employee_salary
        type: gauge
      - name: name
        type: tag
      - name: address
        type: tag
    tags:
      - source:hr_db
```

ファイルを更新した後、[Agent を再起動][2]してください。

完全な構成リファレンスについては、[MySQL カスタムクエリ][3]を参照してください。

[2]: /ja/agent/configuration/agent-commands/#restart-the-agent
[3]: /ja/integrations/guide/mysql-custom-queries/
{{% /tab %}}

{{% tab "SQL Server" %}}

SQL Server は、カスタムメトリクスを収集するための [カスタムクエリ](#custom-queries) または [パフォーマンスカウンター](#performance-counters) という 2 つのアプローチをサポートしています。

### カスタムクエリ {#custom-queries}

任意のテーブルからメトリクスを収集するには、`custom_queries` を `sqlserver.d/conf.yaml` ファイルに追加してください。

**例：** `testdb` 内の次の `company` テーブルには、従業員レコードが含まれています：

```text
id | name  | age | address    | salary
---------------------------------------
1  | Paul  | 32  | California | 20000
2  | Allen | 25  | Texas      | 30000
3  | Teddy | 23  | Norway     | 45000
```

`age` および `salary` をメトリクスとして収集し、`name` および `address` をタグとして使用するには：

```yaml
custom_queries:
  - metric_prefix: sqlserver.employee
    query: SELECT age, salary, name, address FROM testdb.dbo.company
    columns:
      - name: employee_age
        type: gauge
      - name: employee_salary
        type: gauge
      - name: name
        type: tag
      - name: address
        type: tag
    tags:
      - source:hr_db
```

### パフォーマンスカウンター {#performance-counters}

`custom_metrics` を使用して、`sys.dm_os_performance_counters` およびその他のシステム DMV からメトリクスを収集してください。

```yaml
custom_metrics:
  - name: sqlserver.clr.execution
    counter_name: CLR Execution
```

| オプション | 必須 | 説明 |
| --- | --- | --- |
| `name` | はい | Datadog でのメトリクス名。|
| `counter_name` | はい | `sys.dm_os_performance_counters` からのカウンター名。|
| `instance_name` | いいえ | 特定のカウンターインスタンス。`ALL` を使用してすべてのインスタンスを収集してください（`tag_by` が必要です）。|
| `tag_by` | いいえ | `instance_name: ALL` の際にインスタンスを区別するために使用されるタグ名。|

ファイルを更新した後、[Agent を再起動][2]してください。

パフォーマンスカウンターの詳細や従来のストアドプロシージャメソッドを含む完全な構成リファレンスについては、[SQL Server カスタムメトリクスの収集][3]を参照してください。

[2]: /ja/agent/configuration/agent-commands/#restart-the-agent
[3]: /ja/integrations/guide/collect-sql-server-custom-metrics/
{{% /tab %}}
{{< /tabs >}}

## 検証 {#validation}

Agent の実行後、[Metrics Explorer][4] でメトリクスを検索してください。

構成エラーをチェックするには、[Agent の status サブコマンドを実行][5]し、Checks セクションで該当するインテグレーションを探してください。

```text
postgres
--------
  - instance #0 [ERROR]: 'Missing metric_prefix parameter in custom_queries'
  - Collected 0 metrics, 0 events & 0 service checks
```

## カスタムメトリクスの探索{#explore-custom-metrics}

{{< ui >}}Custom Metrics{{< /ui >}} セクションはデータベースインスタンス詳細ページに表示され、Datadog Agent の構成で定義したカスタムクエリの時系列グラフを表示します。

Datadog Agent のデータベースインテグレーションで `custom_queries` を構成している場合、このセクションはそれらのクエリを自動的に検出し、各メトリクス列を時系列グラフとして可視化します。グラフは現在のデータベースインスタンスにスコープされます。これにより、ビジネス固有または環境固有のデータベースメトリクスを、標準の Database Monitoring のメトリクスと並べて一元的に監視できます。カスタムクエリが構成されていない場合、Custom Metrics セクションは非表示になります。

### Agent の構成例 {#example-agent-configuration}

以下の PostgreSQL の例では、テーブルサイズとテーブルごとの行数を追跡します。

```yaml
init_config:

instances:
  - dbm: true
    host: localhost
    port: 5432
    username: datadog
    password: <PASSWORD>
    custom_queries:
      - metric_prefix: postgresql.custom
        query: |
          SELECT
            table_name,
            pg_total_relation_size(quote_ident(table_name)) AS total_bytes,
            n_live_tup                                       AS live_rows,
            n_dead_tup                                       AS dead_rows
          FROM information_schema.tables
          JOIN pg_stat_user_tables USING (table_name)
          WHERE table_schema = 'public'
        columns:
          - name: table_name
            type: tag
          - name: total_bytes
            type: gauge
          - name: live_rows
            type: gauge
          - name: dead_rows
            type: gauge
        collection_interval: 60
        tags:
          - env:production
          - service:my-app
```

この構成により、それぞれ `table_name` ごとに内訳が示された 3 つのメトリクスが生成されます。

- `postgresql.custom.total_bytes`
- `postgresql.custom.live_rows`
- `postgresql.custom.dead_rows`

これら 3 つすべてが、インスタンス詳細ページの Custom Metrics セクションに個別の時系列グラフとして表示されます。

### ソース SQL を表示する {#view-the-source-sql}

各グラフの右上隅には {{< ui >}}View SQL query{{< /ui >}} ボタンがあります。このボタンをクリックすると、メトリクスを生成する生の SQL ステートメントが表示されるため、何を測定しているかを理解し、監査することができます。

### 収集間隔 {#collection-interval}

セクションのサブタイトルには、メトリクスの収集頻度が表示されます（例:「collected every 15s」）。間隔が異なる複数のカスタムクエリがある場合は、その範囲が表示されます（例:「collected every 15s-60s」）。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/types/
[4]: /ja/metrics/explorer/
[5]: /ja/agent/configuration/agent-commands/#agent-status-and-information