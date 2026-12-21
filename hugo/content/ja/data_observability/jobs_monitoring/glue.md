---
description: 'Datadog で AWS Glue ジョブの Data Observability: Jobs Monitoring を有効化'
further_reading:
- link: /data_jobs
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/amazon-web-services/
  tag: ドキュメント
  text: AWSインテグレーション
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
- link: https://www.datadoghq.com/blog/aws-glue-data-observability/
  tag: ブログ
  text: ビジネスに影響が出る前に AWS Glue の古くなったデータを検知
title: Jobs Monitoring for AWS Glue
---
## 概要 {#overview}

[Data Observability: Jobs Monitoring][6] により、AWS Glue ジョブのパフォーマンスと信頼性を可視化できます。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- 監視対象の AWS Glue ジョブがある AWS アカウント。
- [Datadog AWS インテグレーション][1]がそのアカウントに対して設定されていること。
- Datadog ロールのポリシーを変更するための IAM 権限。

## AWS アカウントを設定する {#configure-the-aws-account}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2]に移動します。
2. AWS Glue の横にある [{{< ui >}}Configure{{< /ui >}}] をクリックします。

   {{< img src="data_observability/aws_glue/settings-configure-button.png" alt="[Data Observability Settings](データオブザーバビリティ設定) ページの AWS Glue 設定オプション" style="width:100%;" >}}

3. すでに Datadog に接続されている既存の AWS アカウントを選択するか、新しいアカウントを追加します。新しいアカウントの追加方法については、[AWS インテグレーションのドキュメント][1]を参照します。

   {{< img src="data_observability/aws_glue/account-selection.png" alt="設定フローにおける AWS アカウント選択ドロップダウン" style="width:100%;" >}}

## 必要な IAM 権限を追加する {#add-required-iam-permissions}

データオブザーバビリティクローラーが Glue ジョブを監視するには、追加の権限が必要です。AWS インテグレーション用に設定された Datadog IAM ロールに、以下のポリシーをアタッチします。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "glue:GetCatalog",
        "glue:GetDatabase",
        "glue:GetDatabases",
        "glue:GetJobRun",
        "glue:GetJobRuns",
        "glue:GetJob",
        "glue:GetJobs",
        "glue:GetTable",
        "glue:GetTables",
        "glue:ListJobs",
        "s3:ListBucket",
        "kms:Decrypt",
        "lakeformation:GetDataAccess"
      ],
      "Resource": ["*"]
    },
    {
      "Sid": "AllowIcebergMetadataOnly",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion"
      ],
      "Resource": [
        "arn:aws:s3:::*/metadata/*"
      ]
    }
  ]
}
```

これらの権限の一部は、Glue 内の Iceberg テーブルの監視に関連しています。データセット関連の IAM 権限の詳細については、[AWS Glue のデータ品質監視に関するドキュメント][7]を参照します。

## クローラーを設定する {#configure-the-crawler}

1. Glue ジョブが存在する AWS リージョンを選択します。
2. [{{< ui >}}Job Monitoring{{< /ui >}}] トグルを有効にします。

   {{< img src="data_observability/aws_glue/crawler-configuration.png" alt="リージョン選択と同期頻度オプションを示すクローラー設定" style="width:100%;" >}}

3. [{{< ui >}}Save{{< /ui >}}] をクリックします。

## (任意) Glue ジョブのログの設定 {#optional-configure-glue-jobs-logs}

1. AWS ログを CloudWatch から Datadog に送信するには、[これらの手順][5]に従います。
2. AWS Glue ログをキャプチャするには、**AWS CloudWatch** でトリガーを手動で設定します。
   デフォルトでは、Glue ログは以下のロググループに保存されます。
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

3. **注**: ログが Datadog に取り込まれた後、CloudWatch ロググループ名は Datadog Logs の `host` 属性にマッピングされます。
4. `host` 属性が一致するログを含むログインデックスを作成します: 
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

これにより、ログが検索可能になり、**Data Observability: Jobs Monitoring** の {{< ui >}}Glue{{< /ui >}} タブで利用できるようになります。

## (任意) Glue メトリクスの設定 {#optional-configure-glue-metrics}

Glue メトリクスを収集するには、[Glue Integration][4] タイルを有効にします。
メトリクスは、**Data Observability: Jobs Monitoring** の {{< ui >}}Glue{{< /ui >}} ジョブタブで確認できます。

## (任意) データセットリネージの有効化 {#optional-enable-dataset-lineage}

Spark エンジンで実行される Glue ジョブは、OpenLineage イベントを Datadog に直接送信できます。これにより、ジョブが読み取りおよび書き込みを行うデータセットを示す、データセットレベルのリネージが提供されます。

**注**: AWS Glue には、デフォルトのクラスパスに Spark OpenLineage コネクタが含まれています。より新しいバージョンを使用するには、`--extra-jars` Glue ジョブパラメータを介してコネクタ JAR を手動で追加し、`--user-jars-first=true` を設定してバンドルされているバージョンを上書きします。例: `--extra-jars s3://<YOUR_BUCKET>/openlineage-spark-<VERSION>.jar` および `--user-jars-first true`。

### SparkSession の構成 {#configure-the-sparksession}

Glue ジョブスクリプトで、以下の設定を使用して `SparkSession` を構成します。

```python
spark = SparkSession.builder \
    .config("spark.extraListeners", "io.openlineage.spark.agent.OpenLineageSparkListener") \
    .config("spark.openlineage.transport.type", "http") \
    .config("spark.openlineage.transport.url", "<DD_DATA_OBSERVABILITY_INTAKE>") \
    .config("spark.openlineage.transport.auth.type", "api_key") \
    .config("spark.openlineage.transport.auth.apiKey", "<DATADOG_API_KEY>") \
    .config("spark.redaction.regex", "(?i)secret|password|token|access[.]key|apikey") \
    .config("spark.openlineage.capturedProperties", "spark.glue.JOB_RUN_ID") \
    .getOrCreate()
```

`<DD_DATA_OBSERVABILITY_INTAKE>` を `https://data-obs-intake.` に置き換えます。{{< region-param key="dd_site" code="true" >}}。`<DATADOG_API_KEY>` を Datadog API キーに置き換えます。`spark.glue.JOB_RUN_ID` は AWS Glue によって現在のジョブ実行 ID を使って自動的に設定される Spark 構成プロパティなので、そのまま使用します。

### 検証{#validate}

OpenLineage を有効にした後、[Data Observability: Jobs Monitoring][6] でジョブ実行を開きます。フレームグラフに、`spark.application` や `spark.sql_job` などの追加のスパンが表示されるはずです。これらのスパンのペイロードは、データセット抽出のデバッグ時に役立ちます。

## 次のステップ{#next-steps}

クローラーは数分ごとに実行されます。
Datadog で [Data Observability: Jobs Monitoring][6] ページを開き、セットアップ後の Glue ジョブ実行の一覧を確認します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ja/integrations/amazon-glue/
[5]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole
[6]: https://app.datadoghq.com/data-jobs/
[7]: /ja/data_observability/quality_monitoring/data_lakes/aws_glue/?tab=specificdatabases#optional-restrict-access-to-specific-databases-and-tables