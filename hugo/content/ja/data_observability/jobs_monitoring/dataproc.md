---
aliases:
- /ja/data_jobs/dataproc
description: 'Google Cloud Dataproc クラスター上の Apache Spark アプリケーション向けに、API キーを設定してサービスにタグ付けし、Data
  Observability: Jobs Monitoring をセットアップします。'
further_reading:
- link: /data_jobs
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: 'Google Cloud Dataproc 上の Spark 向け Data Observability: Jobs Monitoring の有効化'
---
[Data Observability: Jobs Monitoring][9] を使用すると、Google Cloud Dataproc 上の Apache Spark アプリケーションのパフォーマンスと信頼性を可視化できます。

## 要件{#requirements}
このガイドは、Compute Engine 上の Dataproc クラスターを対象としています。GKE 上で Dataproc を使用している場合は、代わりに [Kubernetes インストールガイド][11] を参照します。

[Dataproc リリース 2.0.x][10] 以降が必要です。Debian、Rocky Linux、Ubuntu の Dataproc 標準イメージはすべてサポートされています。


## セットアップ{#setup}

GCP Dataproc で Data Observability: Jobs Monitoring を有効にするには、以下の手順に従います。

1. [Datadog API キーを](#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended) GCP Secret Manager に保存します (推奨)。
1. [Dataproc クラスターを作成して設定します](#create-and-configure-your-dataproc-cluster)。
1. [Spark アプリケーションごとにサービスのタグ付けを指定します](#specify-service-tagging-per-spark-application)。

### Datadog API キーの Google Cloud Secret Manager への保存 (推奨){#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended}
1. [Datadog API キー][1] を控えておきます。
1. [GCP Secret Manager][2] で、{{< ui >}}Create secret{{< /ui >}} を選択します。
   - {{< ui >}}Name{{< /ui >}} の下で、{{< ui >}}Secret name{{< /ui >}} を入力します。`dd_api_key` を使用できます。
   - {{< ui >}}Secret value{{< /ui >}} の下にある {{< ui >}}Secret value{{< /ui >}} テキストボックスに、Datadog API キーを貼り付けます。
      {{< img src="data_jobs/dataproc/key_value.png" alt="シークレット作成ページの [Secret details](シークレットの詳細) というセクション。上部には、'dd_api_key' が入力された名前フィールドがあります。下部には、自分の API キーを貼り付けるためのテキストボックスがあります。" style="width:80%;" >}}
   - {{< ui >}}Create Secret{{< /ui >}}をクリックします。
1. 必要に応じて、{{< ui >}}Rotation{{< /ui >}} の下で [自動ローテーション][3] をオンにできます。
1. [GCP Secret Manager][2] で、作成したシークレットを開きます。Resource ID を控えておきます。形式は "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>" です。
1. Dataproc クラスターで使用するサービスアカウントに、シークレットを読み取る権限があることを確認してください。デフォルトでは、`Compute Engine default service account` です。アクセス権を付与するには、関連付けられたサービスアカウントの Principal をコピーし、シークレットのページの {{< ui >}}Permissions{{< /ui >}} タブで {{< ui >}}Grant Access{{< /ui >}} をクリックします。`secretmanager.secretAccessor` ロール、または `secretmanager.versions.access` 権限を持つほかのロールを割り当てます。利用可能なロールの詳細については、[IAM ロール][12] のドキュメントを参照してください。

### Dataproc クラスターの作成と設定{#create-and-configure-your-dataproc-cluster}

[Google Cloud Console][4] で新しい {{< ui >}}Dataproc Cluster on Compute Engine{{< /ui >}} を作成する際、{{< ui >}}Customize cluster{{< /ui >}} ページで初期化アクションを追加します:

1. 以下のスクリプトを、Dataproc クラスターが読み取れる GCS バケットに保存します。このスクリプトへのパスを控えておきます。

   ```shell
   #!/bin/bash

   # Set required parameter DD_SITE
   export DD_SITE={{< region-param key="dd_site" code="true" >}}

   # 必須パラメーター DD_API_KEY に Datadog API キーを設定します。
   # 以下のコマンドは、API キーが GCP Secret Manager に保存されており、シークレット名が dd_api_key、プロジェクトが <PROJECT_NAME> であることを前提としています。
   # 重要: シークレットを別の方法で管理・取得する場合は、適宜修正してください。
   # プロジェクト名を、シークレットのページに表示される名前に変更します。Resource ID の形式は "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>" です。
   PROJECT_NAME=<PROJECT_NAME>
   gcloud config set project $PROJECT_NAME
   SECRET_NAME=dd_api_key
   export DD_API_KEY=$(gcloud secrets versions access latest --secret $SECRET_NAME)

   # 最新の初期化スクリプトのダウンロードと実行
   curl -L https://install.datadoghq.com/scripts/install-dataproc.sh > djm-install-script; bash djm-install-script || true
   ```

   The script above sets the required parameters, and downloads and runs the latest init script for Data Observability: Jobs Monitoring in Dataproc. If you want to pin your script to a specific version, you can replace the filename in the URL with `install-dataproc-0.13.5.sh` to use version `0.13.5`, for example. The source code used to generate this script, and the changes between script versions, can be found on the [Datadog Agent repository][13].

   Optionally, the script can be configured by adding the following environment variable:

| Variable                 | Description                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| DD_TAGS                  | Add tags to Dataproc cluster and Spark performance metrics. Comma or space separated key:value pairs. Follow [Datadog tag conventions][15]. Example: `env:staging,team:data_engineering` |
| DD_ENV                   | Set the `env` environment tag on metrics, traces, and logs from this cluster.

[15]: /ja/getting_started/tagging/

1. On the {{< ui >}}Customize cluster{{< /ui >}} page, locate the {{< ui >}}Initialization Actions{{< /ui >}} section. Enter the path where you saved the script from the previous step.

    When your cluster is created, this initialization action installs the Datadog Agent and downloads the Java tracer on each node of the cluster.

1. **Optional**: Enable logs collection for your cluster by following the Dataproc integration [Log collection setup][14] steps. This correlates application logs to Spark job run traces.


### Specify service tagging per Spark application 

Tagging enables you to better filter, aggregate, and compare your telemetry in Datadog. You can configure tags by passing `-Ddd.service`, `-Ddd.env`, `-Ddd.version`, and `-Ddd.tags` options to your Spark driver and executor `extraJavaOptions` properties.

In Datadog, each job's name corresponds to the value you set for `-Ddd.service`.

```shell
spark-submit \
 --conf spark.driver.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 --conf spark.executor.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 application.jar
```

## Validation 

In Datadog, view the [Data Observability: Jobs Monitoring][8] page to see a list of all your data processing jobs.

## Troubleshooting 

{{% djm-install-troubleshooting %}}

## 高度な設定 {#advanced-configuration}

### 実行時のスパンへのタグ付け {#tag-spans-at-runtime}

{{% djm-runtime-tagging %}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://console.cloud.google.com/security/secret-manager
[3]: https://cloud.google.com/secret-manager/docs/secret-rotation?_gl=1*144zyx0*_ga*MTk0ODY1OTU1OS4xNzI0NzA5NDM4*_ga_WH2QY8WWF5*MTcyNTk1MDU4Mi4yMy4xLjE3MjU5Nzk3NzUuNDEuMC4w
[4]: https://console.cloud.google.com/dataproc/
[5]: https://console.cloud.google.com/iam-admin/iam
[8]: https://app.datadoghq.com/data-jobs/
[9]: /ja/data_jobs
[10]: https://cloud.google.com/dataproc/docs/concepts/versioning/overview
[11]: https://docs.datadoghq.com/ja/data_jobs/kubernetes/
[12]: https://cloud.google.com/secret-manager/docs/access-control
[13]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/dataproc.go
[14]: /ja/integrations/google_cloud_dataproc/#log-collection