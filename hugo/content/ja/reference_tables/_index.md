---
aliases:
- /ja/logs/guide/enrichment-tables/
- /ja/logs/guide/reference-tables/
- /ja/integrations/guide/reference-tables
description: CSV ファイルをアップロードするか、クラウドストレージを接続して、カスタムメタデータを Datadog データと組み合わせることで、ログ、セキュリティデータ、および分析を強化します。
further_reading:
- link: /reference_tables/guide/create-update-delete-reference-table-with-api/
  tag: ガイド
  text: API を使用した Reference Table の作成、更新、削除
- link: /logs/log_configuration/processors
  tag: ドキュメント
  text: ルックアッププロセッサーを使用して、Reference Table からログを強化する
- link: /logs/explorer/advanced_search#filter-logs-based-on-reference-tables
  tag: ドキュメント
  text: Reference Table に基づくログのフィルター
- link: /sheets/#lookup
  tag: ドキュメント
  text: Sheets ルックアップ
- link: /events/pipelines_and_processors/lookup_processor/
  tag: ドキュメント
  text: イベントのルックアッププロセッサー
- link: /cloud_cost_management/tag_pipelines/#map-multiple-tags
  tag: ドキュメント
  text: Reference Table を使用して、コストデータに複数のタグを追加する
- link: /metrics/reference_table_joins_with_metrics/
  tag: ドキュメント
  text: メトリクスを使用した Reference Table の結合について
- link: https://www.datadoghq.com/blog/observability-pipelines-reference-tables-log-enrichment/
  tag: ブログ
  text: Reference Table と Observability Pipelines を使用して、動的に更新されるコンテキストをログに追加する
- link: https://www.datadoghq.com/blog/add-context-with-reference-tables/
  tag: ブログ
  text: Reference Table を使用して、ログにさらにコンテキストを追加する
- link: https://www.datadoghq.com/blog/reference-tables/
  tag: ブログ
  text: Reference Table を使用して、カスタムメタデータで既存の Datadog テレメトリを強化する
- link: https://www.datadoghq.com/blog/add-context-with-reference-tables-in-cloud-siem/
  tag: ブログ
  text: Datadog Reference Table を使用して、Cloud SIEM の検出と調査にさらなるコンテキストを付与する
- link: https://www.datadoghq.com/blog/observability-pipelines-servicenow-cmdb-enrichment
  tag: ブログ
  text: SIEM またはログツールにルーティングする前に ServiceNow CMDB コンテキストでログを強化する
- link: https://www.datadoghq.com/blog/observability-pipelines-mssp
  tag: ブログ
  text: Datadog Observability Pipelines で MSSP のログ収集と集計を簡素化する
title: Reference Table
---
## 概要 {#overview}

Reference Table を使用すると、Datadog にすでにある情報にカスタムメタデータを結合することができます。情報のテーブルを含む CSV ファイルをアップロードすることで、顧客の詳細、サービス名と情報、または IP アドレスなどの新しいエンティティを定義することができます。エンティティは、Reference Table の主キーと関連するメタデータによって表現されます。

{{< img src="reference_tables/reference_table.png" alt="org id、org name、parent org、account owner、csm の列にデータが格納されたリファレンステーブル" style="width:100%;">}}

たとえば、次のようなことができます。

- **迅速な調査のためにログとセキュリティデータを強化する:** 顧客名、アカウントオーナー、脅威インテリジェンス、エラーコードの説明など、最新のビジネスコンテキストでログ、トレース、およびセキュリティイベントを相関させて、トラブルシューティングと分析を加速します。
- **ターゲット分析やコスト管理のためにユーザーとリソースをセグメント化する:** ユーザー層、チーム、ビジネスユニットなどの意味のあるセグメントにユーザー、顧客、またはクラウドリソースをグループ化し、Tag Pipelines などのツールを使用して、より深い製品分析と正確なコスト帰属を実現します。
- **高度なクエリとレポートのためにデータを強化する:** Sheets、DDSQL Editor、または Notebooks で Reference Table から外部データを結合して、技術的な専門知識なしで複雑なクエリ、集約を実行し、カスタムレポートを作成します。

## Reference Table を作成する {#create-a-reference-table}

Datadog は、インテグレーションや手動 CSV アップロードを含む次のデータソースをサポートしています。

{{< tabs >}}
{{% tab "手動アップロード" %}}

{{< ui >}}New Reference Table +{{< /ui >}} をクリックしてから、CSV ファイルをアップロードし、適切な列に名前を付けて、ルックアップのプライマリキーを定義します。

{{< img src="reference_tables/schema_setup.png" alt="org_id を主キーとするテーブルと、org id、org name、parent org、account owner、および csm のデータを持つ列が表示された、Define the Schema セクション " style="width:100%;">}}

**注**: CSV の手動アップロードは、200MB までのファイルをサポートしています。

テーブルを作成した後、別の CSV ファイルをアップロードすることなく [UI でその行を編集](#edit-rows-in-the-ui)できます。

{{% /tab %}}
{{% tab "クラウドストレージ" %}}

{{% collapse-content title="Amazon S3" level="h3" id="amazon-s3" %}}

Reference Table は、Amazon S3 バケットから CSV ファイルを自動的にプルして、データを最新の状態に保つことができます。インテグレーションでは、S3 で CSV ファイルへの変更が検索され、ファイルが更新されると、Reference Table が新しいデータに置き換えられます。初期 Reference Table を一度構成しておけば、S3 API を使用した API での更新も可能です。**注**: CSV ファイルの内容に変更がない場合は、Reference Table は置き換えられません。

S3 から Reference Table を更新するために、Datadog は [AWS インテグレーション][1]用に構成した AWS アカウントの IAM ロールを使用します。このロールをまだ作成していない場合は、[こちらの手順][2]で作成してください。このロールが Reference Table を更新できるようにするには、次のアクセス許可ステートメントを IAM ポリシーに追加します。バケット名は、環境に合わせて編集します。

**注**: サーバーサイド暗号化を使用する場合、Amazon S3 管理キー (SSE-S3) または AWS Key Management Service キー (SSE-KMS) で暗号化された Reference Table をアップロードできます。

```json
{
	"Statement": [
		{
			"Sid": "EnrichmentTablesS3",
			"Effect": "Allow",
			"Action": [
				"s3:GetObject",
				// Grant KMS decrypt permissions if uploading KMS-encrypted object
				// "kms:Decrypt",
				"s3:ListBucket"
			],
			"Resource": [
				"arn:aws:s3:::<MY_BUCKET_NAME_1/*>",
				"arn:aws:s3:::<MY_BUCKET_NAME_2>"
			]
		}
	],
	"Version": "2012-10-17"
}
```
#### テーブルを定義する {#define-the-table}

{{< ui >}}New Reference Table +{{< /ui >}} をクリックしてから名前を追加し、{{< ui >}}Amazon S3{{< /ui >}} を選択し、すべてのフィールドに入力し、インポートをクリックして、ルックアップのプライマリキーを定義します。

{{< img src="reference_tables/s3_table.png" alt="Amazon S3 タイルを選択し、AWS Account、Bucket、Path のデータを記入した、データをアップロードするセクション" style="width:100%;">}}

**注**: S3 バケットからのアップロードは、200MB までのファイルをサポートしています。

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: https://docs.datadoghq.com/ja/integrations/amazon_web_services/?tab=automaticcloudformation#installation

{{% /collapse-content %}}
{{% collapse-content title="Azure Storage" level="h3" id="azure-storage" %}}

1. まだの場合は、Reference Table をインポートするストレージアカウントを保持するサブスクリプション内で、[Azure インテグレーション][1]をセットアップしてください。これには、[Datadog がインテグレーションできるアプリ登録の作成][2]を伴います。
2. Azure Portal で、Reference Table ファイルを保存するストレージアカウントを選択します。
3. ストレージアカウント内で、{{< ui >}}Access Control (IAM){{< /ui >}} に移動し、{{< ui >}}Add{{< /ui >}} > {{< ui >}}Add Role Assignment{{< /ui >}} を選択します。
4. {{< ui >}}Storage Blob Data Reader{{< /ui >}} ロールを入力して選択します。[{{< ui >}}Storage Blob Data Reader{{< /ui >}} ロール][3]は、Datadog がストレージコンテナや Blob を読み込んで一覧表示できるようにするものです。
5. {{< ui >}}Members{{< /ui >}} タブで、{{< ui >}}\+ Select members{{< /ui >}} をクリックします。ステップ 1 で作成したアプリ登録を選択します。

   {{< img src="reference_tables/add_members.png" alt="Azure Portal の Members セクションで、メンバーが選択され、Name、Object ID、Type にデータが入力された状態" style="width:85%;">}}

ロールの確認と割り当てが完了したら、Azure から Reference Table にインポートすることができます。Datadog で Azure の構成が更新されるまで、数分かかる場合があります。

{{< img src="reference_tables/azure_table.png" alt="新規リファレンステーブルのワークフローのデータをアップロードまたはインポートするセクションにある Azure Storage タイル" style="width:80%;">}}

詳しくは、[Azure インテグレーションドキュメント][4]を参照してください。

**注**: クラウドオブジェクトストレージからのアップロードは、200MB までのファイルをサポートしています。

[1]: https://app.datadoghq.com/integrations/azure
[2]: /ja/integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
[3]: https://learn.microsoft.com/en-us/azure/role-based-access-control/built-in-roles#storage-blob-data-reader
[4]: /ja/integrations/azure/

{{% /collapse-content %}}
{{% collapse-content title="Google Cloud Storage" level="h3" id="google-cloud-storage" %}}

### Google Cloud Storage {#google-cloud-storage}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">Reference Table は、選択した <a href="/getting_started/site">Datadog サイト</a> ({{< region-param key="dd_site_name" >}}) では利用できません</div>
{{% /site-region %}}

1. Datadog で Google Cloud インテグレーションをセットアップしていない場合、または従来の Google プロジェクト ID ファイル (従来のプロジェクトであることは GCP インテグレーションタイルに表示されています) を使用している場合は、[Google Cloud Platform インテグレーション][1]のセットアップ手順に従ってください。これには、[Google Cloud サービスアカウント][2]の作成が含まれます。

1. Google Cloud コンソールから、{{< ui >}}Cloud Storage{{< /ui >}} ページに移動します。

1. アクセス権を与えたいバケットを見つけてクリックします。

1. {{< ui >}}Permissions{{< /ui >}} タブをクリックします。「プリンシパル別に表示」の下にある {{< ui >}}Grant Access{{< /ui >}} ボタンをクリックします。

1. 表示されるウィンドウで、「新しいプリンシパル」フィールドの下に、ステップ 1 で作成して GCP タイルに追加したサービスアカウントのメールアドレスを入力します。「ロールを割り当てる」の下で、{{< ui >}}Storage Object Viewer{{< /ui >}} ロールを選択します。{{< ui >}}Save{{< /ui >}} をクリックします。

{{< img src="reference_tables/grant_access.png" alt="アクセスを許可する構成を示す Google Cloud コンソール" style="width:100%;" >}}

ロールの確認と割り当てが完了したら、Google Cloud から Reference Table にインポートすることができます。Datadog で構成が更新されるまで、数分かかる場合があります。

{{< img src="reference_tables/gcp_table.png" alt="新しいリファレンステーブルを作成する際に、データのアップロードまたはインポートで GCP ストレージを選択します" style="width:100%;" >}}

**注**: クラウドオブジェクトストレージからのアップロードは、200MB までのファイルをサポートしています。

[1]: /ja/integrations/google_cloud_platform/#setup
[2]: /ja/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /collapse-content %}}
{{% collapse-content title="Terraform" level="h3" id="terraform" %}}

[`datadog_reference_table`][9] リソースを使用して、Infrastructure as Code としてリファレンステーブルを管理します。テーブルスキーマ、プライマリキー、およびクラウドストレージアクセスの詳細でリソースを構成します。

**注**: Terraform はクラウドストレージのアップロードと同じファイルサイズ制限をサポートしています。詳細については、[Reference Table の制限](#reference-table-limits)を参照してください。

[9]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/reference_table

{{% /collapse-content %}}

{{% /tab %}}
{{% tab "API" %}}

[Datadog API][8] を使用して、プログラムでリファレンステーブルを作成します。

[Reference Table を作成するエンドポイント][10]を使用して、クラウドストレージまたはローカルファイルからリファレンステーブルを作成します。
- クラウドストレージソース (S3、Azure、GCS) の場合、クラウドストレージ内の CSV ファイルを指す `access_details` を `file_metadata` で指定します。
- ローカルファイルの場合、`POST /api/latest/reference-tables/uploads` を呼び出してアップロード ID を取得し、CSV データをアップロードします。その後、`upload_id` を `file_metadata` で指定して、Reference Table を作成するエンドポイントを呼び出します。

**注**: API はクラウドストレージのアップロードと同じファイルサイズ制限をサポートしています。詳細については、[Reference Table の制限](#reference-table-limits)を参照してください。

ローカル CSV ファイルをバックエンドとする Reference Table を API で管理する詳細な手順については、[API を使用したリファレンステーブルの作成、更新、削除][11]を参照してください。

[8]: /ja/api/latest/reference-tables/
[10]: /ja/api/latest/reference-tables/#create-reference-table
[11]: /ja/reference_tables/guide/create-update-delete-reference-table-with-api/

{{% /tab %}}
{{% tab "インテグレーション" %}}

{{% collapse-content title="Databricks" level="h3" id="databricks" %}}

まず、アカウントを使用して [Databricks インテグレーションを構成][14]し、そのアカウントに[ソースデータへの読み取りアクセス権を付与][22]します。

1. [Reference Table ページ][16]で、{{< ui >}}New Reference Table{{< /ui >}} をクリックし、{{< ui >}}Databricks{{< /ui >}} を選択します。
2. 構成を完了します。
   - {{< ui >}}Table name{{< /ui >}}: Datadog 内の Reference Table の一意の名前。
   - {{< ui >}}Databricks Account{{< /ui >}}: Databricks インテグレーションで接続したワークスペースを選択します。リストに表示されない場合は、{{< ui >}}Add Databricks account{{< /ui >}} をクリックします。
   - {{< ui >}}Databricks Table Name{{< /ui >}}: 取り込むソーステーブルまたはビュー。
   - {{< ui >}}Primary Key{{< /ui >}}: 各行を一意に識別する列。
3. {{< ui >}}Save{{< /ui >}} をクリックします。Reference Table ページに戻ります。

データ転送とクエリのコストを抑えるには、必要な行と列のみを選択する[ビュー][23]を使用します。コストのかかるクエリについては、マテリアライズドビューまたは事前計算済みテーブルを検討します。

作成後、{{< ui >}}Databricks Account{{< /ui >}} および {{< ui >}}Databricks Table Name{{< /ui >}} を編集できます。テーブルを開き、{{< ui >}}Update Config{{< /ui >}} をクリックします。Reference Table 名とプライマリキーは変更できません。

#### トラブルシューティング {#databricks-troubleshooting}

最初の同期が完了するまで数分待ちます。

- 同期のステータスとエラーについては、[Databricks 取り込みイベント][20]を確認します。
- [Reference Table ページ][16]でテーブル名を検索し、プレビューを開いてデータを確認します。
- 取り込みに失敗した場合は、アカウントの読み取り権限と、ソーステーブルまたはビューの構成を確認します。

[14]: /ja/integrations/databricks/#connect-to-a-new-databricks-workspace
[16]: https://app.datadoghq.com/reference-tables
[20]: https://app.datadoghq.com/event/explorer?query=source%3Adatabricks%20service%3Aintegration-reference-table
[22]: /ja/integrations/databricks/#reference-table-configuration
[23]: https://docs.databricks.com/aws/en/views/

{{% /collapse-content %}}

{{% collapse-content title="Salesforce" level="h3" id="salesforce" %}}

まず、アカウントを使用して [Salesforce インテグレーションを構成][17]し、そのアカウントに[ソースオブジェクトおよびフィールドへの読み取りアクセス権を付与][22]します。

1. [Reference Table ページ][16]で、{{< ui >}}New Reference Table{{< /ui >}} をクリックし、{{< ui >}}Salesforce{{< /ui >}} を選択します。
2. 構成を完了します。
   - {{< ui >}}Table name{{< /ui >}}: Datadog 内の Reference Table の一意の名前。
   - {{< ui >}}Salesforce Org{{< /ui >}}: Salesforce インテグレーションで接続した組織を選択します。リストに表示されない場合は、{{< ui >}}Add Salesforce account{{< /ui >}} をクリックします。
   - {{< ui >}}Primary Key{{< /ui >}}: `Id` など、クエリから返される、各行を一意に識別するフィールド。
   - {{< ui >}}Salesforce Query{{< /ui >}}: 実行する SOQL クエリ (例: `SELECT Id, AccountId, OwnerId, Name FROM Contact`)。`Name` または `CustomField__c` など、オブジェクト上のフィールドを直接選択します。`Account.Name` のようなリレーションシップフィールドはサポートされていません。保存前にクエリを確認するには、[Salesforce Developer Console][19] で実行します。
3. {{< ui >}}Save{{< /ui >}} をクリックします。Reference Table ページに戻ります。

作成後、テーブルを開いて {{< ui >}}Update Config{{< /ui >}} をクリックすると、{{< ui >}}Salesforce Query{{< /ui >}} を編集できます。テーブル名、Salesforce 組織、およびプライマリキーは変更できません。

#### トラブルシューティング {#salesforce-troubleshooting}

最初の同期が完了するまで数分待ちます。

- 同期のステータスとエラーについては、[Salesforce 取り込みイベント][20]を確認します。
- [Reference Table ページ][16]でテーブル名を検索し、プレビューを開いてデータを確認します。
- 取り込みに失敗した場合は、クエリ対象のオブジェクトとフィールドに対するアカウントのアクセス権、および SOQL クエリを確認します。

[16]: https://app.datadoghq.com/reference-tables
[17]: /ja/integrations/salesforce/#step-4-connect-your-org
[19]: https://help.salesforce.com/s/articleView?id=platform.code_dev_console_tab_query_editor.htm&type=5
[20]: https://app.datadoghq.com/event/explorer?query=source%3Asalesforce%20service%3Aintegration-reference-table
[22]: /ja/integrations/salesforce/#optional-enable-ingestion-of-reference-tables

{{% /collapse-content %}}

{{% collapse-content title="ServiceNow" level="h3" id="servicenow" %}}

まず、アカウントを使用して [ServiceNow インテグレーションを構成][18]し、[Query Builder へのアクセス権を構成してクエリをスケジュール][22]します。

1. [Reference Table ページ][16]で、{{< ui >}}New Reference Table{{< /ui >}} をクリックし、{{< ui >}}ServiceNow{{< /ui >}} を選択します。
2. 構成を完了します。
   - {{< ui >}}Table name{{< /ui >}}: Datadog 内の Reference Table の一意の名前。
   - {{< ui >}}Instance{{< /ui >}}: ServiceNow インテグレーションで接続したインスタンスを選択します。リストに表示されない場合は、{{< ui >}}Add ServiceNow account{{< /ui >}} をクリックします。
   - {{< ui >}}Query{{< /ui >}}: 取り込む保存済み Query Builder クエリ。
   - {{< ui >}}Primary Key{{< /ui >}}: 各行を一意に識別する、クエリのルート CI の列。
   - {{< ui >}}Additional Fields{{< /ui >}} (オプション): `vendor.manufacturer.name` のような、Query Builder フィールド以外に含める Dot-walked フィールドパス。
3. {{< ui >}}Save{{< /ui >}} をクリックします。Reference Table ページに戻ります。

追加のフィールドには、ServiceNow Table API でサポートされているパスを使用する必要があります。列名は、ルートテーブル名とパスの最後の 2 つの部分を組み合わせます。たとえば、ルートテーブルが `cmdb_ci_server` の `vendor.manufacturer.name` は `cmdb_ci_server_manufacturer_name` を作成します。

作成後、{{< ui >}}Query{{< /ui >}} および {{< ui >}}Additional Fields{{< /ui >}} を編集できます。テーブルを開き、{{< ui >}}Update Config{{< /ui >}} をクリックします。テーブル名、ServiceNow インスタンス、およびプライマリキーは変更できません。

#### トラブルシューティング {#servicenow-troubleshooting}

スケジュールされた Query Builder クエリの実行後、最初の同期が完了するまで数分待ちます。

- 同期のステータスとエラーについては、[ServiceNow 取り込みイベント][20]を確認します。
- [Reference Table ページ][16]でテーブル名を検索し、プレビューを開いてデータを確認します。
- 取り込みに失敗した場合は、アカウントの Query Builder へのアクセス権と、スケジュールされたクエリの設定を確認します。

[16]: https://app.datadoghq.com/reference-tables
[18]: /ja/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[20]: https://app.datadoghq.com/event/explorer?query=source%3Aservicenow%20service%3Aintegration-reference-table
[22]: /ja/integrations/guide/servicenow-cmdb-enrichment-setup/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="Snowflake" level="h3" id="snowflake" %}}

まず、アカウントを使用して [Snowflake インテグレーションを構成][15]し、そのアカウントに[ソースデータへの読み取りアクセス権を付与][22]します。

1. [Reference Table ページ][16]で、{{< ui >}}New Reference Table{{< /ui >}} をクリックし、{{< ui >}}Snowflake{{< /ui >}} を選択します。
2. 構成を完了します。
   - {{< ui >}}Table name{{< /ui >}}: Datadog 内の Reference Table の一意の名前。
   - {{< ui >}}Snowflake Account{{< /ui >}}: Snowflake インテグレーションで接続したアカウントを選択します。リストに表示されない場合は、{{< ui >}}Add Snowflake account{{< /ui >}} をクリックします。
   - {{< ui >}}Query{{< /ui >}}: 取り込むデータを選択する SQL (例: `SELECT customer_id, tier FROM database.schema.customers`)。
   - {{< ui >}}Primary Key{{< /ui >}}: クエリから返される、各行を一意に識別する列。
3. {{< ui >}}Save{{< /ui >}} をクリックします。テーブルの詳細ページにリダイレクトされます。最初の同期が完了するまで数分待ちます。

データ転送とクエリのコストを抑えるには、クエリの対象を必要な行と列のみに絞ります。

作成後、テーブルを開いて {{< ui >}}Update Config{{< /ui >}} をクリックすると、{{< ui >}}Snowflake Account{{< /ui >}} および {{< ui >}}Query{{< /ui >}} を編集できます。テーブル名とプライマリキーは変更できません。

[15]: /ja/integrations/snowflake-web/#connect-your-snowflake-account
[16]: https://app.datadoghq.com/reference-tables
[22]: /ja/integrations/snowflake-web/#reference-tables

{{% /collapse-content %}}

{{% collapse-content title="BigQuery" level="h3" id="bigquery" %}}

まず、サービスアカウントを使用して [Google Cloud インテグレーションを設定][21]し、[BigQuery へのアクセス権を付与][22]します。BigQuery がソースとしてリストに表示されない場合は、[サポート][5]に連絡して利用可能かどうかを確認してください。

1. [Reference Table ページ][16]で、{{< ui >}}New Reference Table{{< /ui >}} をクリックし、{{< ui >}}BigQuery{{< /ui >}} を選択します。
2. 構成を完了します。
   - {{< ui >}}Table name{{< /ui >}}: Datadog 内の Reference Table の一意の名前。
   - {{< ui >}}Service Account Email{{< /ui >}}: Google Cloud インテグレーションで登録したサービスアカウントを選択します。リストに表示されない場合は、{{< ui >}}Add GCP Account with BigQuery Access{{< /ui >}} をクリックします。
   - {{< ui >}}Project ID{{< /ui >}}: クエリを実行するプロジェクト。利用可能なプロジェクトは、選択したサービスアカウントによって異なります。
   - {{< ui >}}Location{{< /ui >}}: BigQuery データセットの場所 (`US`、`EU`、`us-east1` など)。
   - {{< ui >}}SQL Query{{< /ui >}}: 実行する BigQuery SQL。完全修飾テーブル名をバッククォートで囲みます (例: ``SELECT customer_id, tier FROM `project_id.dataset_id.customers` ``)。
   - {{< ui >}}Primary Key{{< /ui >}}: クエリから返される、各行を一意に識別する列。
3. {{< ui >}}Save{{< /ui >}} をクリックします。テーブルの詳細ページにリダイレクトされます。最初の同期が完了するまで数分待ちます。

Datadog によって実行されるクエリには、BigQuery の料金が発生します。必要な行と列のみを選択します。

作成後、テーブルを開いて {{< ui >}}Update Config{{< /ui >}} をクリックすると、{{< ui >}}Location{{< /ui >}} および {{< ui >}}SQL Query{{< /ui >}} を編集できます。テーブル名、サービスアカウント、プロジェクト、およびプライマリキーは変更できません。

#### トラブルシューティング {#bigquery-troubleshooting}

プロジェクトが利用できない場合は、サービスアカウントの Google Cloud インテグレーション設定にプロジェクトを追加します。

[5]: /ja/help/
[16]: https://app.datadoghq.com/reference-tables
[21]: /ja/integrations/google-cloud-platform/#setup
[22]: /ja/integrations/google-cloud-bigquery/#reference-tables

{{% /collapse-content %}}

{{% /tab %}}
{{< /tabs >}}

この Reference Table を使用して、[ルックアッププロセッサー][1]でログに属性を追加できます。

## 検証ルール {#validation-rules}

Reference Table の名前と列のヘッダーは、以下の命名規則で検証され、必要に応じて自動的に更新または正規化されます。

| ルール     | 正規化 |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 名前とヘッダーは重複できません。											| 重複した名前は列挙されます。たとえば、`fileid` が名前として 2 回使用された場合、最初のインスタンスは `fileid1` に、2 番目のインスタンスは `fileid2` になります。名前またはヘッダーを列挙した際に、56 文字を超える場合は拒否され、名前を変更する必要があります。|
| 名前とヘッダーに大文字を含めることはできません。								| 大文字で書かれた名前は小文字に変換されます。この変換の結果、名前が重複することがありますが、その場合は列挙されます。たとえば、`Fileid` と `FileID` は両方とも `fileid` になり、それぞれ `fileid1` と `fileid2` に列挙されます。|
| 名前とヘッダーにスペースを含めることはできません。											| 先頭と末尾のスペース以外のスペースは、アンダースコア `_` 文字に置き換えられます。先頭および末尾のスペースは削除されます。たとえば、`customer names` は `customer_names` に置き換えられます。|
| 名前とヘッダーは小文字で始める必要があります。							| 大文字は小文字に変換されます。文字以外の先頭の文字は削除されます。たとえば、`23Two_three` は `two_three` になります。	|
| 名前とヘッダーは、小文字のアルファベット、数字、および `_` 文字のみをサポートします。| サポートされていない文字はアンダースコア (`_`) に置き換えられます。ただし、上記のルールのいずれかに違反する場合は、その文字は該当するルールに従って正規化されます。				|
| 名前とヘッダーは 56 文字以内にする必要があります。									| 正規化は行われません。56 文字を超える名前とヘッダーは拒否され、名前を変更する必要があります。|

## Reference Table を変更する {#modify-a-reference-table}

### UI で行を編集する {#edit-rows-in-the-ui}

別の CSV ファイルをアップロードする代わりに、UI で行を個別に編集します。UI 編集は、**ローカルファイル** をソースとする Reference Table でのみ利用できます。クラウドストレージやインテグレーションを利用するテーブルでは利用できません。編集には `reference_tables_write` 権限とテーブルへの編集アクセス権が必要です。[権限][13]セクションを参照してください。

1. Reference Table の詳細ページを開きます。
2. **テーブルプレビュー** で、{{< ui >}}Edit Table{{< /ui >}} をクリックします。
3. 行に変更を加えます。
   - セルをクリックして値を編集します。
   - {{< ui >}}Add Row{{< /ui >}} をクリックして行を追加します。
   - 行にカーソルを合わせ、ゴミ箱アイコン ({{< ui >}}Remove row{{< /ui >}}) をクリックして削除します。
4. 不足または重複しているプライマリキーや、列のタイプと一致しない値など、ハイライトされた検証エラーを解決します。
5. {{< ui >}}Save Version{{< /ui >}} をクリックして変更を適用します。

{{< ui >}}Save Version{{< /ui >}} をクリックするまで、変更内容は下書きとして保持されます。下書きには、テーブルの異なるページで行った編集や、検索フィールドで見つけた行に対する編集が含まれます。編集または削除していない行は変更されません。{{< ui >}}Cancel{{< /ui >}} をクリックして確認し、保存されていない変更を破棄します。

10,000 行未満のテーブルの場合、すべての行を閲覧および編集するには番号付きページを使用します。10,000 行以上のテーブルの場合、プレビューに最初の 100 行が表示されます。

どちらのテーブルサイズでも、検索フィールドを使用してプライマリキーで行を検索して編集します。フィールドには、{{< ui >}}Search by{{< /ui >}} の後にプライマリキーの列名が表示されます (例: {{< ui >}}Search by id{{< /ui >}})。

### CSV ファイルでデータを置き換える {#replace-data-with-a-csv-file}

既存の Reference Table を新しいデータで変更するには、テーブルを選択し、右上の {{< ui >}}Update Config{{< /ui >}} をクリックします。
選択した CSV がテーブルにアップサートされます。つまり、次のようになります。

* 同じ主キーを持つ既存の行はすべて更新される
* すべての新しい行が追加される
* 新しいファイルに含まれない古い行はすべて削除される

テーブルが保存されると、アップサートされた行は非同期で処理され、プレビューで更新されます。更新が完了するまでには、最大で 10 分かかる場合があります。

## Reference Table をエクスポートする {#export-a-reference-table}

Reference Table をエクスポートするには、テーブルを選択し、{{< ui >}}Query in DDSQL Editor{{< /ui >}} をクリックします。そこから、[DDSQL Editor][7]を使用して CSV や Dashboard などにエクスポートできます。

{{< img src="reference_tables/query_ddsql.png" alt="結果の上に Query in DDSQL Editor というラベルの青いボタンが表示されたテーブルプレビュー" style="width:100%;" >}}

## Reference Table を削除する {#delete-a-reference-table}

Reference Table を削除するには、テーブルを選択し、右上の歯車アイコンをクリックし、{{< ui >}}Delete Table{{< /ui >}} をクリックします。
テーブルと関連するすべての行が削除されます。

Reference Table を使用しているルックアッププロセッサーがある場合、ログエンリッチメントが停止します。エンリッチメントが停止するまで、最大で 10 分かかる場合があります。

## Reference Table アクティビティを監視する {#monitor-reference-table-activity}

[Audit Trail][2] または[変更イベント][3]でリファレンステーブルのアクティビティを監視することができます。特定のリファレンステーブルの監査証跡と変更イベントを表示するには、そのテーブルを選択し、{{< ui >}}Update Config{{< /ui >}} の隣にある設定アイコンをクリックします。監査証跡を表示するには、組織の管理権限が必要です。

### Audit Trail {#audit-trail}

リファレンステーブルの監査証跡を使用して、ユーザーをトリガーとするアクションを追跡することができます。監査証跡イベントは、ユーザーが最初に CSV ファイルをアップロードまたはインポートしたとき、またはユーザーがリファレンステーブルを作成、変更、または削除したときに送信されます。

`reference_table_file` アセットタイプはインポート/アップロードのイベントを表示し、`reference_table` アセットタイプはリファレンステーブルのイベントを表示します。監査証跡は、リファレンステーブルの内容の観測可能性を提供します。

### 変更イベント {#change-events}

リファレンステーブルの変更イベントを使用して、自動化またはユーザートリガーによるアクションを追跡します。イベントは、クラウドファイルがユーザーまたは自動更新からインポートされたときに送信されます。(ローカルファイルのアップロード時は、変更イベントは生成されません)。イベントはユーザートリガーのアクションを追跡できますが、主にリファレンステーブルが自動的に新しい CSV ファイルを取り込む際のトリガーインポートを追跡するために使用されます。

イベントには、インポートの成功ステータス、パス、テーブル名に関する情報が含まれます。エラーが発生した場合は、エラーの種類に関する情報が提供されます。

### アラート {#alerting}

インポート中に発生したエラーについてアラートを受けるには、リファレンステーブルの変更イベントに[イベントモニター][4]を使用します。リファレンステーブルの変更イベントは `reference_tables` ソースから送信されます。

{{< ui >}}Monitors{{< /ui >}} タブからモニターを作成することも、{{< ui >}}New Reference Table +{{< /ui >}} の横にある設定アイコンをクリックして、あらかじめ入力されたモニターを生成することもできます。

## Reference Table の制限 {#reference-table-limits}
- リファレンステーブルには最大 200 列まで含めることができます
- 1 行のサイズが 500KiB を超えることはできません
- UI 経由でアップロードできるリファレンステーブルファイルのサイズは最大 200MB です
- クラウドバケットファイルからアップロードできるリファレンステーブルファイルのサイズは最大 200MB です
- インテグレーションを介してアップロードできるリファレンステーブルファイルのサイズは最大 200MB です
- 1 つの組織につき、リファレンステーブルを最大 100 個まで作成できます

これらの制限を超えるユースケースがある場合は、[サポート][5]までお問い合わせください。

## 自動更新頻度 {#automatic-update-frequency}

Reference Table は、データソースに応じて自動的に更新できます。

- **クラウドファイルストレージ** (Amazon S3、Azure Storage、Google Cloud Storage): 5 分ごと
- **インテグレーション**: 1 時間ごと
- **CSV 手動アップロード**: 自動更新非対応

## 権限 {#permissions}

### ロールベースのアクセス {#role-based-access}
Reference Table を表示するには、`reference_tables_read` 権限が必要です。Reference Table を作成または変更するには、`reference_tables_write` 権限が必要です。

権限の詳細については、[RBAC のドキュメント][6]を参照してください。

### きめ細かなアクセス制御 {#granular-access-controls}
個々のテーブルへのアクセスを制限するには、表示または編集を許可するチーム、ロール、またはユーザーのリストを指定します。

{{< img src="reference_tables/granular_permissions.png" alt="テーブルのきめ細かいアクセス権限の設定をサポートする Permissions 歯車オプション" style="width:100%;">}}

1. テーブルをクリックして詳細ページを開きます。
2. 右上隅の歯車アイコンをクリックします。
3. メニューから {{< ui >}}Permissions{{< /ui >}} を選択します。
4. {{< ui >}}Restrict Access{{< /ui >}} をクリックします。
5. ドロップダウンを使用して、チーム、ロール、またはユーザーを 1 つ以上選択します。
6. {{< ui >}}Add{{< /ui >}} をクリックします。
7. {{< ui >}}Editor{{< /ui >}} または {{< ui >}}Viewer{{< /ui >}} を選択します。
8. {{< ui >}}Save{{< /ui >}} をクリックして変更を適用します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/processors/lookup_processor/
[2]: /ja/account_management/audit_trail/
[3]: /ja/events/
[4]: /ja/monitors/types/event/
[5]: /ja/help/
[6]: /ja/account_management/rbac/permissions/#reference-tables
[7]: /ja/ddsql_editor/#save-and-share-queries
[13]: /ja/reference_tables/#permissions