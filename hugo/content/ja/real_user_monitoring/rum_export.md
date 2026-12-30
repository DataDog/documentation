---
description: RUM (Real User Monitoring) と Product Analytics のイベントを自身のクラウドストレージに転送し、データウェアハウスへの読み込みや長期保存に利用します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: ドキュメント
  text: RUM without Limits について学ぶ
- link: /product_analytics/
  tag: ドキュメント
  text: Product Analytics について学ぶ
- link: https://www.datadoghq.com/blog/export-pipelines/
  tag: ブログ
  text: Export Pipelines を使用して RUM および Product Analytics のデータをエクスポートする
private: true
title: Export Pipelines
---
## 概要 {#overview}

Export Pipelines は、取り込まれた Real User Monitoring (RUM) と Product Analytics のイベントを、所有するクラウドストレージバケット (Amazon S3、Azure Blob Storage、または Google Cloud Storage) に JSON または Parquet 形式でストリーミングします。

{{< img src="real_user_monitoring/rum_export/rum-export-overview.png" alt="RUM アプリケーション設定ページの Export Pipelines 一覧" style="width:100%;">}}

Export Pipelines の用途: 
- イベントデータを独自のデータウェアハウス (Snowflake、BigQuery、Databricks など) に読み込み、カスタム分析やレポート作成を行います。
- コンプライアンス要件を満たすか、生のイベントを長期アーカイブやアドホック調査のために保持します。

Datadogは、Datadogアカウントからお客様のクラウドストレージシステムへのエクスポートのみを管理します。

## 仕組み {#how-it-works}

Export Pipelines は、[Real User Monitoring][4] と [Product Analytics][5] で共有される機能です。パイプラインは、以下の 2 つのレベルで設定されます。

| スコープ | ソース | 最大パイプライン数 | 利用可能なプリセット |
|---|---|---|---|
| アプリケーションごと | RUM | 1 | *[All RUM event types](すべての RUM イベントタイプ)*、または *[Sessions, Views & Actions only](セッション、ビュー、アクションのみ)* |
| アプリケーションごと | Product Analytics | 1 | *[All Product Analytics Events](すべての Product Analytics イベント)* (セッション、ビュー、アクション、サーバーサイドイベント) |
| 組織ごと | Product Analytics | 1 | *[User and Account Profiles](ユーザーとアカウントのプロファイル)* |

*[User and Account Profiles]* プリセットは、組織ごとに 1 つのパイプラインに制限されています。ユーザーデータとプロファイルデータはすべてのアプリケーション間で共有されるため、アプリケーションごとに 1 つのパイプラインを作成すると、ストレージ内に重複したレコードが生成されます。

各パイプラインは、他のパイプラインとは独立して継続的にエクスポートを行います。

## 前提条件 {#prerequisites}

- アプリケーションで RUM または Product Analytics (あるいはその両方) が有効になっていること。
- クラウドプロバイダー用の Datadog インテグレーションがセットアップされていること: [Amazon Web Services][6]、[Azure][7]、または [Google Cloud][8]。
- Datadog ユーザーが、送信先に対応するクラウドインテグレーションに対する読み取り権限を持っていること。[ロールベースのアクセス制御][1] を参照してください。各インテグレーションの読み取り権限は以下の通りです。
    - Amazon S3: `aws_configuration_read`
    - Azure Blob Storage: `azure_configuration_read`
    - Google Cloud Storage: `gcp_configuration_read`

## エクスポートパイプラインのセットアップ {#set-up-an-export-pipeline}

### 1. クラウドインテグレーションのセットアップ {#1-set-up-your-cloud-integration}

{{< tabs >}}
{{% tab "AWS S3" %}}

まだ設定していない場合は、S3 バケットを保持するアカウントに [AWS (Amazon Web Services) インテグレーション][1] をセットアップします。Export Pipelines は、ロールベース (STS (Security Token Service)) の AWS インテグレーションのみをサポートしており、アクセスキーを使用するインテグレーションはサポートしていません。

[1]: /ja/integrations/amazon_web_services/?tab=automaticcloudformation#setup
{{% /tab %}}
{{% tab "Azure Storage" %}}

まだ設定していない場合は、ストレージアカウントを保持するサブスクリプションで [Azure インテグレーション][1] をセットアップします。これには、[Datadog が使用できるアプリ登録の作成][2] が含まれます。

**注:** Azure ChinaCloud および Azure GermanyCloud へのエクスポートはサポートされていません。Azure GovCloud へのエクスポートは Preview でサポートされており、アクセスをリクエストするには Datadog サポートにお問い合わせください。

[1]: https://app.datadoghq.com/account/settings#integrations/azure
[2]: /ja/integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

まだ設定していない場合は、GCS (Google Cloud Storage) バケットを保持するプロジェクト用に、STS 対応の [Google Cloud インテグレーション][1] をセットアップします。これには、[Datadog が使用できる Google Cloud サービスアカウントの作成][2] が含まれます。送信先には GCP (Google Cloud Platform) プロジェクト ID も必要です。

[1]: https://app.datadoghq.com/account/settings#integrations/google-cloud-platform
[2]: /ja/integrations/google_cloud_platform/?tab=datadogussite#setup
{{% /tab %}}
{{< /tabs >}}

### 2. ストレージバケットを作成する {#2-create-a-storage-bucket}

{{< tabs >}}
{{% tab "AWS S3" %}}

[AWS コンソール][1] で、エクスポート用の [S3 バケットを作成][2] します。

**注:** 

- バケットを一般公開して読み取り可能にしないでください。
- [US1、US3、および US5 サイト][3] については、リージョン間データ転送料金を [AWS の料金][4] で確認します。転送コストを最小限に抑えるため、`us-east-1` にバケットを作成することを検討してください。

[1]: https://s3.console.aws.amazon.com/s3
[2]: https://docs.aws.amazon.com/AmazonS3/latest/user-guide/create-bucket.html
[3]: /ja/getting_started/site/
[4]: https://aws.amazon.com/s3/pricing/
{{% /tab %}}

{{% tab "Azure Storage" %}}

- [Azure Portal][1] で、[ストレージアカウントを作成][2] します。[**Standard**](標準) パフォーマンスまたは [**Block blobs premium**](Premium ブロック Blob) を選択し、[**hot**](ホット) または [**cool**](クール) アクセス層を選択します。
- そのストレージアカウント内に **コンテナ** を作成します。コンテナ名はパイプラインの設定時に参照するため、控えておきます。

**注:** [不変性ポリシー][3] は設定しないでください。一部のイベントは、書き換えが必要になる場合があります (通常はタイムアウト後の再試行時)。

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
[2]: https://docs.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[3]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

[Google Cloud コンソール][1] で、エクスポート用の [GCS バケットを作成][2] します。[**Choose how to control access to objects**](オブジェクトへのアクセス制御方法を選択) で、[**Set object-level and bucket-level permissions.**](オブジェクトレベルとバケットレベルの権限を設定) を選択します。

**注:** [保持ポリシー][3] は追加しないでください。一部のイベントは、書き換えが必要になる場合があります (通常はタイムアウト後の再試行時)。

[1]: https://console.cloud.google.com/storage
[2]: https://cloud.google.com/storage/docs/quickstart-console
[3]: https://cloud.google.com/storage/docs/bucket-lock
{{% /tab %}}
{{< /tabs >}}

### 3. Datadog へのバケットアクセス権の付与 {#3-grant-datadog-access-to-the-bucket}

{{< tabs >}}
{{% tab "AWS S3" %}}

1. 以下のステートメントを含む [ポリシーを作成][1] します。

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

   * `PutObject` は、エクスポートファイルのアップロードに必要です。
   * `GetObject` は、テストファイルを書き込んで読み戻してアクセスを確認する [**Test Configuration**](構成をテスト) の実行に必要です。
   * リソース値は `/*` で終わる必要があり、これらの権限はバケット内のオブジェクトに適用されます。

2. バケット名を編集します。
3. オプションで、ポリシーを特定のパスに制限します。
4. ポリシーを Datadog インテグレーションのロールにアタッチします。
   * AWS IAM コンソールで、[**Roles**](ロール) に移動し、Datadog インテグレーションで使用されるロールを開きます。デフォルトでは `DatadogIntegrationRole` という名前ですが、組織で名前を変更した場合は異なります。
   * [**Add permissions**](権限を追加) をクリックし、次に [**Attach policies**](ポリシーをアタッチ) をクリックします。
   * 作成したポリシーの名前を入力します。
   * [**Attach policies**] をクリックします。

[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html
{{% /tab %}}
{{% tab "Azure Storage" %}}

1. Datadog アプリにストレージアカウントへの書き込み権限を付与します。
2. [Storage accounts page][1] でストレージアカウントを選択し、[**Access Control (IAM)**](アクセス制御 (IAM)) を開いて、[**Add → Add Role Assignment**](追加 → ロールの割り当ての追加) を選択します。
3. Azure との統合時に作成した Datadog アプリに [**Storage Blob Data Contributor**](ストレージ Blob データ共同作成者) ロールを割り当て、保存します。

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

1. Datadog Google Cloud サービスアカウントにバケットへの書き込み権限を付与します。
2. [Google Cloud IAM Admin page][1] で、Datadog サービスアカウントのプリンシパルを選択し、[**Edit principal**](プリンシパルを編集) をクリックします。
3. [**ADD ANOTHER ROLE**](別のロールを追加) をクリックし、[**Storage Object Admin**](ストレージオブジェクト管理者) を選択して保存します。

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

**注:** バケットで IP によるネットワークアクセスを制限している場合は、webhook の IP 範囲を {{< region-param key="ip_ranges_url" link="true" text="IP ranges list">}} 許可リストに追加します。

### 4. Datadog でのパイプライン設定 {#4-configure-the-pipeline-in-datadog}

1. Datadog で、[**Digital Experience > Real User Monitoring > Manage Applications**](デジタルエクスペリエンス > リアルユーザーモニタリング > アプリケーションの管理) に移動します。
2. アプリケーションを選択し、[**Routing > Export Pipelines**](ルーティング > エクスポートパイプライン) に移動します。
3. [**New Export Pipeline**](新しいエクスポートパイプライン) をクリックします。
4. サイドパネルの各セクションに入力します: 

   [**Define Data to Export**](エクスポートするデータの定義)

   エクスポートするデータを選択します。ソースとプリセットの選択肢には、UI 上で明確なラベルが付いています。

   [**File format**](ファイル形式)

   {{< img src="real_user_monitoring/rum_export/rum-export-data-format.png" alt="エクスポートパイプライン設定パネルのデータ選択およびファイル形式オプション" style="width:85%;">}}

   - **Parquet**: BigQuery、Snowflake、Databricks などのデータウェアハウスに直接読み込む場合に最適です。
   - **JSON**: 独自のパイプラインでデータを処理する場合に最適です。

   [**Select Storage Type and Configure Bucket**](ストレージタイプの選択とバケットの設定)

   | プロバイダー | フィールド |
   |---|---|
   | **Amazon S3** | AWS アカウントとロール (AWS インテグレーションから); [**Bucket**](バケット) (必須); [**Path**](パス) (任意のプレフィックス) |
   | **Azure Blob Storage** | Azure テナントとクライアント (Azure インテグレーションから); [**Storage Account**](ストレージアカウント) (必須); [**Container**](コンテナ) (必須); [**Path**] (任意のプレフィックス) |
   | **Google Cloud Storage** | GCP (Google Cloud Platform) サービスアカウント (Google Cloud インテグレーションから); [**Bucket**] (必須); [**Path**] (任意のプレフィックス) |

5. 必要に応じて、[**Test Configuration**](設定をテスト) をクリックします。Datadog は小さなテストファイルをバケットに書き込み、それを読み戻してアクセスを確認します。保存する前に、報告された権限や命名の問題を修正します。
6. [**Add Export Pipeline**](エクスポートパイプラインを追加) をクリックして、パイプラインを開始します。

## パイプラインのステータス {#pipeline-statuses}

作成後、パイプラインには [Export Pipelines] ページで次のいずれかのステータスが表示されます: 

| ステータス| 意味|
|----------|--------------------------------------------------------------------------------------------------------------------------------|
| [Active](アクティブ)| Datadog はイベントを正常にエクスポートしています。                                                                                     |
| [Pending](保留中)| パイプラインが作成または更新されたばかりです。最初のアップロードまで数分お待ちください。                                        |
| [Error](エラー)| Datadog は、通常は権限または命名の問題により、バケットに書き込めませんでした。パイプラインを開き、[**Test Configuration**] を実行して詳細を確認します。|
| [Paused](一時停止中)| パイプラインは無効になっています。イベントはエクスポートされません。                                                                             |

パイプラインが 15 分以上 [**Pending**] のままの場合は、[**Test Configuration**] を実行して根本的な問題を確認します。

## ファイル形式 {#file-format}

ファイルは、日付ごとにアーカイブを簡単にクエリできるようにディレクトリ構造で整理されています。

```
/<path>/dt=<YYYYMMDD>/hour=<HH>/archive_<HHmmss.SSSS>.<UUID>.<ext>
```

| 形式  | 拡張子     | 備考                                                          |
|---------|---------------|----------------------------------------------------------------|
| JSON    | `.json.gz`    | Gzip-compressed newline-delimited JSON.                       |
| Parquet | `.parquet`    | Parquet のネイティブエンコーディング (gzip ラッパーなし)。イベントごとに1行で、型指定された列が含まれます。前処理なしで、Snowflake、BigQuery、および Databricks に直接読み込むことができます。|

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/rum/list
[3]: /ja/api/latest/rum/
[4]: /ja/real_user_monitoring/
[5]: /ja/product_analytics/
[6]: /ja/integrations/amazon-web-services/
[7]: /ja/integrations/azure/
[8]: /ja/integrations/google_cloud_platform/