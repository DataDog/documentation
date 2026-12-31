---
description: 'Datadog による Azure Data Factory パイプラインの Data Observability: Jobs Monitoring
  の有効化'
further_reading:
- link: /data_jobs
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/azure/
  tag: ドキュメント
  text: Azureインテグレーション
- link: /data_observability/lineage/
  tag: ドキュメント
  text: 'Data Observability: Lineage'
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: Azure Data Factory のジョブ監視
---
## 概要 {#overview}

[Data Observability: Jobs Monitoring][1] は、Azure Data Factory パイプラインのパフォーマンスと信頼性を可視化します。Datadog は、Data Factory 管理 API からパイプラインとアクティビティの実行履歴を読み取ります。各パイプライン実行は、アクティビティが展開されたジョブ実行として表示され、失敗した実行についてはエラーメッセージも表示されます。

Datadog は、パイプライン内のアクティビティからデータセットのリネージも導出し、各パイプラインを読み取りと書き込みの対象となるテーブルやファイルに関連付けます。

## 前提条件 {#prerequisites}

開始する前に、以下が揃っていることを確認してください。

- 監視対象のデータファクトリを含む Azure サブスクリプション。
- [Datadog Azure インテグレーション][2]がインストールされており、そのサブスクリプションへのアクセス権を持つ App Registration があること。
- サブスクリプションまたは個々のデータファクトリに対してロールの割り当てを作成する権限。

{{% site-region region="us3" %}}
**注**: US3 サイトを使用し、Azure ポータルの Datadog リソースを通じて [Azure native integration][1] をセットアップしている場合は、Jobs Monitoring for Azure Data Factory を使用するために、[App Registration による Azure インテグレーションのセットアップ][2]も行う必要があります。

[1]: /ja/integrations/guide/azure-native-integration/
[2]: /ja/integrations/azure/?tab=azurecliv20#setup
{{% /site-region %}}

## 必要な Azure 権限の追加 {#add-required-azure-permissions}

Datadog Azure インテグレーションは、**Monitoring Reader** ロールを割り当てます。そのロールでは、Data Factory のメタデータは読み取れますが、実行履歴は読み取れません。Azure は実行履歴のエンドポイントを *actions* として登録しており、*reads* としては登録していません。Monitoring Reader のワイルドカードが一致するのは reads のみです。

Datadog Azure インテグレーションで使用する App Registration に、以下の 3 つのアクションを付与します。

- `Microsoft.DataFactory/factories/querypipelineruns/action`
- `Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action`
- `Microsoft.DataFactory/factories/querytriggerruns/action`

これらがないと、Datadog はファクトリとパイプラインを一覧表示できますが、実行データは収集できません。

{{< tabs >}}
{{% tab "カスタムロール（推奨）" %}}

カスタムロールは、Datadog が使用する権限のみを付与します。以下の定義を `datadog-adf-reader.json` として保存し、`<SUBSCRIPTION_ID>` をサブスクリプション ID に置き換えます。

```json
{
  "Name": "Datadog Data Observability - ADF Reader",
  "Description": "Read-only access to Azure Data Factory metadata and run history for Datadog Data Observability.",
  "IsCustom": true,
  "Actions": [
    "Microsoft.DataFactory/factories/read",
    "Microsoft.DataFactory/factories/*/read",
    "Microsoft.DataFactory/factories/querypipelineruns/action",
    "Microsoft.DataFactory/factories/querytriggerruns/action",
    "Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/<SUBSCRIPTION_ID>"]
}
```

ロールを作成し、App Registration に割り当てます。

```shell
az role definition create --role-definition ./datadog-adf-reader.json

az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Datadog Data Observability - ADF Reader" \
  --scope /subscriptions/<SUBSCRIPTION_ID>
```

特定のファクトリにアクセスを限定するには、サブスクリプションスコープではなくファクトリスコープで割り当てを繰り返します。

```shell
--scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

複数のサブスクリプションにわたってロールを割り当てるには、`AssignableScopes` を `/providers/Microsoft.Management/managementGroups/<MANAGEMENT_GROUP_ID>` などの管理グループに設定します。

**注**: ロール定義を作成するには、割り当て可能なスコープで **Owner** または **User Access Administrator** のロールが必要です。

{{% /tab %}}
{{% tab "組み込みロール" %}}

組織でカスタムロールが許可されていない場合は、3 つのアクションを含む組み込みの **Data Factory Contributor** ロールを割り当てます。

```shell
az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Data Factory Contributor" \
  --scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

Azure ポータルの [**Data Factory**] > [**Access control (IAM)**](アクセス制御) > [**Add role assignment**](ロールの割り当ての追加) から割り当てることもできます。

このロールは、ファクトリ、パイプライン、データセット、リンクサービスに対する書き込みおよび削除の権限も付与します。Datadog は読み取りとクエリの権限のみを使用します。ロールの対象範囲を限定するには、サブスクリプション全体ではなく個々のファクトリを割り当てのスコープに設定します。

{{% /tab %}}
{{< /tabs >}}

## インテグレーションの設定 {#configure-the-integration}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][3] に移動します。
2. Azure Data Factory の横にある {{< ui >}}Configure{{< /ui >}} をクリックします。

   {{< img src="data_observability/azure_data_factory/settings-integrations.png" alt="Data Observability Settings Integrations ページの Azure Data Factory エントリ。接続済みアカウントが 1 つ表示されるように展開されています。" style="width:100%;" >}}

3. データファクトリをホストするサブスクリプションへのアクセス権を持つ App Registration を選択します。

   {{< img src="data_observability/azure_data_factory/app-registration-selection.png" alt="各 App Registration のクライアント ID、テナント、利用可能なサブスクリプション数が表示される選択ステップ" style="width:100%;" >}}

4. 監視するサブスクリプションを選択し、{{< ui >}}Save{{< /ui >}} をクリックします。

   {{< img src="data_observability/azure_data_factory/subscription-selection.png" alt="App Registration で利用可能な各サブスクリプションのチェックボックスが表示されるサブスクリプション選択ステップ" style="width:100%;" >}}

Datadog は、選択したサブスクリプション内のすべてのデータファクトリを監視します。

## Datadog が収集するデータ {#what-datadog-collects}

セットアップ後、Datadog は数分ごとに新しいパイプライン実行とアクティビティ実行を収集します。セットアップ後に作成したパイプラインからの実行も、同じ間隔で収集されます。

パイプライン実行ごとに、Datadog は以下を報告します。

- パイプライン実行および各アクティビティ実行（開始時刻、終了時刻、所要時間を含む）。
- 実行ステータス、および失敗した実行のエラーメッセージ。
- 実行を開始したトリガー。
- データファクトリの名前に設定された `env` タグ。
- パイプライン上の注釈および各アクティビティ上のユーザープロパティ（タグとして）。Data Factory で設定したタグは、Datadog でのフィルタリングやグループ化に使用できます。

## データセットのリネージ{#dataset-lineage}

Datadog は、アクティビティで解決されたデータセットとリンクサービスの実行時の値を使用して、各パイプライン実行のアクティビティからデータセットのリネージを導出します。リネージはパイプライン定義ではなく実行から取得されるため、パラメータ化されたデータセットは各実行がアクセスしたアセットに解決されます。

コピーなどのデータを移動するアクティビティについては、Datadog がソースデータセットとシンクデータセットを報告します。SQL を実行するアクティビティについては、Datadog がそのステートメントで読み書きされたテーブルを報告します。

Datadog は、以下を含む主要なデータウェアハウス、データベース、オブジェクトストレージのコネクタを通じてデータセットを解決します。

- Snowflake
- Google BigQuery
- Amazon Redshift
- SQL Server および Azure SQL
- Azure Databricks Delta Lake
- Amazon S3
- Azure Blob Storage
- Azure Data Lake Storage

アセットは、Datadog の他の Data Observability インテグレーションが報告するものと同じエンティティに解決されるため、データプラットフォームを横断してリネージがつながります。

Datadog がデータセットを解決できないアクティビティは、データセットのリネージがないジョブ実行として表示されます。

パイプラインのリネージを確認するには、[Lineage][4] を開き、そのパイプラインをアンカーにします。グラフには、パイプラインが上流で読み取ったテーブルと、下流で書き込んだテーブルが表示されます。

{{< img src="data_observability/azure_data_factory/adf-lineage-graph.png" alt="Azure Data Factory パイプラインをアンカーとしたリネージグラフ。左側に読み取り対象のテーブル、右側に書き込み対象の 3 つのテーブルが表示されています。" style="width:100%;" >}}

## 検証 {#validate}

[Data Observability: Jobs Monitoring][1] を開き、ジョブタイプセレクターを {{< ui >}}ADF Pipelines{{< /ui >}} に設定します。パイプラインは、データファクトリ名でタグ付けされ、実行回数、失敗率、所要時間とともに表示されます。

{{< img src="data_observability/azure_data_factory/adf-pipelines-jobs-list.png" alt="ADF Pipelines でフィルタリングされた Data Observability Jobs Monitoring の概要。パイプラインとそのモニター、最終ステータス、所要時間、失敗率が一覧表示されています。" style="width:100%;" >}}

パイプラインをクリックして実行ごとのパフォーマンスを確認し、実行をクリックして開きます。フレームグラフには、パイプラインの実行と、その下にネストされた各アクティビティが表示されるため、どのアクティビティに最も時間がかかったかを確認できます。[{{< ui >}}Overview{{< /ui >}}] タブには、実行を開始したトリガーや、失敗した実行の場合はエラーメッセージなど、実行のメタデータが一覧表示されます。

{{< img src="data_observability/azure_data_factory/adf-pipeline-run.png" alt="単一の Azure Data Factory パイプライン実行のフレームグラフで、パイプラインスパンとその下にネストされたアクティビティスパン、および実行を開始したトリガーを一覧表示するスパンの [Overview](概要) タブを表示" style="width:100%;" >}}

## トラブルシューティング{#troubleshooting}

### 実行が表示されず、パイプラインは一覧表示される{#no-runs-appear-but-pipelines-are-listed}

Datadog はファクトリのメタデータを読み取ることができますが、実行履歴は読み取ることができません。App Registration に、[必要な Azure 権限の追加](#add-required-azure-permissions)で説明されている 3 つの `action` 権限があることを確認してください。ロールの割り当てが有効になるまで数分かかる場合があります。

### 何も表示されない{#nothing-appears-at-all}

データファクトリをホストしているサブスクリプションが統合設定で選択されていること、および選択した App Registration にそれらへのアクセス権があることを確認してください。[Data Observability Settings](データオブザーバビリティ設定) ページでは、アカウントに関する接続エラーと警告が報告されます。

### データセットのリネージなしでパイプラインが表示される{#pipelines-appear-without-dataset-lineage}

すべてのアクティビティが、そのアクティビティが読み書きしたデータセットを Datadog が特定するために必要な情報を持っているわけではありません。Datadog が特定できるデータセットについては、[データセットのリネージ](#dataset-lineage)を参照してください。Datadog が特定できないアクティビティで構成されたパイプラインは、リネージエッジのないジョブ実行として表示されます。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /ja/integrations/azure/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ja/data_observability/lineage/