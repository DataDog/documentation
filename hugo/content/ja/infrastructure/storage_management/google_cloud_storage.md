---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: ブログ
  text: Storage Monitoring を使用した大規模なクラウドストレージの最適化とトラブルシューティング
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: ブログ
  text: Datadog Storage Monitoring でクラウドストレージのコストを削減し、運用効率を向上させる
private: true
title: Google Cloud Storage のストレージ管理
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  Storage Management はプレビュー版です。オブジェクトストレージの監視を開始するには、アクセスをリクエストしてください。
{{< /callout >}}

## セットアップ {#setup}

### ステップ 1: Google Cloud インテグレーションをインストールし、リソース収集を有効にする {#step-1-install-the-google-cloud-integration-and-enable-resource-collection}

Google Cloud プロジェクトから Google Cloud Storage のメトリクスを収集するには、Datadog で Google Cloud インテグレーションをインストールします。監視対象のバケットを含むプロジェクトでリソース収集を有効にします。リソース収集により、Datadogはバケットのラベルをストレージ管理を通じて収集されたメトリクスに関連付けることができます。

**注**: 特定のメトリクス名前空間は無効にできますが、Cloud Storage 名前空間 (gcp.storage) は有効のままにしてください。

### ステップ 2: Storage Insights API を有効にする {#step-2-enable-the-storage-insights-api}

Google Cloud プロジェクトで [Storage Insights][2] API を有効にします。

### ステップ 3: サービスエージェントの権限を付与する {#step-3-grant-service-agent-permissions}

Storage Insights API を有効にすると、次の形式のプロジェクトレベルのサービスエージェントが自動的に作成されます: `service-PROJECT_NUMBER@gcp-sa-storageinsights.iam.gserviceaccount.com`

サービスエージェントには、以下の IAM ロールが必要です:

ソースバケットの 1. `roles/storage.insightsCollectorService` (storage.buckets.getObjectInsights および storage.buckets.get 権限を含む)
宛先バケットの 2. `roles/storage.objectCreator` (storage.objects.create 権限を含む)

### ステップ 4: インベントリレポートの設定を作成する {#step-4-create-an-inventory-report-configuration}

インベントリレポートの設定は、複数の方法で作成できます。最も手早い方法は、Google Cloud CLI または Terraform テンプレートを使用することです。どの方法を使用する場合でも、設定が以下を満たしていることを確認してください。

1. 以下のメタデータフィールドを含めること: `"bucket", "name", "project", "size", "updated", "storageClass"`
2. CSV レポートを生成し、区切り文字として `'\n'`、セパレーターとして `','` を使用すること
3. 以下の宛先パス形式を使用すること: `<BUCKET>/{{date}}`, where `<BUCKET>は監視対象のバケット名です

{{< tabs >}}
{{% tab "Google Cloud CLI" %}}

[Google Cloud CLI][301] を使用して、次のコマンドを実行します。

```
gcloud storage insights inventory-reports create <SOURCE_BUCKET_URL> \
  --no-csv-header \
  --display-name=datadog-storage-monitoring \
  --destination=gs://<DESTINATION_BUCKET>/<SOURCE_BUCKET>/{{date}}> \
  --metadata-fields=project,bucket,name,size,updated,storageClass \
  --schedule-starts=<YYYY-MM-DD> \
  --schedule-repeats=<DAILY|WEEKLY> \
  --schedule-repeats-until=<YYYY-MM-DD>
```

[301]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#create-config-cli

{{% /tab %}}
{{% tab "Terraform" %}}

以下の Terraform テンプレートをコピーし、必要な引数を置き換えて、バケットを含む Google Cloud プロジェクトに適用します。

<!-- vale off -->
{{% collapse-content title="インベントリレポート用の Terraform 設定" level="h4" expanded=true %}}

```hcl
locals {
  source_bucket      = "" # The name of the bucket you want to monitor
  destination_bucket = "" # The bucket where inventory reports are written
  frequency          = "" # Possible values: Daily, Weekly (report generation frequency)
  location           = "" # The location of your source and destination buckets
}

data "google_project" "project" {
}

resource "google_storage_insights_report_config" "config" {
  display_name = "datadog-storage-monitoring"
  location     = local.location
  frequency_options {
    frequency = local.frequency
    start_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
    end_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
  }
  csv_options {
    record_separator = "\n"
    delimiter        = ","
    header_required  = false
  }
  object_metadata_report_options {
    metadata_fields = ["bucket", "name", "project", "size", "updated", "storageClass"]
    storage_filters {
      bucket = local.source_bucket
    }
    storage_destination_options {
      bucket           = google_storage_bucket.report_bucket.name
      destination_path = "${local.source_bucket}/{{date}}"
    }
  }

  depends_on = [
    google_storage_bucket_iam_member.admin
  ]
}

resource "google_storage_bucket" "report_bucket" {
  name                        = local.destination_bucket
  location                    = local.location
  force_destroy               = true
  uniform_bucket_level_access = true
}

resource "google_storage_bucket_iam_member" "admin" {
  bucket = google_storage_bucket.report_bucket.name
  role   = "roles/storage.admin"
  member = "serviceAccount:service-${data.google_project.project.number}@gcp-sa-storageinsights.iam.gserviceaccount.com"
}
```

{{% /collapse-content %}}
<!-- vale on -->

{{% /tab %}}
{{% tab "Datadogが代わりに設定を作成することを許可する" %}}

サービスアカウントに適切な権限を付与すると、Datadog にインベントリレポートの設定を任せることができます:

1. [IAM & Admin](IAM と管理) -> [Service accounts](サービスアカウント) に移動します
2. Datadog サービスアカウントを見つけて、`roles/storageinsights.Admin` ロールを追加します
3. 監視するソースバケットに移動し、以下の権限を付与します。
   - `roles/storage.insightsCollectorService`
   - `roles/storage.ObjectViewer`
4. 宛先バケットに移動し、以下の権限を付与します。
   - `roles/storage.objectCreator`
   - `roles/storage.insightsCollectorService`

あるいは、必要な権限を含むDatadog専用のカスタムロールを作成することもできます。

```
storage.buckets.get
storage.objects.list
storage.buckets.getObjectInsights
storage.buckets.get
storage.objects.create
storageinsights.reportConfigs.get
storageinsights.reportConfigs.create
storageinsights.reportConfigs.list
storageinsights.reportConfigs.update
storage.objects.get
storageinsights.reportDetails.get
storageinsights.reportDetails.list
```

必要な権限を付与すると、Datadog は設定情報を使用してインベントリレポートの設定を作成できます。

{{% /tab %}}
{{< /tabs >}}

### ステップ 5: Datadog サービスアカウントに [Storage Object Viewer](ストレージ オブジェクト閲覧者) ロールを追加する {#step-5-add-the-storage-object-viewer-role-to-your-datadog-service-account}

Datadog に、Google から生成済みのインベントリレポートにアクセスして取得する権限を付与します。この権限は、インベントリレポートが保存されている宛先バケットに対して設定する必要があります。

1. インベントリレポートの宛先バケットを選択します
2. バケットの詳細ページで、[Permissions](権限) タブをクリックします
3. [Permissions] で [Grant Access](アクセス権を付与) をクリックして、新しいプリンシパルを追加します
4. [Principal](プリンシパル): Datadog サービスアカウントのメールアドレスを入力します
5. [Role](ロール): [Storage Object Viewer] (`roles/storage.objectViewer`) を選択します

### セットアップ後の手順 {#post-setup-steps}

セットアップ手順が完了したら、[post-setup][3] フォームに以下の必須情報を入力します:
1. インベントリファイルを保持する宛先バケットの名前
2. 権限が付与されたサービスアカウントの名前
3. 宛先バケット内でファイルが保存されているプレフィックス (ある場合)
4. 監視対象のソースバケットの名前 (インベントリファイルを生成するバケット)
5. インベントリファイルを保持する宛先バケットの Google Cloud ロケーション
6. バケットを含む Google Cloud プロジェクト ID
7. Datadog 組織名

### 検証 {#validation}

セットアップを確認するには:
1. 最初のインベントリレポートが生成されるまで待ちます (日次レポートの場合は最大 24 時間、週次レポートの場合は最大 7 日かかります)。
2. 宛先バケットにインベントリファイルがあるか確認します。
3. Datadog インテグレーションがファイルにアクセスできることを確認します。
4. [**Infrastructure**](インフラストラクチャ) > [**Storage Management**] > [**Installation Recommendations**](インストールの推奨事項) に移動し、設定したバケットがリストに表示されるか確認します。

### トラブルシューティング {#troubleshooting}

問題が発生した場合やサポートが必要な場合:
- Google Cloud プロジェクトごとに、すべてのインベントリファイルに対して宛先バケットを 1 つだけ使用します。
- すべての権限が正しく設定されていることを確認します。
- 問題が解決しない場合は、バケットの詳細、Google Cloud Project ID、Datadog 組織名を添えて、[Datadog にお問い合わせ][1]ください。

[1]: mailto:storage-monitoring@datadoghq.com
[2]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#enable_the_api
[3]: https://forms.gle/c7b8JiLENDaUEqGk8