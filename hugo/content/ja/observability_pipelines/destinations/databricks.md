---
description: Databricks (Zerobus) 宛先を使用して、Databricks Unity Catalog テーブルにログを送信する方法を説明します。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Databricks (Zerobus) 宛先
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の Databricks (Zerobus) 宛先を使用して、ログを Databricks Unity Catalog テーブルに送信します。宛先はログを [Zerobus Ingest API][1] にストリーミングし、OAuth サービス プリンシパルを使用して Databricks に認証します。

## 前提条件 {#prerequisites}

Databricks (Zerobus) 宛先を構成する前に、次のことを行う必要があります。

- [Observability Pipelines Worker がログを書き込む Unity Catalog スキーマとテーブル](#set-up-a-schema-and-table)のセットアップ。
- [Worker が Databricks に認証するために使用するサービス プリンシパル](#set-up-a-service-principal)のセットアップ。このサービス プリンシパルには、テーブルの読み取りおよび書き込みの権限が必要です。

### スキーマとテーブルのセットアップ{#set-up-a-schema-and-table}

このセクションの SQL 例では、次のプレースホルダーを使用します。

| プレースホルダー               | 説明                                | 例                    |
|---------------------------|--------------------------------------------|----------------------------|
| `<USER>`                  | スキーマとテーブルを作成するユーザー。| `databricks-user@example.com` |
| `<CATALOG_NAME>`          | Unity Catalog 名。                   | `main`                     |
| `<SCHEMA_NAME>`           | スキーマ名。                          | `obs_pipelines`            |
| `<TABLE_NAME>`            | テーブル名。                           | `apache_common_logs`       |
| `<YOUR_MANAGED_LOCATION>` | (オプション) 管理された場所の URI。      | `s3://your-bucket/managed` |

**注意**: `GRANT` コマンドは Databricks ワークスペース管理者によって実行される必要があります。

Databricks ワークスペース内で以下を行います。

1. Databricks ワークスペース管理者でない場合は、管理者に次のコマンドを実行して、スキーマを作成する権限をユーザーに付与してもらってください。
    ```sql
    GRANT CREATE SCHEMA ON CATALOG <CATALOG_NAME> TO <USER>;
    ```

1. スキーマを作成します。
    ```sql
    CREATE SCHEMA IF NOT EXISTS <CATALOG_NAME>.<SCHEMA_NAME>
    MANAGED LOCATION '<YOUR_MANAGED_LOCATION>';
    ```
    - **Note**: `MANAGED LOCATION` is optional. See Databricks' [Create Schemas][2] documentation for more information.

1. 管理者ユーザーでない場合は、管理者に次のコマンドを実行して、スキーマでテーブルを作成する権限をユーザーに付与してもらってください。
    ```sql
    GRANT CREATE TABLE ON SCHEMA <CATALOG_NAME>.<SCHEMA_NAME> TO <USER>;
    ```

1. Observability Pipelines がログデータを書き込むテーブルを作成するために、次のコマンドを実行します。
    ```sql
    CREATE TABLE <CATALOG_NAME>.<SCHEMA_NAME>.<TABLE_NAME> (
      host STRING,
      message STRING,
      service STRING,
      source_type STRING,
      timestamp TIMESTAMP
    );
    ```
    - See Databricks' [Create a Unity Catalog Managed Table][3] documentation for more information.

完全修飾テーブル名は `catalog.schema.table` で、たとえば `main.obs_pipelines.apache_common_logs` です。これは、Observability Pipelines Databricks の宛先をセットアップする際に {{< ui >}}Table Name{{< /ui >}} に入力する値です。

### サービスプリンシパルのセットアップ{#set-up-a-service-principal}

Databricks の [Zerobus Ingest API][1] は OAuth 認証を使用します。サービスプリンシパルを作成すると、OAuth クライアントシークレットが生成され、OAuth クライアント ID はサービスプリンシパルの UUID になります。

サービスプリンシパルを作成するには、以下を行います。

1. Databricks ワークスペースで、[**User Settings**] (ユーザー設定) > [**Identity and access**] (アイデンティティとアクセス) > [**Service principals**] (サービスプリンシパル) に移動します。
1. [**Add service principal**] (サービスプリンシパルを追加) をクリックします。
1. サービスプリンシパルが作成された後、そのための OAuth シークレットを生成します。
    - サービスプリンシパルの**アプリケーション ID** (クライアント ID) と OAuth クライアントシークレットをメモしておいてください。Observability Pipelines Databricks の宛先を構成する際に、両方が必要です。
1. Databricks でこの SQL を実行して、サービスプリンシパルにカタログ、スキーマ、およびテーブルへのアクセスを付与します。`<SERVICE_PRINCIPAL_UUID>` を前のステップでメモしたサービスプリンシパルのアプリケーション ID で置き換えます。
    ```sql
    GRANT USE CATALOG ON CATALOG <CATALOG_NAME> TO <SERVICE_PRINCIPAL_UUID>;
    GRANT USE SCHEMA ON SCHEMA <CATALOG_NAME>.<SCHEMA_NAME> TO <SERVICE_PRINCIPAL_UUID>;
    GRANT SELECT, MODIFY ON TABLE <CATALOG_NAME>.<SCHEMA_NAME>.<TABLE_NAME> TO <SERVICE_PRINCIPAL_UUID>;
    ```

詳細については、Databricks の「[アカウントにサービスプリンシパルを追加する][4]」および「[オブジェクトに対する権限を付与する][5]」のドキュメントを参照してください。

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: OAuth クライアントシークレットの識別子のみを入力します。実際の値は入力<b>しない</b>でください。</div>

[パイプラインをセットアップする][6]ときに、Databricks (Zerobus) 宛先を構成します。パイプラインのセットアップは、[UI][7] で、[API][8] を使用して、または [Terraform][9] で行えます。このセクションの手順では、UI を使用しています。

**注**: テーブルスキーマに存在しないログフィールドは削除されます。たとえば、ログに `id`、`name`、`host` というフィールドがあり、テーブルスキーマに `name` と `host` という列しか含まれていない場合、`id` フィールドは削除され、テーブルには書き込まれません。

パイプライン UI で Databricks (Zerobus) 宛先を選択した後:

<div class="alert alert-warning">

<ul>
<li>Databricks (Zerobus) は、文字列形式のタイムスタンプを Databricks の <a href="https://docs.databricks.com/aws/en/sql/language-manual/data-types/timestamp-type"><code>TIMESTAMP</code> 型</a>に変換しません。テーブルがタイムスタンプ列を使用している場合は、「<a href="#convert-string-timestamps-to-timestamp-format">文字列タイムスタンプをタイムスタンプ形式に変換する</a>」で詳細をご覧ください。

<li> ログフィールドの値は、テーブルスキーマ内の対応する列のデータ型と一致している必要があります。詳細については、「<a href="#data-type-of-log-field-values">ログフィールド値のデータ型</a>」を参照してください。
</ul>
</div>

1. Databricks ワークスペースの [{{< ui >}}Ingestion Endpoint{{< /ui >}}] (取り込みエンドポイント) を入力します (例: `https://<workspace_id>.zerobus.<region>.cloud.databricks.com`)。ワーカーはこのエンドポイントにログを送信します。
1. [{{< ui >}}Table Name{{< /ui >}}] (テーブル名) を `catalog.schema.table` 形式で入力します (例: `main.obs_pipelines.apache_common_logs`)。
1. Databricks ワークスペースの [{{< ui >}}Unity Catalog Endpoint{{< /ui >}}] (Unity Catalog エンドポイント) を入力します (例: `https://<workspace>.cloud.databricks.com`)。ワーカーはこのエンドポイントを使用してテーブルのスキーマを読み取ります。
1. [{{< ui >}}Auth - Client ID{{< /ui >}}] (認証 - クライアント ID) フィールドに、サービスプリンシパルのアプリケーション ID を入力します (例: `abcdefgh-1234-5678-abcd-ef0123456789`)。
1. [{{< ui >}}Auth - Client Secret{{< /ui >}}] (認証 - クライアントシークレット) フィールドに、OAuth クライアントシークレットの識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。

{{% observability_pipelines/secrets_env_var_note %}}

### オプション設定 {#optional-settings}

#### バッファリング {#buffering}

{{% observability_pipelines/destination_buffer %}}

## 文字列タイムスタンプをタイムスタンプ形式に変換する {#convert-string-timestamps-to-timestamp-format}

ログのタイムスタンプが文字列形式で、Databricks テーブルに [`TIMESTAMP` 型][11]で宣言されたタイムスタンプ列がある場合は、Databricks (Zerobus) 宛先にログを送信する前に、文字列をタイムスタンプ形式に変換する必要があります。Databricks (Zerobus) は、タイムスタンプ形式の `TIMESTAMP` 型への変換のみを行えます。

文字列のタイムスタンプを変換しないと、ワーカーは次のようなエラーをスローします。

```
Protobuf encoding failed: Error converting timestamp field: Can't convert '2012-04-23T10[41]15Z' to i64: invalid digit found in string
```

文字列形式のタイムスタンプをタイムスタンプ形式に変換するには:

1. パイプラインに[カスタムプロセッサー][12]を追加します。
1. 次のカスタムスクリプトを持つ関数を追加します。
    ```
    .timestamp = parse_timestamp!(.timestamp, format: "%+")
    ```
    See [parse_timestamp][13] for more information.

## ログフィールド値のデータ型 {#data-type-of-log-field-values}

ログフィールドの値は、テーブルスキーマ内の対応する列のデータ型と一致している必要があります。たとえば、テーブルスキーマで `message` が `STRING` と定義されている場合に、受信したログの `message` フィールドが `{"message": {"some": "string"}}` のようなオブジェクトである場合、Worker はイベントをエンコードできず、バッチ全体を破棄して次のようなエラーをスローします。

```
error=Some(EncodingError { message: "Failed to encode batch: SerializingError(Arrow JSON decoding error: Json error: whilst decoding field 'message': expected string got {...})" }) request_id=1142 error_type="request_failed" stage="sending"
```

このエラーを防ぐには、[カスタムプロセッサー][17]を使用して、ログフィールドをテーブルスキーマで想定されているデータ型に変換します。

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- Databricks OAuth クライアントシークレット識別子:
    - Observability Pipelines Worker が Databricks に対して認証を行うために使用するサービスプリンシパルの OAuth クライアントシークレットを参照します。
    - デフォルトの識別子は `DESTINATION_DATABRICKS_ZEROBUS_OAUTH_CLIENT_SECRET` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

{{% /tab %}}
{{< /tabs >}}

## 健全性メトリクス {#health-metrics}

すべての宛先から送信される[コンポーネントメトリクス][14]および[宛先バッファメトリクス][15]については、[Pipelines Usage Metrics][16] のドキュメントを参照してください。Databricks 宛先メトリクスでフィルタリングまたはグループ化するには、タグ `component_type:databricks_zerobus` を使用します。

## 送信先の仕組み{#how-the-destination-works}

### イベントのバッチ処理 {#event-batching}

イベントのバッチは、次のパラメーターのいずれかが満たされたときにフラッシュされます。詳細については、「[宛先のイベントのバッチ処理][10]」を参照してください。

| 最大イベント数 | 最大サイズ (MB) | タイムアウト (秒)   |
|----------------|-------------------|---------------------|
| なし           | 10                | 1                   |

[1]: https://docs.databricks.com/aws/en/ingestion/zerobus-overview
[2]: https://docs.databricks.com/aws/en/schemas/create-schema
[3]: https://docs.databricks.com/aws/en/tables/managed#create-a-managed-table
[4]: https://docs.databricks.com/aws/en/admin/users-groups/manage-service-principals#-add-service-principals-to-your-account
[5]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/manage-privileges/?language=Catalog%C2%A0Explorer#-grant-permissions-on-an-object
[6]: /ja/observability_pipelines/configuration/set_up_pipelines/
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /ja/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: /ja/observability_pipelines/destinations/#event-batching
[11]: https://docs.databricks.com/aws/en/sql/language-manual/data-types/timestamp-type
[12]: /ja/observability_pipelines/processors/custom_processor#setup
[13]: /ja/observability_pipelines/processors/custom_processor/#parse_timestamp
[14]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[15]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[16]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[17]: /ja/observability_pipelines/processors/custom_processor/