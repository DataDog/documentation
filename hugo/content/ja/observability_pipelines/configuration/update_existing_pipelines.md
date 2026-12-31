---
aliases:
- /ja/observability_pipelines/update_existing_pipelines/
description: 既存の Observability Pipelines パイプラインのソース、送信先、プロセッサの設定を更新し、変更をデプロイする方法を説明します。
disable_toc: false
title: 既存のパイプラインの更新
---
## 概要 {#overview}

Observability Pipelines の既存のパイプラインでは、Observability Pipelines UI でソース設定、送信先設定、プロセッサを変更し、その変更をデプロイできます。ただし、環境変数を使用しており、ソースと送信先の環境変数を更新する場合は、新しい値を使用して Worker を手動で更新する必要があります。

このドキュメントでは、UI でパイプラインを更新する方法を説明します。既存のパイプラインを更新するには、[パイプラインの更新][2] API または [datadog_observability_pipeline][3] Terraform リソースを使用することもできます。

UI で更新したパイプラインをプログラムでデプロイする場合は、[パイプライン構成を JSON または Terraform にエクスポート][4]を参照してください。

## 既存のパイプラインの更新 {#update-an-existing-pipeline}

1. [Observability Pipelines][1]に移動します。
1. 更新するパイプラインを選択します。
1. 右上隅の{{< ui >}}Edit Pipeline{{< /ui >}}をクリックします。
1. パイプラインに変更を加えます。
	- デプロイ前に変更内容を確認するには、[前回のデプロイ以降の変更を表示](#view-changes-since-the-last-deployment)セクションを参照してください。
	- タイルに表示されているソースまたは送信先の設定を更新する場合、あるいはプロセッサを更新または追加する場合は、変更を行ってから{{< ui >}}Next: Deploy Changes{{< /ui >}}をクリックします。
	- ソースまたは送信先の環境変数を更新するには、{{< ui >}}Go to Worker Installation Steps{{< /ui >}}をクリックし、[ソースまたは送信先の環境変数を更新](#update-source-or-destination-environment-variables)の手順を参照してください。
1. ソース、送信先、または対応するシークレットを追加、更新、削除する場合は、変更を反映させるために `sudo systemctl restart observability-pipelines-worker` のようなコマンドを使用して Worker を再起動する必要があります。

### 前回のデプロイ以降の変更を表示 {#view-changes-since-the-last-deployment}

デプロイする前に、前回のデプロイ以降にパイプラインに加えた変更を確認できます。変更ビューは読み取り専用です。前回のデプロイ以降、パイプラインに変更がない場合、{{< ui >}}Next: Deploy Changes{{< /ui >}}とそのドロップダウンは無効になります。

1. {{< ui >}}Next: Deploy Changes{{< /ui >}}の横にあるドロップダウン矢印をクリックします。
1. {{< ui >}}View changes since last deploy{{< /ui >}}を選択します。

パイプライングラフが開き、変更内容と前回のデプロイバージョン（**バージョンN以降**）が比較されます。変更されたコンポーネントにはラベルが付けられます。

| ラベル        | 説明                                                                |
|--------------|----------------------------------------------------------------------------|
| **[Added](追加済み)**    | 前回のデプロイ以降に新しく追加されたコンポーネントです。                           |
| **[Removed](削除済み)**  | 前回のデプロイバージョンには存在しましたが、今回の変更には含まれていないコンポーネントです。|
| **[Modified](変更済み)** | 前回のデプロイ以降に構成が変更されたコンポーネントです。          |
| **[Moved](移動済み)**    | コンポーネントは両方のバージョンに存在しますが、構成内の位置が異なります。 |

{{< img src="observability_pipelines/view_changes_since_last_deploy.png" alt="追加された Quota プロセッサとプロセッサグループ、変更された Edit Fields、削除された Filter プロセッサを含む変更ビュー。" style="width:100%;" >}}

変更ビューでは、以下の操作が可能です。

- 変更の概要(例: **2 added 1 removed 1 modified**)をクリックすると、すべての変更のリストが表示されます。{{< ui >}}Show{{< /ui >}}ドロップダウンメニューを使用して、リストを追加、削除、または変更されたコンポーネントに絞り込みます。
- コンポーネントの**</>**アイコンをクリックし、{{< ui >}}Diff{{< /ui >}}をクリックして、その構成を前回のデプロイバージョンと比較します。{{< ui >}}JSON{{< /ui >}}をクリックすると、比較なしでコンポーネントの構成が表示されます。
- {{< ui >}}View Diff{{< /ui >}}をクリックして、パイプラインの完全な JSON 構成を前回のデプロイバージョンと比較します。左側に前回のデプロイバージョン、右側に変更内容が表示されます。
- {{< ui >}}View Diff{{< /ui >}}の横にあるドロップダウン矢印をクリックし、{{< ui >}}View Raw JSON{{< /ui >}}を選択すると、変更内容を含むパイプラインの完全な JSON 構成が表示されます。

右上の **X** をクリックして変更ビューを閉じ、パイプラインの編集に戻ります。

デプロイ後、Observability Pipelines は変更内容をパイプラインの新しいバージョンとして保存します。詳細については、[Pipeline Version History][5]を参照してください。

### ソースまたは送信先の環境変数の更新 {#update-source-or-destination-environment-variables}

Worker のインストールページで: 
1. {{< ui >}}Choose your installation platform{{< /ui >}}のドロップダウンメニューからプラットフォームを選択します。
1. ソースの環境変数を更新する場合は、データソースの情報を更新します。
{{< tabs >}}
{{% tab "Amazon Data Firehose" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

{{% /tab %}}
{{% tab "Amazon S3" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

{{% /tab %}}
{{% tab "CrowdStrike FDR" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{% tab "Datadog Agent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

{{% /tab %}}
{{% tab "Fluent" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "HTTP Client" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

{{% /tab %}}
{{% tab "HTTP Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Logstash" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

{{% /tab %}}
{{% tab "MySQL" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Splunk TCP" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{% tab "SQL Server" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{% tab "WebSocket" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/websocket %}}

{{% /tab %}}
{{< /tabs >}}
1. 送信先の環境変数を更新する場合は、データ送信先の情報を更新します。
{{< tabs >}}
{{% tab "Amazon OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

{{% /tab %}}
{{% tab "Amazon Security Lake" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

{{% /tab %}}
{{% tab "Azure Data Explorer" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

{{% /tab %}}
{{% tab "ClickHouse" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/clickhouse %}}

{{% /tab %}}
{{% tab "CrowdStrike NG-SIEM" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

{{% /tab %}}
{{% tab "Databricks" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

{{% /tab %}}
{{% tab "Datadog Logs" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Metrics" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

{{% /tab %}}
{{% tab "Datadog Archives" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

{{% /tab %}}
{{% tab "Elasticsearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

{{% /tab %}}
{{% tab "Google Pub/Sub" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

{{% /tab %}}
{{% tab "Google SecOps" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

{{% /tab %}}
{{% tab "HTTP Client" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

{{% /tab %}}
{{% tab "Kafka" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

{{% /tab %}}
{{% tab "Microsoft Sentinel" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

{{% /tab %}}
{{% tab "New Relic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

{{% /tab %}}
{{% tab "OpenSearch" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

{{% /tab %}}
{{% tab "Prometheus" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

{{% /tab %}}
{{% tab "SentinelOne" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

{{% /tab %}}
{{% tab "Socket" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

{{% /tab %}}
{{% tab "Splunk HEC" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

{{% /tab %}}
{{% tab "Sumo Logic" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

{{% /tab %}}
{{% tab "Syslog" %}}

{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

1. 環境に応じた手順に従って、Worker を更新します: 
{{< tabs >}}
{{% tab "Docker" %}}

1. {{< ui >}}Select API key{{< /ui >}}をクリックして、使用する Datadog API キーを選択します。
1. UI で提供されているコマンドを実行して、Worker をインストールします。コマンドには、先ほど入力した環境変数が自動的に設定されます。
    ```shell
    docker run -i -e DD_API_KEY=<DATADOG_API_KEY> \
        -e DD_OP_PIPELINE_ID=<PIPELINE_ID> \
        -e DD_SITE=<DATADOG_SITE> \
        -e <SOURCE_ENV_VARIABLE> \
        -e <DESTINATION_ENV_VARIABLE> \
        -p 8088:8088 \
        datadog/observability-pipelines-worker run
    ```
    **Note**: By default, the `docker run` command exposes the same port the Worker is listening on. If you want to map the Worker's container port to a different port on the Docker host, use the `-p | --publish` option:
    ```
    -p 8282:8088 datadog/observability-pipelines-worker run
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}をクリックして、Observability Pipelines のパイプライン編集ページに戻ります。
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}をクリックします。

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. [Helm チャートの値ファイル][101]をダウンロードします。
1. {{< ui >}}Select API key{{< /ui >}}をクリックして、使用する Datadog API キーを選択します。
1. Datadog Helm チャートを最新バージョンに更新します: 
    ```shell
    helm repo update
    ```
1. UI で提供されているコマンドを実行して、Worker をインストールします。コマンドには、先ほど入力した環境変数が自動的に設定されます。
    ```shell
    helm upgrade --install opw \
    -f values.yaml \
    --set datadog.apiKey=<DATADOG_API_KEY> \
    --set datadog.pipelineId=<PIPELINE_ID> \
    --set <SOURCE_ENV_VARIABLES> \
    --set <DESTINATION_ENV_VARIABLES> \
    datadog/observability-pipelines-worker
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}をクリックして、Observability Pipelines のパイプライン編集ページに戻ります。
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}をクリックします。

[101]: /ja/resources/yaml/observability_pipelines/v2/setup/values.yaml

{{% /tab %}}
{{% tab "Linux (APT)" %}}

1. {{< ui >}}Select API key{{< /ui >}}をクリックして、使用する Datadog API キーを選択します。
1. UI で提供されているワンステップコマンドを実行して、Worker を再インストールします。

	**注**: `/etc/default/observability-pipelines-worker`で Worker が使用する環境変数は、インストールスクリプトを再度実行しても更新されません。変更が必要な場合は、ファイルを手動で更新し、Worker を再起動します。

1 行のインストールスクリプトを使用しない場合は、以下の手順に従います: 
1. 以下のコマンドを実行して、ローカルの `apt` リポジトリを更新し、最新の Worker バージョンをインストールします: 
    ```shell
    sudo apt-get update
    sudo apt-get install observability-pipelines-worker datadog-signing-keys
    ```
1. キー、サイト(例: US1 の場合は `datadoghq.com`)、ソース、送信先の環境変数を Worker の環境ファイルに追加します: 
    ```shell
    sudo cat <<EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Worker を再起動します: 
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. {{< ui >}}Navigate Back{{< /ui >}}をクリックして、Observability Pipelines のパイプライン編集ページに戻ります。
1. {{< ui >}}Next: Deploy Changes{{< /ui >}}をクリックします。

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

1. {{< ui >}}Select API key{{< /ui >}}をクリックして、使用する Datadog API キーを選択します。
1. UI で提供されているワンステップコマンドを実行して、Worker を再インストールします。

	**注**: `/etc/default/observability-pipelines-worker`で Worker が使用する環境変数は、インストールスクリプトを再度実行しても更新されません。変更が必要な場合は、ファイルを手動で更新し、Worker を再起動します。

1 行のインストールスクリプトを使用したくない場合は、以下の手順に従います。
1. パッケージを更新し、最新バージョンの Worker をインストールします。
    ```shell
    sudo yum makecache
    sudo yum install observability-pipelines-worker
    ```
1. キー、サイト (US1 の場合は `datadoghq.com` など)、ソース、宛先の環境変数を Worker の環境ファイルに追加します。
    ```shell
    sudo cat <<-EOF > /etc/default/observability-pipelines-worker
    DD_API_KEY=<DATADOG_API_KEY>
    DD_OP_PIPELINE_ID=<PIPELINE_ID>
    DD_SITE=<DATADOG_SITE>
    <SOURCE_ENV_VARIABLES>
    <DESTINATION_ENV_VARIABLES>
    EOF
    ```
1. Worker を再起動します。
    ```shell
    sudo systemctl restart observability-pipelines-worker
    ```
1. [{{< ui >}}Navigate Back{{< /ui >}}] をクリックして、Observability Pipelines のパイプライン編集ページに戻ります。
1. [{{< ui >}}Next: Deploy Changes{{< /ui >}}] をクリックします。

{{% /tab %}}
{{% tab "CloudFormation" %}}

1. ドロップダウンからパイプラインの想定ログ量を選択します。
1. Worker のインストールに使用する AWS (Amazon Web Services) リージョンを選択します。
1. [{{< ui >}}Select API key{{< /ui >}}] をクリックして、使用する Datadog API (アプリケーションプログラミングインターフェース) キーを選択します。
1. [{{< ui >}}Launch CloudFormation Template{{< /ui >}}] をクリックして AWS コンソールに移動し、スタック構成を確認してから起動します。CloudFormation のパラメータが想定どおりに設定されていることを確認してください。
1. Worker のインストールに使用する VPC (仮想プライベートクラウド) とサブネットを選択します。
1. IAM (Identity and Access Management) に必要な権限を確認し、該当するチェックボックスをオンにします。[{{< ui >}}Submit{{< /ui >}}] をクリックしてスタックを作成します。この時点で CloudFormation がインストールを処理し、Worker インスタンスが起動して必要なソフトウェアがダウンロードされ、Worker が自動的に起動します。
1. 以前の CloudFormation スタックとそれに関連するリソースを削除します。
1. [{{< ui >}}Navigate Back{{< /ui >}}] をクリックして、Observability Pipelines のパイプライン編集ページに戻ります。
1. [{{< ui >}}Next: Deploy Changes{{< /ui >}}] をクリックします。

{{% /tab %}}
{{< /tabs >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/api/latest/observability-pipelines/#update-a-pipeline
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/observability_pipeline
[4]: /ja/observability_pipelines/configuration/export_pipeline_configuration/
[5]: /ja/observability_pipelines/configuration/version_history/