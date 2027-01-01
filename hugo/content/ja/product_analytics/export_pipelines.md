---
description: RUM(Real User Monitoring) と Product Analytics のイベントをお客様のクラウドストレージに転送し、データウェアハウスへの読み込みや長期保存に使用できます。
further_reading:
- link: /product_analytics/
  tag: ドキュメント
  text: Product Analytics について学ぶ
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: ドキュメント
  text: RUM without Limits について学ぶ
- link: /real_user_monitoring/
  tag: ドキュメント
  text: Real User Monitoring について学ぶ
private: true
title: Export Pipelines
---
## 概要 {#overview}

Export Pipelines は、取り込まれた Real User Monitoring(RUM) と Product Analytics のイベントを、お客様が所有するクラウドストレージバケット (Amazon S3、Azure Blob Storage、Google Cloud Storage のいずれか) に JSON または Parquet 形式でストリーミングします。

{{< img src="real_user_monitoring/rum_export/rum-export-overview.png" alt="RUM アプリケーション設定ページの Export Pipelines リスト" style="width:100%;">}}

Export Pipelines を使用すると、次のことができます: 
- イベントデータをお客様のデータウェアハウス (Snowflake、BigQuery、Databricks など) に読み込み、カスタム分析やレポートを作成します。
- コンプライアンス要件を満たすか、長期アーカイブやアドホック調査のために生のイベントを保持します。

Datadog は、お客様の Datadog アカウントからクラウドストレージシステムへのエクスポートのみを管理します。

## 仕組み {#how-it-works}

Export Pipelines は、[Real User Monitoring][4] と [Product Analytics][5] で共有される機能です。パイプラインは、次の 2 つのレベルで構成されます: 

| スコープ | ソース | 最大パイプライン数 | 利用可能なプリセット |
|---|---|---|---|
| アプリケーションごと | RUM | 1 | *すべての RUM イベントタイプ*、または *セッション、ビュー、アクションのみ* |
| アプリケーションごと | Product Analytics | 1 | *すべての Product Analytics イベント* (セッション、ビュー、アクション、サーバー側イベント) |
| 組織ごと | Product Analytics | 1 | *ユーザーおよびアカウントプロファイル* |

*ユーザーおよびアカウントプロファイル* プリセットは、組織ごとに 1 つのパイプラインに制限されています。ユーザーデータとプロファイルデータはすべてのアプリケーション間で共有されるため、アプリケーションごとに 1 つのパイプラインを作成すると、ストレージ内に重複レコードが生成されます。

各パイプラインは、他のパイプラインとは独立して継続的にエクスポートを行います。

## 前提条件 {#prerequisites}

- アプリケーションで Product Analytics、RUM、またはその両方が有効になっています。
- クラウドプロバイダーの Datadog インテグレーション ([Amazon Web Services][6]、[Azure][7]、[Google Cloud][8] のいずれか) が設定されています。
- お客様の Datadog ユーザーには、送信先に対応するクラウドインテグレーションの読み取り権限が付与されています。[ロールベースのアクセス制御][1]を参照します。各インテグレーションの読み取り権限は以下の通りです。
    - Amazon S3: `aws_configuration_read`
    - Azure Blob Storage: `azure_configuration_read`
    - Google Cloud Storage: `gcp_configuration_read`

## エクスポートパイプラインのセットアップ {#set-up-an-export-pipeline}

### 1. クラウドインテグレーションのセットアップ {#1-set-up-your-cloud-integration}

{{< tabs >}}
{{% tab "AWS S3" %}}

まだ設定していない場合は、S3 バケットを保持するアカウントの [AWS(Amazon Web Services) インテグレーション][1]をセットアップします。Export Pipelines は、ロールベース (STS(Security Token Service)) の AWS インテグレーションのみをサポートし、アクセスキーによるインテグレーションはサポートしません。

[1]: /ja/integrations/amazon_web_services/?tab=automaticcloudformation#setup
{{% /tab %}}
{{% tab "Azure Storage" %}}

まだ設定していない場合は、ストレージアカウントがあるサブスクリプションで [Azure インテグレーション][1]をセットアップします。これには、[Datadog が使用できるアプリ登録の作成][2]が含まれます。

**注:** Azure ChinaCloud および Azure GermanyCloud へのエクスポートはサポートされていません。Azure GovCloud へのエクスポートはプレビュー版でサポートされています。アクセスをリクエストする場合は、Datadog サポートにお問い合わせください。

[1]: https://app.datadoghq.com/account/settings#integrations/azure
[2]: /ja/integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

まだ設定していない場合は、GCS(Google Cloud Storage) バケットを保持するプロジェクト用に、STS 対応の [Google Cloud インテグレーション][1]をセットアップします。これには、[Datadog が使用できる Google Cloud サービスアカウントの作成][2]が含まれます。送信先には GCP(Google Cloud Platform) プロジェクト ID も必要です。

[1]: https://app.datadoghq.com/account/settings#integrations/google-cloud-platform
[2]: /ja/integrations/google_cloud_platform/?tab=datadogussite#setup
{{% /tab %}}
{{< /tabs >}}

### 2. ストレージバケットの作成 {#2-create-a-storage-bucket}

{{< tabs >}}
{{% tab "AWS S3" %}}

[AWS コンソール][1]で、エクスポート用の [S3 バケットを作成][2]します。

**注意事項:**

- バケットを一般公開して読み取り可能にしないでください。
- [US1、US3、および US5 サイト][3]のリージョン間データ転送料金については、[AWS の料金][4]を参照します。転送コストを最小限に抑えるため、`us-east-1` にバケットを作成することを検討します。

[1]: https://s3.console.aws.amazon.com/s3
[2]: https://docs.aws.amazon.com/AmazonS3/latest/user-guide/create-bucket.html
[3]: /ja/getting_started/site/
[4]: https://aws.amazon.com/s3/pricing/
{{% /tab %}}

{{% tab "Azure Storage" %}}

- [Azure ポータル][1]で、[ストレージアカウントを作成][2]します。[**Standard**](標準) パフォーマンスまたは [**Block blobs premium**](Block blobs premium) を選択し、[**hot**](ホット) または [**cool**](クール) アクセス層を選択します。
- そのストレージアカウント内に**コンテナ**を作成します。コンテナ名を控えます。パイプラインの設定時に参照します。

**注:** [不変性ポリシー][3]は設定しないでください。一部のイベントは、再書き込みが必要になる場合があります（通常はタイムアウト後の再試行時）。

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
[2]: https://docs.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[3]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

[Google Cloud コンソール][1]で、エクスポート用の [GCS バケットを作成][2]します。[**Choose how to control access to objects**](オブジェクトへのアクセス制御方法を選択する) で、[**Set object-level and bucket-level permissions.**](オブジェクトレベルおよびバケットレベルの権限を設定する) を選択します。

**注:** [保持ポリシー][3]は追加しないでください。一部のイベントは、再書き込みが必要になる場合があります（通常はタイムアウト後の再試行時）。

[1]: https://console.cloud.google.com/storage
[2]: https://cloud.google.com/storage/docs/quickstart-console
[3]: https://cloud.google.com/storage/docs/bucket-lock
{{% /tab %}}
{{< /tabs >}}

### 3. Datadog へのバケットアクセス権の付与 {#3-grant-datadog-access-to-the-bucket}

{{< tabs >}}
{{% tab "AWS S3" %}}

1. 次のステートメントを含む[ポリシーを作成][1]します: 

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "DatadogExportPipelineFiles",
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject"],
         "Resource": [
           "arn:aws:s3:::<MY_BUCKET_NAME_1_/_MY_OPTIONAL_BUCKET_PATH_1>/*",
           "arn:aws:s3:::<MY_BUCKET_NAME_2_/_MY_OPTIONAL_BUCKET_PATH_2>/*"
         ]
       }
     ]
   }
   ```

   * `PutObject`は、エクスポートファイルをアップロードするために必要です。
   * `GetObject`は、アクセスを検証するためにテストファイルを書き込んで読み戻す [**Test Configuration**](構成をテスト) の実行に必要です。
   * これらの権限はバケット内のオブジェクトに適用されるため、リソース値は `/*` で終わる必要があります。

2. バケット名を編集します。
3. オプションで、ポリシーを特定のパスに制限します。
4. Datadog インテグレーションのロールにポリシーをアタッチします: 
   * AWS IAM コンソールで、[**Roles**](ロール) に移動し、Datadog インテグレーションで使用するロールを開きます。デフォルトでは`DatadogIntegrationRole`という名前ですが、組織で名前を変更している場合は異なる可能性があります。
   * [**Add permissions**](アクセス許可の追加) をクリックし、[**Attach policies**](ポリシーをアタッチ) をクリックします。
   * 作成したポリシーの名前を入力します。
   * [**Attach policies**] をクリックします。

[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html
{{% /tab %}}
{{% tab "Azure Storage" %}}

1. Datadog アプリにストレージアカウントへの書き込み権限を付与します。
2. [ストレージアカウントページ][1]で、ストレージアカウントを選択し、[**Access Control (IAM)**](アクセス制御 (IAM)) を開いて、[**Add → Add Role Assignment**](追加 → ロールの割り当ての追加) を選択します。
3. [**Storage Blob Data Contributor**](ストレージ BLOB データ共同作成者) ロールを Azure との統合時に作成した Datadog アプリに割り当て、保存します。

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

1. Datadog Google Cloud サービスアカウントにバケットへの書き込み権限を付与します。
2. [Google Cloud IAM Admin page][1] で、Datadog サービスアカウントのプリンシパルを選択し、**[Edit principal]**(プリンシパルを編集) をクリックします。
3. **[ADD ANOTHER ROLE]**(別のロールを追加) をクリックし、**[Storage Object Admin]**(ストレージオブジェクト管理者) を選択して保存します。

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

**注:** バケットで IP(インターネットプロトコル) アドレスによるネットワークアクセスを制限している場合は、Webhook の IP アドレス範囲を {{< region-param key="ip_ranges_url" link="true" text="IP ranges list">}} 許可リストに追加します。

### 4. Datadog でのパイプラインの設定 {#4-configure-the-pipeline-in-datadog}

1. Product Analytics から、ナビゲーションの左下にある **[App Management]**(アプリ管理) に移動します。
2. アプリケーションを選択し、**[Routing > Export Pipelines]**(ルーティング > エクスポートパイプライン) に移動します。
3. **[New Export Pipeline]**(新しいエクスポートパイプライン) をクリックします。
4. サイドパネルの各セクションに入力します。

   **[Define Data to Export]**(エクスポートするデータの定義)

   エクスポートするデータを選択します。ソースとプリセットのオプションは、UI上で分かりやすく表示されています。

   **[File format]**(ファイル形式)

   {{< img src="real_user_monitoring/rum_export/rum-export-data-format.png" alt="エクスポートパイプライン設定パネルでのデータ選択およびファイル形式のオプション" style="width:85%;">}}

   - **Parquet**: BigQuery、Snowflake、Databricks などのデータウェアハウスに直接読み込む場合に最適です。
   - **JSON**(JavaScript Object Notation): 独自のパイプラインでデータを処理する場合に最適です。

   **[Select Storage Type and Configure Bucket]**(ストレージタイプの選択とバケットの設定)

   | [Provider]| (プロバイダー) [Fields]|(フィールド)
   |---|---|
   | **Amazon S3** | AWS(Amazon Web Services) アカウントとロール (AWS インテグレーションから); **[Bucket]**(バケット) (必須); **[Path]**(パス) (任意のプレフィックス) |
   | **Azure Blob Storage** | Azure テナントとクライアント (Azure インテグレーションから); **[Storage Account]**(ストレージアカウント) (必須); **[Container]**(コンテナー) (必須); **[Path]** (任意のプレフィックス) |
   | **Google Cloud Storage** | GCP(Google Cloud Platform) サービスアカウント (Google Cloud インテグレーションから); **[Bucket]** (必須); **[Path]** (任意のプレフィックス) |

5. 必要に応じて、**[Test Configuration]**(設定をテスト) をクリックします。Datadog は小さなテストファイルをバケットに書き込み、それを読み戻してアクセスを確認します。保存する前に、報告された権限や命名の問題を修正します。
6. **[Add Export Pipeline]**(エクスポートパイプラインを追加) をクリックして、パイプラインを開始します。

## パイプラインのステータス{#pipeline-statuses}

作成後、[Export Pipelines](エクスポートパイプライン) ページには、パイプラインの次のいずれかのステータスが表示されます。

| ステータス| 意味|
|----------|--------------------------------------------------------------------------------------------------------------------------------|
| [Active](アクティブ)| Datadog はイベントを正常にエクスポートしています。                                                                                     |
| [Pending](保留中)| パイプラインが作成または更新されたばかりです。最初のアップロードまで数分お待ちください。                                        |
| [Error](エラー)| Datadog はバケットに書き込めませんでした。通常は権限や命名の問題です。パイプラインを開き、**[Test Configuration]** を実行して詳細を確認します。|
| [Paused](一時停止)| パイプラインは無効になっています。イベントはエクスポートされません。                                                                             |

パイプラインが 15 分以上 **[Pending]** のままの場合は、**[Test Configuration]** を実行して根本的な問題を特定します。

## [File format] {#file-format}

ファイルは、日付別にアーカイブを簡単に検索できるディレクトリ構造で整理されています。

```
/<path>/dt=<YYYYMMDD>/hour=<HH>/archive_<HHmmss.SSSS>.<UUID>.<ext>
```

| 形式  | 拡張子     | 備考                                                          |
|---------|---------------|----------------------------------------------------------------|
| JSON    | `.json.gz`    | Gzip-compressed newline-delimited JSON.                       |
| Parquet | `.parquet`    | ネイティブの Parquet エンコーディング (gzip ラッパーなし) です。型が指定された列を使用し、1 イベントにつき 1 行です。前処理なしで Snowflake、BigQuery、Databricks に直接読み込むことができます。|

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/rum/list
[3]: /ja/api/latest/rum/
[4]: /ja/real_user_monitoring/
[5]: /ja/product_analytics/
[6]: /ja/integrations/amazon-web-services/
[7]: /ja/integrations/azure/
[8]: /ja/integrations/google_cloud_platform/