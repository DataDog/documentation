---
description: ご自身のデータプラットフォームにあるテーブルを接続し、Federated Logs で検索します。
further_reading:
- link: /logs/explorer/federated_logs/
  tag: ドキュメント
  text: Federated Logsで外部ソースを検索する
- link: /observability_pipelines/destinations/databricks/
  tag: ドキュメント
  text: Observability Pipelinesを使用してDatabricksにログを送信する
title: 外部ソース
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="プレビューへの参加" >}}
Federated Logsは現在プレビュー版です。このフォームを使用して、今すぐリクエストを送信します。
{{< /callout >}}

## 概要 {#overview}

外部ソースとは、Databricksなど、ご自身のデータプラットフォームにあるログを含むテーブルのことです。接続後、ログをDatadogに取り込むことなく、[Federated Logs][1]を使用してLog Explorerから検索できます。

## 前提条件 {#prerequisites}

- Federated Logsプレビューへのアクセス権。アクセスをリクエストするには、[プレビューフォーム][2]に記入します。
- ソースの接続、編集、削除を可能にするLogs Federated Query Write (`logs_federated_query_write`)権限。詳細については、[ロールベースのアクセス制御][3]を参照します。

## ソースのセットアップ {#set-up-your-source}

{{< tabs >}}
{{% tab "Databricks" %}}

### Databricksの前提条件 {#databricks-prerequisites}

- Datadogで構成された[Databricksインテグレーション][1]アカウント。インテグレーションで使用されるサービスプリンシパルのアプリケーション (クライアント) ID をメモします。
- Unity Catalogに登録された、ログを含むDatabricksテーブル。[Observability Pipelines Databricks destination][2]などの任意のツールを使用して、テーブルにログを読み込むことができます。

### サービスプリンシパルへのアクセス権の付与 {#grant-access-to-the-service-principal}

Datadogは、Databricksインテグレーションのサービスプリンシパルを使用して、Databricks SQL Statement Execution APIでクエリを実行します。`<application_id>`には、サービスプリンシパルの表示名ではなく、アプリケーション (クライアント) ID を使用します。

1. Databricksワークスペースの設定でサービスプリンシパルを開き、{{< ui >}}Configurations{{< /ui >}}タブに移動して、{{< ui >}}Databricks SQL access{{< /ui >}}を選択します。新しいサービスプリンシパルは、`users`グループからこの権限を継承しません。詳細については、Databricksドキュメントの[Manage entitlements][3]を参照してください。
2. Databricksインテグレーションで構成されたSQLウェアハウスに対して、サービスプリンシパルに`CAN USE`権限を付与します。Datadogはこのウェアハウスでクエリを実行します。`CAN MANAGE`は必須ではありません。
3. テーブルへの読み取りアクセス権を付与します。Databricksで{{< ui >}}SQL Editor{{< /ui >}}を開き、次のコマンドを実行します。

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

{{< ui >}}External Sources{{< /ui >}}ページには、サービスプリンシパルがアクセス権を持つカタログ、スキーマ、およびテーブルのみが一覧表示されます。クエリはSQLウェアハウスのコンピューティングリソースを消費します。

### サポートされている列の型 {#supported-column-types}

| Datadogフィールド| サポートされている列の型|
|---|---|
| タイムスタンプ| `timestamp`、またはISO 8601形式の`string`|
| 一意識別子 (`_id`) | `string` |
| ステータス| `string` |
| メッセージ、ホスト、サービス、ソース| `string` |
| タグ | `array<string>`、各要素は `key:value` 形式 |

エポック値などの数値タイムスタンプはサポートされていません。

### ソースフィールド{#source-fields}

[ソースを接続](#connect-a-source)する際、ソースタイプに {{< ui >}}Databricks{{< /ui >}} を選択し、お使いのインテグレーションアカウントを選択します。次に、ログが含まれているカタログ、スキーマ、およびテーブルを選択します。

[1]: /ja/integrations/databricks/
[2]: /ja/observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{< /tabs >}}

## スキーママッピング{#schema-mapping}

ソースを接続する際、各Datadogフィールドをテーブルの列にマッピングします。Datadogは、テーブルの各行を1つのログとして読み取ります。

| Datadogフィールド| 必須|
|---|---|
| タイムスタンプ| はい|
| 一意識別子 (`_id`) | はい |
| ステータス| はい|
| メッセージ、ホスト、サービス、ソース| いいえ|
| タグ| いいえ|

各フィールドには、互換性のある型の列のみが一覧表示されます。サポートされている列の型については、[ソースのセットアップ](#set-up-your-source)セクションにあるソースのタブを参照します。

## ソースの接続 {#connect-a-source}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4]に移動し、{{< ui >}}Connect Source{{< /ui >}}をクリックします。
2. {{< ui >}}Source{{< /ui >}}タブで、ソースタイプとログが含まれているテーブルを選択します。フィールドはソースによって異なります。{{< ui >}}Next{{< /ui >}}をクリックします。
3. {{< ui >}}Schema Mapping{{< /ui >}}タブで、各Datadogフィールドの読み取り元となる列を選択します。[スキーママッピング](#schema-mapping)セクションを参照します。
4. {{< ui >}}Save{{< /ui >}}をクリックします。

複数のテーブルを接続でき、それぞれに独自のスキーママッピングを設定できます。ソースを保存した後は、そのスキーママッピングのみを編集できます。インテグレーションアカウントまたはテーブルを変更するには、ソースを削除してから再度接続します。

外部ソースを検索するには、[Federated Logs][1]を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /ja/account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources