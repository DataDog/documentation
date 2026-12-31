---
description: 独自のデータプラットフォームにあるテーブルを接続し、Federated Logs で検索します。
further_reading:
- link: /logs/explorer/federated_logs/
  tag: ドキュメント
  text: Federated Logs で外部ソースを検索する
- link: /observability_pipelines/destinations/databricks/
  tag: ドキュメント
  text: Observability Pipelines を使用して Databricks にログを送信する
- link: /integrations/clickhouse-open-source/
  tag: ドキュメント
  text: ClickHouse Open Source インテグレーション
title: 外部ソース
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="プレビューに参加" >}}
Federated Logs はプレビュー版です。このフォームを使用して、今すぐリクエストを送信します。
{{< /callout >}}

## 概要 {#overview}

外部ソースとは、Databricks や ClickHouse など、独自のデータプラットフォームにあるログを含むテーブルのことです。接続後は、ログを Datadog に取り込むことなく、[Federated Logs][1] を使用して Log Explorer から検索できます。

## 前提条件 {#prerequisites}

- Federated Logs プレビューへのアクセス権。アクセスをリクエストするには、[プレビューフォーム][2] に記入します。
- ソースの接続、編集、削除を可能にする Logs Federated Query Write (`logs_federated_query_write`) 権限。詳細については、[ロールベースのアクセス制御][3] を参照してください。

## ソースのセットアップ {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Databricks の前提条件 {#databricks-prerequisites}

- Datadog で構成された [Databricks インテグレーション][1] アカウント。統合で使用されるサービスプリンシパルのアプリケーション (クライアント) ID をメモします。
- Unity Catalog に登録された、ログを含む Databricks テーブル。[Observability Pipelines の Databricks 送信先][2] などのツールを使用して、テーブルにログを読み込むことができます。

### サービスプリンシパルへのアクセス権の付与{#grant-access-to-the-service-principal}

Datadog は、Databricks 統合のサービスプリンシパルを使用して、Databricks SQL Statement Execution API でクエリを実行します。`<application_id>` には、サービスプリンシパルの表示名ではなく、アプリケーション (クライアント) ID を使用します。

1. Databricks ワークスペースの設定で、サービスプリンシパルを開き、{{< ui >}}Configurations{{< /ui >}} タブに移動して、{{< ui >}}Databricks SQL access{{< /ui >}} を選択します。新しいサービスプリンシパルは、`users`グループからこの権限を継承しません。詳細については、Databricks ドキュメントの [権限の管理][3] を参照してください。
2. Databricks 統合で構成された SQL ウェアハウスに対して、サービスプリンシパルに `CAN USE` 権限を付与します。Datadog はこのウェアハウスでクエリを実行します。`CAN MANAGE`は必須ではありません。
3. テーブルへの読み取りアクセス権を付与します。Databricks で {{< ui >}}SQL Editor{{< /ui >}} を開き、次のコマンドを実行します。

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

{{< ui >}}External Sources{{< /ui >}}ページには、サービスプリンシパルがアクセス権を持つカタログ、スキーマ、およびテーブルのみが一覧表示されます。クエリは SQL ウェアハウスのコンピューティングリソースを消費します。

### サポートされている列の型{#supported-column-types}

| Datadog フィールド | サポートされている列の型 |
|---|---|
| タイムスタンプ | `timestamp`、または ISO 8601 形式の `string` |
| 一意の識別子 (`_id`) | `string` |
| ステータス | `string` |
| メッセージ、ホスト、サービス、ソース | `string` |
| タグ| `array<string>`（各要素は`key:value`形式）|

エポック値などの数値のタイムスタンプはサポートされていません。

### ソースフィールド {#source-fields}

[ソースを接続する](#connect-a-source)際は、ソースタイプとして {{< ui >}}Databricks{{< /ui >}} を選択し、統合アカウントを選択します。次に、ログが含まれるカタログ、スキーマ、テーブルを選択します。

[1]: /ja/integrations/databricks/
[2]: /ja/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{% tab "ClickHouse" %}}

### ClickHouseの前提条件 {#clickhouse-prerequisites}

- {{< ui >}}Allow Federated Logs to query this cluster{{< /ui >}} が有効になっている、Datadog で構成済みの [ClickHouse Open Source インテグレーション][1] アカウント。この統合は、セルフマネージド型の ClickHouse クラスターおよび ClickHouse Cloud サービスで動作します。
- ログが含まれる ClickHouse テーブル。

### Datadog がクラスターにアクセスできるようにする {#allow-datadog-to-reach-your-cluster}

Datadog は、統合アカウントで構成された URL を使用して、ClickHouse クラスターの HTTPS インターフェースに接続します。

- URL は HTTPS を使用する必要があり、そのホストはパブリック IP アドレスに解決される必要があります。Datadog は、プライベートアドレスや内部アドレスには接続しません。
- クラスターがファイアウォールや ClickHouse Cloud の IP アクセスリストなどを介して、既知の IP アドレスからの接続のみを受け入れる場合は、Datadog サイトの [Datadog IP 範囲][2] の `webhooks` に記載されている IP 範囲を許可します。Datadog は、これらの範囲から Federated Logs クエリを送信します。

### ClickHouse ユーザーを作成する {#create-a-clickhouse-user}

Datadog は、統合アカウントで構成されたユーザーとしてクエリを実行します。Datadog はこのユーザーがアクセスできるすべての行を読み取ることができるため、検索対象のテーブルに対してのみ読み取りアクセス権を付与します。

ユーザーは、Datadog がすべてのクエリとともに送信する 2 つの設定も受け入れる必要があります。

- `max_execution_time` (Datadog はこれを 65 s に設定します)。このユーザーに対してこの設定の上限が設けられている場合、その値は 65 以上である必要があります。
- `cancel_http_readonly_queries_on_client_close` (Datadog が待機を停止したときに ClickHouse でのクエリを停止します)。

たとえば、次のコマンドは両方の設定を受け入れる読み取り専用ユーザーを作成し、1 つのテーブルへの読み取りアクセス権を付与します。

```sql
CREATE USER datadog_federated_logs IDENTIFIED WITH sha256_password BY '<password>'
  SETTINGS readonly = 1,
    max_execution_time = 60 MAX 120 CHANGEABLE_IN_READONLY,
    cancel_http_readonly_queries_on_client_close CHANGEABLE_IN_READONLY;
GRANT SELECT ON <database_name>.<table_name> TO datadog_federated_logs;
```

`readonly = 1`を使用すると、設定が`CHANGEABLE_IN_READONLY`とマークされていない限り、ユーザーは設定を変更できません。ClickHouse がこのユーザーに対してどちらかの設定を拒否した場合、クエリは ClickHouse エラーコード 164 (`READONLY`) または 452 (`SETTING_CONSTRAINT_VIOLATION`) で失敗します。

{{< ui >}}External Sources{{< /ui >}}ページには、ユーザーがアクセス権を持つデータベースとテーブルのみが一覧表示されます。クエリは ClickHouse クラスターのリソースを消費します。

### サポートされている列の型 {#supported-column-types-1}

| Datadog フィールド | サポートされている列の型 |
|---|---|
| タイムスタンプ | `DateTime`、`DateTime64` |
| 一意の識別子 (`_id`) | `String`、`FixedString(N)`、`Enum8`、`Enum16` |
| ステータス | `String`、`FixedString(N)`、`Enum8`、`Enum16` |
| メッセージ、ホスト、サービス、ソース | `String`、`FixedString(N)`、`Enum8`、`Enum16` |
| タグ | `Array(String)` (各要素は `key:value` 形式) |

これらの型の`Nullable(...)`バージョンと`LowCardinality(...)`バージョンもサポートされています。文字列または数値として保存されたタイムスタンプ、および`Map`、`JSON`、`Tuple`の列はサポートされていません。

### ソースフィールド {#source-fields-1}

[ソースを接続](#connect-a-source)する際、ソースタイプとして{{< ui >}}ClickHouse{{< /ui >}}を選択し、統合アカウントを選択します。次に、ログが含まれているデータベースとテーブルを選択します。

[1]: /ja/integrations/clickhouse-open-source/
[2]: /ja/api/latest/ip-ranges/
{{% /tab %}}
{{< /tabs >}}

## スキーママッピング {#schema-mapping}

ソースを接続する際、各 Datadog フィールドをテーブルの列にマッピングします。Datadog はテーブルの各行を 1 つのログとして読み取ります。

| Datadog フィールド | 必須 |
|---|---|
| タイムスタンプ | はい |
| 一意の識別子 (`_id`) | はい |
| ステータス | はい |
| メッセージ、ホスト、サービス、ソース | いいえ |
| タグ | いいえ |

各フィールドには、互換性のある型の列のみが一覧表示されます。サポートされている列の型については、[ソースのセットアップ](#set-up-your-source)セクションにあるソースのタブを参照してください。

## ソースを接続 {#connect-a-source}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4] に移動し、[{{< ui >}}Connect Source{{< /ui >}}] をクリックします。
2. [{{< ui >}}Source{{< /ui >}}] タブで、ソースタイプとログが含まれているテーブルを選択します。フィールドはソースによって異なります。[{{< ui >}}Next{{< /ui >}}] をクリックします。
3. [{{< ui >}}Schema Mapping{{< /ui >}}] タブで、各 Datadog フィールドの読み取り元となる列を選択します。[スキーママッピング](#schema-mapping)セクションを参照してください。
4. [{{< ui >}}Save{{< /ui >}}] をクリックします。

複数のテーブルを接続でき、それぞれに独自のスキーママッピングを設定できます。ソースを保存した後は、そのスキーママッピングのみを編集できます。統合アカウントまたはテーブルを変更するには、ソースを削除してから再度接続します。

外部ソースを検索するには、[Federated Logs][1] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /ja/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources