---
aliases:
- /ja/data_observability/datasets/?tab=databricks
description: Databricks を Datadog Data Observability に接続して、データ品質を監視し、使用状況を追跡して、問題を検出します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observabilityモニター
title: Databricks
---
## 概要 {#overview}

Databricks 統合により、Datadog を Databricks ワークスペースに接続し、メタデータとテーブルレベルのメトリクスを同期します。これを使用して、データの鮮度を監視し、異常を検出し、データスタック全体のデータリネージを追跡します。

**注**: 以下の手順は品質監視用です。ジョブ監視については、[Enable Data Observability: Jobs Monitoring for Databricks][1] を参照してください。

## 前提条件 {#prerequisites}

Databricks ワークスペースで IP によるネットワークアクセス制限を行っている場合は、Datadog の Webhook IP を許可リストに追加します。IP の一覧については、`webhooks` のセクションを参照します {{< region-param key="ip_ranges_url" link="true" text="IP ranges list" >}}.

## Databricks でのアカウントのセットアップ {#set-up-your-account-in-databricks}

### ステップ 1 - Databricks 統合タイルの接続 {#step-1-connect-the-databricks-integration-tile}

1. Datadog の統合タイルを使用して、[Databricks 統合ドキュメント][2] のインストール手順を完了します。サービスプリンシパルのアプリケーション ID をメモし、後で参照できるように安全な場所に保存してください。

   Databricks で、品質監視用のサービスプリンシパルをセットアップします。

   - **ワークスペースの権限**: [**Workspace access**](ワークスペースへのアクセス) と [**Databricks SQL access**](Databricks SQL へのアクセス) を付与します。品質監視にワークスペース管理者の権限は必要ありません。ワークスペース管理者の権限を付与すると、ワークスペース内のすべてのカタログがサービスプリンシパルに公開されます。
   - **OAuth シークレットスコープ**: サービスプリンシパルの OAuth シークレットを生成する際に、`all-apis` スコープを選択します。SQL ステートメントの実行を含む Databricks API へのアクセスには、`all-apis` スコープが必要です。このスコープ自体はワークスペースの権限を付与するものではないため、サービスプリンシパルのアクセス権は、付与した権限のみに制限されます。
   - **SQL ウェアハウス**: Pro または Serverless SQL ウェアハウスに対する `CAN USE` 権限を付与します。

   Datadog 統合タイルで、以下を入力します。

   [- **Warehouse ID**](ウェアハウス ID): `CAN USE` 権限を付与した SQL ウェアハウスの ID です。
   [- **Workspace Name**](ワークスペース名): ワークスペースの任意の表示名です。この名前は、Databricks ワークスペースの名前と一致している必要はありません。

   **注**: 各 Databricks ワークスペースで Data Observability に使用できるサービスプリンシパルは 1 つだけなので、同じワークスペース内の異なるモニタータイプに個別のサービスプリンシパルを割り当てることはできません。

2. 統合を設定する際に、[{{< ui >}}Data Observability{{< /ui >}}] トグルをオンにします。
3. [{{< ui >}}Save Databricks Workspace{{< /ui >}}] をクリックします。

### ステップ 2 - アクセス権の付与 {#step-2-grant-access}

Databricks で [{{< ui >}}SQL Editor{{< /ui >}}] を開き、以下のコマンドを実行します。`<application_id>` が表示される箇所には、サービスプリンシパルの表示名ではなく、アプリケーション (クライアント) ID を使用します。

まず、システムテーブルへの読み取り専用アクセス権を付与します。これらのコマンドを実行するには、メタストア管理者であるか、`CATALOG system` に対する `MANAGE` 権限が必要です: 

{{< tabs >}}
{{% tab "システムカタログへのフルアクセス" %}}

```sql
GRANT USE CATALOG ON CATALOG system TO `<application_id>`;
GRANT USE SCHEMA ON CATALOG system TO `<application_id>`;
GRANT SELECT ON CATALOG system TO `<application_id>`;
```

{{% /tab %}}
{{% tab "特定のシステムテーブル" %}}

`system` カタログ全体に `SELECT` を付与したくない場合は、Quality Monitoring が読み取るスキーマとテーブルにのみアクセス権を付与します。

```sql
GRANT USE CATALOG ON CATALOG system TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.information_schema TO `<application_id>`;
GRANT SELECT ON SCHEMA system.information_schema TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.access TO `<application_id>`;
GRANT SELECT ON TABLE system.access.column_lineage TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA system.query TO `<application_id>`;
GRANT SELECT ON TABLE system.query.history TO `<application_id>`;
```

サーバーレスジョブ監視または Cloud Cost Management を使用するには、`system.billing.usage` へのアクセス権も付与します。

```sql
GRANT USE SCHEMA ON SCHEMA system.billing TO `<application_id>`;
GRANT SELECT ON TABLE system.billing.usage TO `<application_id>`;
```

{{% /tab %}}
{{< /tabs >}}

Datadog は、以下のシステムテーブルを読み取ります。

- `system.information_schema`: カタログ、スキーマ、テーブル、列、およびタグを検出します。
- `system.access.column_lineage`: Unity Catalog のリネージを構築します。
- `system.query.history` ([クエリ履歴システムテーブル][4]): クエリの可視性とクエリベースのリネージを提供します。マスクされていないクエリテキストを読み取るには、サービスプリンシパルに [ステップ 3](#step-3---grant-access-to-query-text) で説明されているグループメンバーシップも必要です。

次に、監視対象のデータ範囲に対して読み取り専用アクセス権を付与します。Datadog は、サービスプリンシパルが Unity Catalog でアクセスできるカタログとテーブルのみを同期します。これらのコマンドを実行するには、カタログ所有者またはメタストア管理者であるか、各対象カタログに対する `MANAGE` 権限が必要です: 

{{< tabs >}}
{{% tab "カタログへのフルアクセス" %}}

セットアップを簡素化するには、カタログへのフルアクセスオプションを使用します。権限を更新することなく、将来作成されるテーブルも自動的に含まれます。


```sql
GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
GRANT USE SCHEMA ON CATALOG <catalog_name> TO `<application_id>`;
GRANT SELECT ON CATALOG <catalog_name> TO `<application_id>`;
```

{{% /tab %}}
{{% tab "特定のテーブル" %}}

最小権限でのアクセスが必要な場合、またはデータの一部のみを監視する場合は、特定のテーブルオプションを使用します。新しいテーブルを追加する際は、権限を更新する必要があります。

```sql
GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
```

{{% /tab %}}
{{< /tabs >}}

これらの権限は、以下の理由で必要です。

- `GRANT USE CATALOG` は、カタログ内を移動してスキーマを検出するために必要です。
- `GRANT USE SCHEMA`は、テーブルを列挙し、スキーマレベルの健全性を監視するために必要です。
- `GRANT SELECT`は、カスタム SQL や分布チェックなどのデータ品質監視に必要です。

### ステップ 3 - クエリテキストへのアクセス権の付与 {#step-3-grant-access-to-query-text}

Databricks は、アカウント管理者またはアカウントレベルの `databricks_pii_access` グループのメンバーではないプリンシパルに対して、SQL クエリテキストをマスクします。マスクされたプリンシパルの場合、クエリテキストは `system.query.history` の `statement_text` 列、[Query History API][5]、[List Queries API][6]、および SQL ステートメントのテキストを記録する監査ログイベントにおいて、`<Redacted>` として返されます。

クエリテキストを読み取る以下の機能を使用するには、サービスプリンシパルを `databricks_pii_access` に追加します。

- **Data Lineage**: Databricks のクエリ履歴からクエリテキストを解析することで補完されます。
- **Databricks サーバーレスジョブ監視**: クラスター上で Datadog Agent が実行されない [サーバーレスコンピューティング][7] で実行されるジョブを監視します。
- **SQL ウェアハウスとクエリの監視**: SQL ウェアハウスで実行されているクエリの可視性と、Datadog によって生成された最適化の推奨事項を提供します。

メタデータの同期、Unity Catalog リネージ (`system.access.column_lineage`)、および鮮度、行数、列の統計などのテーブルレベルのメトリクスは、クエリテキストではなくテーブルデータとメタデータを読み取るため、このメンバーシップがなくても機能します。

グループメンバーシップは、[ステップ 2](#step-2---grant-access) での `system` 付与に加えて必要です。グループに所属していても、`system.query.history` に対する `SELECT` 権限が付与されていないプリンシパルは、クエリ履歴を読み取ることができません。

グループを作成し、サービスプリンシパルを追加するには: 

1. `databricks_pii_access` グループはデフォルトではDatabricksアカウントに存在せず、ワークスペース管理者が自動的にメンバーになることもありません。大文字と小文字を区別して、`databricks_pii_access` という正確な名前で作成します。
   - SCIM または外部 ID プロバイダーでグループを管理していない場合は、{{< ui >}}Account Console{{< /ui >}} > {{< ui >}}User Management{{< /ui >}} > {{< ui >}}Groups{{< /ui >}} > {{< ui >}}Add Group{{< /ui >}} に移動します。
   - SCIM または外部 ID プロバイダーでグループを管理している場合は、代わりにそこでグループを作成します。
1. [ステップ 1](#step-1---connect-the-databricks-integration-tile) のサービスプリンシパルをグループに追加します。

詳細については、[アカウントレベルのグループの管理][8]に関する Databricks のドキュメントを参照します。

## データアクセスの制御 {#control-data-access}

Quality Monitoring は、行レベルのデータではなく、集計されたメトリクス値を Datadog に送信します。Custom SQL モニターは例外であり、慎重な設定が必要です。詳細については、[Datadog に送信されるデータ][9]を参照します。

### サービスプリンシパルが読み取れる範囲を制限する {#limit-what-the-service-principal-can-read}

- **権限の範囲を限定する**: Datadog に同期させるカタログへのアクセス権のみを付与するか、[ステップ 2](#step-2---grant-access)の {{< ui >}}Specific tables{{< /ui >}}オプションを使用します。Datadog は、Unity Catalog でサービスプリンシパルに表示されるオブジェクトのみを検出して同期します。
- **[Workspace Admin](ワークスペース管理者) を付与しない**: サービスプリンシパルに [Workspace Admin] 権限を付与するとワークスペース内のすべてのカタログが公開されるため、付与しません。
- **機密性の高い列をマスクする**: Datadog のサービスプリンシパルに対して、機密性の高い列に Unity Catalog の[列マスクまたは行フィルタ][10]を適用します。鮮度チェックと行数チェックは列の値を読み取らないため、マスキングの影響を受けません。マスクされた列の列レベルのメトリクスには、元の値ではなくマスクされた値が反映されます。
- **必要なモニターのみを設定する**: Datadog は、設定したモニターに対してのみ、列レベルのクエリと Custom SQL クエリを実行します。

### Datadog が実行したクエリの監査 {#audit-queries-run-by-datadog}

Databricks は、サービスプリンシパルが実行するすべてのクエリを[クエリ履歴システムテーブル][4] (`system.query.history`) に記録します。それらを確認するには、`executed_by` がサービスプリンシパルのアプリケーション ID と等しいものに絞り込みます:

```sql
SELECT start_time, statement_text
FROM system.query.history
WHERE executed_by = '<application_id>'
ORDER BY start_time DESC
```

`statement_text` でクエリテキストを表示するには、アカウント管理者であるか、`databricks_pii_access` グループのメンバーである必要があります。そうでない場合、列は `<Redacted>` を返します。詳細については、[ステップ 3](#step-3---grant-access-to-query-text)を参照します。

## 次のステップ {#next-steps}

統合を設定すると、Datadog はバックグラウンドでメタデータと列レベルのリネージの同期を開始します。初期同期には、Databricks のデプロイメントのサイズに応じて数時間かかる場合があります。

初期同期が完了したら、[Data Observability モニター][3]を作成し、鮮度、行数、列レベルのメトリクス、Custom SQL メトリクスに関するアラートの送信を開始します。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/data_observability/jobs_monitoring/databricks/
[2]: /ja/integrations/databricks/
[3]: /ja/monitors/types/data_observability/
[4]: https://docs.databricks.com/aws/en/admin/system-tables/query-history
[5]: https://docs.databricks.com/api/workspace/queryhistory/list
[6]: https://docs.databricks.com/api/workspace/queries/list
[7]: https://docs.databricks.com/aws/en/compute/serverless/
[8]: https://docs.databricks.com/aws/en/admin/users-groups/groups
[9]: /ja/data_observability/quality_monitoring/#data-sent-to-datadog
[10]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks