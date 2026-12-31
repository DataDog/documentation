---
description: Datadogとのネイティブ連携がない社内ツール、カスタムパイプライン、オーケストレーターからのジョブを監視します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /data_observability/jobs_monitoring/openlineage/datadog_agent_for_openlineage/
  tag: ドキュメント
  text: OpenLineage プロキシ用の Datadog Agent をセットアップする
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: OpenLineage を使用したカスタムジョブ
---
## 概要 {#overview}

カスタムジョブは、[OpenLineage][1] 標準を使用して、ジョブおよびリネージイベントを Datadog に送信します。カスタムジョブを使用すると、次のことができます。

- 失敗したジョブや長時間実行されているジョブを検出する
- 失敗したジョブや長時間実行されているジョブの根本原因を特定して解決する
- データリネージを使用して、アップストリームの依存関係とダウンストリームのデータコンシューマーを把握する

次のような場合にカスタムジョブを使用します。

- 社内ツールやカスタム ETL スクリプトなど、Datadog がネイティブに連携していないシステムからリネージを取得する
- Datadog のネイティブ連携が利用できないジョブやオーケストレーターのリネージイベントを送信する

**注**: 設定を一元化し、すべてのアプリケーションに API キーを配布せずに済むよう、[Datadog Agent を OpenLineage プロキシとして設定する][4]ことができます。

## 前提条件 {#prerequisites}

- Datadog API キー。[API およびアプリケーションキー][6]を参照します。
- Your Datadog [site URL][3].このページの例では `datadoghq.com` を使用しています。ホスト名をサイトのインテークエンドポイントに置き換えます。

## ステップ 1: `START` イベントを送信する {#step-1-send-a-start-event}

[OpenLineage イベント][1]を Datadog に送信するには、次のいずれかの方法を使用します。

**注**: Datadog が実行イベントを処理するには、`jobType` [ジョブファセット][5]が必要です。

ジョブとそのデータセット間のリネージエッジも表示するには、イベントに `inputs` と `outputs` を含めます。データセットの名前空間は、各プラットフォームで Datadog が想定する形式と一致している必要があります。[データセットの命名規則](#dataset-naming-conventions)を参照します。

{{< tabs >}}
{{% tab "curl を使用した直接 HTTP 送信" %}}

生の [OpenLineage RunEvent](https://openlineage.io/docs/spec/run-cycle/) を JSON として Datadog のインテークエンドポイントに送信します。

```shell
curl -X POST "https://data-obs-intake.datadoghq.com/api/v1/lineage" \
  -H "Authorization: Bearer <DD_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
        "eventTime": "2024-01-01T10:00:00Z",
        "eventType": "START",
        "run": { "runId": "<RUN_UUID>" },
        "job": {
          "namespace": "<YOUR_NAMESPACE>",
          "name": "<YOUR_JOB_NAME>",
          "facets": {
            "jobType": {
              "_producer": "<YOUR_PRODUCER_ID>",
              "_schemaURL": "https://openlineage.io/spec/facets/2-0-3/JobTypeJobFacet.json",
              "processingType": "BATCH",
              "integration": "custom",
              "jobType": "JOB"
            }
          }
        },
        "inputs": [
          {
            "namespace": "postgres://demo-db.example.com:5432",
            "name": "orders.public.orders"
          }
        ],
        "outputs": [
          {
            "namespace": "snowflake://myorg-myaccount",
            "name": "ANALYTICS.PUBLIC.ORDERS"
          }
        ],
        "producer": "<YOUR_PRODUCER_ID>"
      }'
```

{{% /tab %}}

{{% tab "OpenLineage Python クライアント (HTTP トランスポート)" %}}

[OpenLineage Python クライアント](https://openlineage.io/docs/client/python)を手動で指定した HTTP トランスポートで使用します。

```python
from datetime import datetime
import uuid
from openlineage.client import OpenLineageClient, OpenLineageClientOptions
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run, InputDataset, OutputDataset
from openlineage.client.facet_v2 import job_type_job

client = OpenLineageClient(
    url="https://data-obs-intake.datadoghq.com",
    options=OpenLineageClientOptions(api_key="<DD_API_KEY>")
)

event = RunEvent(
    eventType=RunState.START,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(runId=str(uuid.uuid4())),
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    inputs=[
        InputDataset(
            namespace="postgres://demo-db.example.com:5432",
            name="orders.public.orders"
        )
    ],
    outputs=[
        OutputDataset(
            namespace="snowflake://myorg-myaccount",
            name="ANALYTICS.PUBLIC.ORDERS"
        )
    ],
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(event)
```

{{% /tab %}}

{{% tab "OpenLineage Python クライアント (Datadog トランスポート)" %}}

OpenLineage 1.37.0 以降では、自動設定と最適化されたイベント配信のために [Datadog トランスポート](https://openlineage.io/docs/client/python#datadog-transport)を使用します。

```python
from datetime import datetime
import uuid
from openlineage.client import OpenLineageClient
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run, InputDataset, OutputDataset
from openlineage.client.facet_v2 import job_type_job
from openlineage.client.transport.datadog import DatadogConfig, DatadogTransport

config = DatadogConfig(
    apiKey="<DD_API_KEY>",
    site="datadoghq.com"  # Change if using a different Datadog site
)

client = OpenLineageClient(transport=DatadogTransport(config))

event = RunEvent(
    eventType=RunState.START,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(runId=str(uuid.uuid4())),
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    inputs=[
        InputDataset(
            namespace="postgres://demo-db.example.com:5432",
            name="orders.public.orders"
        )
    ],
    outputs=[
        OutputDataset(
            namespace="snowflake://myorg-myaccount",
            name="ANALYTICS.PUBLIC.ORDERS"
        )
    ],
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(event)
```

`DatadogConfig` の代わりに環境変数を使用して Datadog トランスポートを設定することもできます:

```shell
export DD_API_KEY=<DD_API_KEY>
export DD_SITE=datadoghq.com
export OPENLINEAGE__TRANSPORT__TYPE=datadog
```

```python
client = OpenLineageClient.from_environment()
```

{{% /tab %}}
{{< /tabs >}}

Datadog は、同じ `runId` を持つ `COMPLETE` または `FAIL` イベントを受信するまで、`START` イベントの時点からジョブの実行を進行中として表示します。

**注**: `RUNNING` イベントはオプションです。これらのイベントは、実行を進行中としてマークしたり、そのステータスや所要時間を変更したりするものではありません。Datadogは、`RUNNING` イベントから `inputs`、`outputs`、および `parent` や `tags` などのファセットを、実行とそのリネージに引き続きマージします。

## ステップ 2: `COMPLETE` または `FAIL` イベントを送信する {#step-2-send-a-complete-or-fail-event}

ジョブが終了したら、`START` イベントと同じ `runId` を使用して `COMPLETE` または `FAIL` イベントを送信します。

{{< tabs >}}
{{% tab "curl を使用した直接 HTTP 送信" %}}

**成功**

```shell
curl -X POST "https://data-obs-intake.datadoghq.com/api/v1/lineage" \
  -H "Authorization: Bearer <DD_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
        "eventTime": "2024-01-01T10:05:00Z",
        "eventType": "COMPLETE",
        "run": { "runId": "<RUN_UUID>" },
        "job": {
          "namespace": "<YOUR_NAMESPACE>",
          "name": "<YOUR_JOB_NAME>",
          "facets": {
            "jobType": {
              "_producer": "<YOUR_PRODUCER_ID>",
              "_schemaURL": "https://openlineage.io/spec/facets/2-0-3/JobTypeJobFacet.json",
              "processingType": "BATCH",
              "integration": "custom",
              "jobType": "JOB"
            }
          }
        },
        "producer": "<YOUR_PRODUCER_ID>"
      }'
```

**失敗**

```shell
curl -X POST "https://data-obs-intake.datadoghq.com/api/v1/lineage" \
  -H "Authorization: Bearer <DD_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
        "eventTime": "2024-01-01T10:05:00Z",
        "eventType": "FAIL",
        "run": {
          "runId": "<RUN_UUID>",
          "facets": {
            "errorMessage": {
              "_producer": "<YOUR_PRODUCER_ID>",
              "_schemaURL": "https://openlineage.io/spec/facets/1-0-1/ErrorMessageRunFacet.json",
              "message": "Job failed: division by zero",
              "programmingLanguage": "Python",
              "stackTrace": "Traceback (most recent call last):\n  File \"job.py\", line 42, in run\n    result = total / count\nZeroDivisionError: division by zero"
            }
          }
        },
        "job": {
          "namespace": "<YOUR_NAMESPACE>",
          "name": "<YOUR_JOB_NAME>",
          "facets": {
            "jobType": {
              "_producer": "<YOUR_PRODUCER_ID>",
              "_schemaURL": "https://openlineage.io/spec/facets/2-0-3/JobTypeJobFacet.json",
              "processingType": "BATCH",
              "integration": "custom",
              "jobType": "JOB"
            }
          }
        },
        "producer": "<YOUR_PRODUCER_ID>"
      }'
```

{{% /tab %}}

{{% tab "OpenLineage Python クライアント (HTTP トランスポート)" %}}

**成功**

```python
from datetime import datetime
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run

complete_event = RunEvent(
    eventType=RunState.COMPLETE,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(runId="<RUN_UUID>"),  # same runId as START
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(complete_event)
```

**失敗**

```python
from datetime import datetime
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run
from openlineage.client.facet_v2 import error_message_run

fail_event = RunEvent(
    eventType=RunState.FAIL,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(
        runId="<RUN_UUID>",  # same runId as START
        facets={
            "errorMessage": error_message_run.ErrorMessageRunFacet(
                message="Job failed: division by zero",
                programmingLanguage="Python",
                stackTrace="Traceback (most recent call last):\n  File \"job.py\", line 42, in run\n    result = total / count\nZeroDivisionError: division by zero"
            )
        }
    ),
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(fail_event)
```

{{% /tab %}}

{{% tab "OpenLineage Python クライアント (Datadog トランスポート)" %}}

**成功**

```python
from datetime import datetime
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run
from openlineage.client.facet_v2 import job_type_job

complete_event = RunEvent(
    eventType=RunState.COMPLETE,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(runId="<RUN_UUID>"),  # same runId as START
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(complete_event)
```

**失敗**

```python
from datetime import datetime
from openlineage.client.event_v2 import RunEvent, RunState, Job, Run
from openlineage.client.facet_v2 import job_type_job, error_message_run

fail_event = RunEvent(
    eventType=RunState.FAIL,
    eventTime=datetime.utcnow().isoformat(),
    run=Run(
        runId="<RUN_UUID>",  # same runId as START
        facets={
            "errorMessage": error_message_run.ErrorMessageRunFacet(
                message="Job failed: division by zero",
                programmingLanguage="Python",
                stackTrace="Traceback (most recent call last):\n  File \"job.py\", line 42, in run\n    result = total / count\nZeroDivisionError: division by zero"
            )
        }
    ),
    job=Job(
        namespace="<YOUR_NAMESPACE>",
        name="<YOUR_JOB_NAME>",
        facets={
            "jobType": job_type_job.JobTypeJobFacet(
                processingType="BATCH",
                integration="custom",
                jobType="JOB"
            )
        }
    ),
    producer="<YOUR_PRODUCER_ID>"
)

client.emit(fail_event)
```

{{% /tab %}}
{{< /tabs >}}

## ステップ 3: Datadog で確認する {#step-3-verify-in-datadog}

イベントを送信した後、次のページで Datadog がイベントを受信して処理したことを確認します。

- [**[Jobs Overview] (ジョブの概要)**][7]: ジョブの実行が開始時刻、所要時間、ステータスとともに表示されることを確認します。
- [**[Lineage] (リネージ)**][9]: ジョブ名を検索して、ジョブとイベントに含まれるデータセットとの接続を確認します。
- [**[OpenLineage events] (OpenLineage イベント)**][12]: イベントの検証ステータスが `Ok`、`Warning`、`Error` のいずれかを確認します。イベントを選択して Datadog が受信した実際のペイロードを表示するか、検証ステータスでフィルタリングして、正常に処理されなかったイベントの問題を調査します。他の 2 つのビューで結果が期待どおりに表示されない場合は、ここから確認します。

## ジョブ実行とログの関連付け {#correlate-logs-with-job-runs}

アプリケーションログを Datadog のジョブ実行と関連付けるには、`@openlineage.run_id` 属性に OpenLineage の実行 ID を含めてログを出力します。その値を、OpenLineage の実行イベントで送信するものと同じ `runId` に設定します。Datadog はこの属性を使用して、ログを対応するジョブ実行に関連付けます。

実行 ID をどのように付与するかは、ログの設定によって異なります。カスタム属性を含むログを Datadog に送信する方法の詳細については、[ログ収集とインテグレーション][10]を参照します。

## データセットの命名規則 {#dataset-naming-conventions}

カスタムジョブのリネージを Datadog のネイティブインテグレーションで既に追跡されているデータセットに接続するには、そのプラットフォームで Datadog が想定する正確な `namespace` と `name` を使用し、イベントに `inputs` と `outputs` を含めます。例えば、カスタムジョブの `outputs` で Snowflake テーブルを参照する際、正しい名前空間と名前を使用すると、リネージグラフ内の既存のデータセットノードにリンクされます。

Datadog はデータセットをアカウント、データベース、スキーマ、テーブルの階層に対応付けます。名前の構成要素が想定より少ない場合 (例: `database.schema.table` ではなく `database.table`)、Datadog はリネージグラフ内の最も近い上位ノードにフォールバックします。

| プラットフォーム   | 名前空間                                        | 名前                          |
| ---------- | ------------------------------------------------ | ----------------------------- |
| BigQuery   | `bigquery`                                       | `{project}.{dataset}.{table}` |
| Snowflake  | `snowflake://{org}-{account}`                    | `{database}.{schema}.{table}` |
| Redshift   | `redshift://{aws_account_id}:{region}:{cluster}` | `{database}.{schema}.{table}` |
| PostgreSQL | `postgres://{host}:{port}`                       | `{database}.{schema}.{table}` |
| Databricks | `databricks://{workspace-url}`                   | `{database}.{schema}.{table}` |
| Trino      | `trino://{host}:{port}`                          | `{catalog}.{schema}.{table}`  |
| AWS Glue   | `arn:aws:glue:{region}:{accountId}`              | `{database}.{table}`          |
| S3         | `s3://{bucket}`                                  | `{path}`                      |

ここに記載されていないプラットフォームについては、[OpenLineage の命名規則][8]に従います。

次の例は、PostgreSQL テーブルから読み取り、Snowflake テーブルに書き込むジョブを示しています。

```json
"inputs": [
  {
    "namespace": "postgres://db.example.com:5432",
    "name": "mydb.public.raw_orders"
  }
],
"outputs": [
  {
    "namespace": "snowflake://myorg-myaccount",
    "name": "ANALYTICS.PUBLIC.ORDERS"
  }
]
```

**注**: データセットの名前空間が認識されない場合、Datadog はそのデータセットのリネージノードを作成しますが、Data Observability には表示しません。データセットをカタログおよびリネージグラフに表示させるには、認識される名前空間形式を使用します。

## サポートされているファセット {#supported-facets}

ファセットは、OpenLineage イベントに付加される構造化されたメタデータです。各ファセットには、`_producer` (それを生成したシステムを識別する URI) と `_schemaURL` (その JSON スキーマを参照する URI) が必要です。

### `JobTypeJobFacet`{#jobtypejobfacet}

`jobType`ジョブファセットは**必須**です。これは、Datadog がジョブをどのように分類して表示するかを決定します。

#### `integration`値 {#integration-values}

ネイティブ統合でまだサポートされていないテクノロジーで実行されるジョブについては、ネイティブ統合用に予約されていない値(例: `my-pipeline`)を使用します。この値は、ジョブの種類を示すために Datadog 全体で使用されます。以下の予約値は、Datadog のネイティブ統合によって使用されます。カスタムジョブに予約値を使用すると、予期しない動作が発生する可能性があり、サポートされていません。

| 値 | プラットフォーム |
| -------------- | -------------------------------------------------------------------- |
| `<YOUR_VALUE>` | カスタムプラットフォームまたはサポートされていないプラットフォーム |
| `SPARK`        | Apache Spark (ネイティブ統合のみ。カスタムジョブには使用しないでください) |
| `AIRFLOW`      | Apache Airflow |
| `DBT`          | dbt                                                                 |
| `BIGQUERY`     | Google BigQuery                                                     |
| `SNOWFLAKE`    | Snowflake |
| `TRINO`        | Trino                                                                |
| `ICEBERG`      | Apache Iceberg                                                      |
| `TABLEAU`      | Tableau |

#### `processingType` 値 {#processingtype-values}

`BATCH` または `STREAMING`。

#### `jobType`値 {#jobtype-values}

一般的な値には、`JOB`、`TASK`、`DAG`、`MODEL`、`COMMAND`、および`QUERY`が含まれます。

**注**: `jobType`が`QUERY`に設定されている場合、Datadogはそのジョブのリネージノードを生成しません。

### その他のサポートされているファセット {#other-supported-facets}

| ファセット | Datadog の動作 |
| -------------- | ---------------------------------------------------------------------------------- |
| `parent`       | リネージグラフ内に親ジョブと子ジョブの階層を作成します |
| `errorMessage` | `error.message` および `error.stack` タグを含むエラースパンを生成します |
| `tags`         | ジョブまたは実行にカスタムタグを追加し、`_dd.ol_service` の値は Datadog のサービス名にマッピングされます |
| `sql`          | SQL クエリを解析およびマスクし、クエリイベントを生成します |

**注**: [`tags` ファセット][2] 内の各タグには、`key`、`value`、`source` を含める必要があります。

カスタム OpenLineage タグを Data Job Monitors で使用できるようにするには、`source` を正確に `USER` に設定します。`source` が欠落しているか異なるタグは、カスタムタグとして Data Job Monitors では使用できません。

`job.facets.tags` と `run.facets.tags` のタグは動作が異なります: 

- **ジョブファセットタグ**: 基盤となるジョブトレースにタグとして追加されるため、\[Jobs Overview\](ジョブの概要) ページや [Trace Explorer][11] でそれらを使用してフィルタリングできます。`source` が `USER` の場合、それらは Data Job Monitors でも使用できます。`team` や `owner` など、安定したジョブプロパティにはジョブファセットタグを使用します。
- **実行ファセットタグ**: `source` が `USER` の場合、Data Job Monitors で使用できます。それらは、\[Jobs Overview\] ページや [Trace Explorer][11] で検索およびフィルタリングするための個別のタグとしては追加されません。実行ごとに異なる可能性のある値には、実行ファセットタグを使用します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openlineage.io/docs/spec/run-cycle/
[2]: https://openlineage.io/spec/facets/1-0-0/TagsRunFacet.json
[3]: /ja/getting_started/site/#access-the-datadog-site
[4]: /ja/data_observability/jobs_monitoring/openlineage/datadog_agent_for_openlineage/
[5]: https://openlineage.io/docs/spec/facets/job-facets/job-type/
[6]: /ja/account_management/api-app-keys/
[7]: https://app.datadoghq.com/data-jobs
[8]: https://openlineage.io/docs/spec/naming/
[9]: https://app.datadoghq.com/data-obs/lineage
[10]: /ja/logs/log_collection/
[11]: /ja/tracing/trace_explorer/?tab=listview
[12]: https://app.datadoghq.com/data-obs/settings/open-lineage