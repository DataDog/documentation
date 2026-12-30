---
description: Observability Pipelines Worker を使用して CrowdStrike Falcon Data Replicator
  のログを収集する方法を学びます。
disable_toc: false
further_reading:
- link: /observability_pipelines/packs/crowdstrike/
  tag: ドキュメント
  text: CrowdStrike FDR パック
- link: /observability_pipelines/sources/amazon_s3/
  tag: ドキュメント
  text: Amazon S3 ソース
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: CrowdStrike Falcon Data Replicator (FDR) ソース
---
{{< product-availability >}}

## 概要 {#overview}

CrowdStrike Falcon Data Replicator (FDR) は、FDR フィードを通じて CrowdStrike Falcon プラットフォームから生のイベントデータをストリーミングします。フィードは、CrowdStrike がホストするストレージバケット、またはお客様が所有する S3 バケットのいずれかにデータを保存します。フィードの保存場所によって、使用する Observability Pipelines ソースは次のように決まります。

| FDR がデータを保存する場所 | 使用する Observability Pipelines ソース | ソースの認証方法 |
|-------------------------------------|-----------------------------------------|-------------------------------------|
| CrowdStrike がホストするストレージバケット | CrowdStrike FDR ソース | FDR フィードのクライアント ID とシークレット |
| お客様が所有する S3 バケット | [Amazon S3 source][1] | AWS 認証情報または IAM ロール |

このページでは、CrowdStrike がホストするストレージバケットを使用するフィードに対して、CrowdStrike FDR ソースをセットアップする方法を説明します。お客様が所有する S3 バケットを使用する FDR フィードの場合は、バケットのイベント通知を受け取る SQS キューを使用して [Amazon S3 source][1] をセットアップします。

FDR フィードが CrowdStrike のホストするストレージバケットを使用する場合、CrowdStrike はバケット内の新しいファイルバッチごとに、CrowdStrike が管理する Amazon SQS キューへの通知をトリガーします。Worker はキューをポーリングして新しいメッセージを確認します。新しいメッセージごとに、Worker はストレージバケット内の関連ファイルを読み取り、処理します。ファイルの処理が正常に完了すると、Worker はキューからメッセージを削除します。

{{< img src="observability_pipelines/sources/crowdstrike_fdr_flow.png" alt="Worker は CrowdStrike SQS キューをポーリングし、S3 ファイルを読み取って処理した後、処理済みのメッセージを削除します。" style="width:80%;" >}}

<div class="alert alert-warning">各 FDR メッセージは 1 つのコンシューマーにのみ配信され、メッセージをリプレイすることはできません。複数のコンシューマーが同じキューから読み取る場合、それぞれがデータの一部のみを受け取ります。パイプラインですべてのデータを受信したい場合、別のツールがすでに FDR フィードからデータを読み取っているなら、このソースをセットアップする前にそのツールを停止してください。</div>

CrowdStrike FDR ソースを使用するには: 

1. [CrowdStrike FDR フィードを作成します](#create-a-crowdstrike-fdr-feed)。
1. [Observability Pipelines で CrowdStrike FDR ソースをセットアップします](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines)。

**注**: CrowdStrike FDR ソースには、Worker バージョン 2.26.0 以降が必要です。

## CrowdStrike FDR フィードの作成 {#create-a-crowdstrike-fdr-feed}

Observability Pipelines の CrowdStrike FDR ソースを使用するには、CrowdStrike がホストするストレージバケットを使用する FDR フィードが必要です。CrowdStrike がバケットとキューを管理しているため、ソースはフィードのクライアント ID とシークレットを使用して認証します。

フィードを作成するには: 

1. CrowdStrike Falcon コンソールで、{{< ui >}}Support and resources{{< /ui >}} > {{< ui >}}Resources and tools{{< /ui >}} > {{< ui >}}Falcon data replicator{{< /ui >}} の順に移動します。
1. {{< ui >}}Create feed{{< /ui >}}をクリックします。
1. フィード名を入力し、フィードステータスを選択します。フィードは後で FDR フィードページからオンにできます。
1. {{< ui >}}Storage{{< /ui >}}には、{{< ui >}}CrowdStrike-hosted storage bucket{{< /ui >}}を選択します。
1. イベントについては、フィードに含めるイベントを選択します。
1. {{< ui >}}Review{{< /ui >}}ページで{{< ui >}}Create feed{{< /ui >}}をクリックします。
1. {{< ui >}}Copy feed credentials{{< /ui >}}ページで、次の表の値をコピーします。[Observability Pipelines で CrowdStrike FDR ソースをセットアップする](#set-up-the-crowdstrike-fdr-source-in-observability-pipelines)際に、これらの値が必要です。
    <div class="alert alert-warning">CrowdStrike は、フィードシークレットを一度しか表示しません。ページを閉じる前にコピーします。新しいシークレットを取得するには、フィードの認証情報をリセットする必要があります。</div>

    | CrowdStrike value | Observability Pipelines setting                | Default secret identifier                      |
    |-------------------|------------------------------------------------|------------------------------------------------|
    | Notifications URL | {{< ui >}}SQS Queue URL Key{{< /ui >}}         | `SOURCE_CROWDSTRIKE_FDR_SQS_URL`               |
    | Client ID         | {{< ui >}}AWS Access Key ID Key{{< /ui >}}     | `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID`     |
    | Secret            | {{< ui >}}AWS Secret Access Key Key{{< /ui >}} | `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY` |
    | Storage region    | {{< ui >}}AWS Region{{< /ui >}}                | 該当なし。UI でリージョンを選択します。  |

詳細については、CrowdStrike ドキュメントの [Create an FDR feed][2] を参照してください。

## Observability Pipelines での CrowdStrike FDR ソースのセットアップ {#set-up-the-crowdstrike-fdr-source-in-observability-pipelines}

<div class="alert alert-danger">Secrets Management の場合: SQS URL、AWS アクセスキー ID、AWS シークレットアクセスキー、および該当する場合は TLS キーパスの識別子のみを入力してください。実際の値は入力し<b>ない</b>でください。</div>

このソースは、[パイプラインを設定][3]する際に設定します。パイプラインは、[UI][4]、[API][5]、または [Terraform][6] を使用して設定できます。このセクションの手順は、UI でソースを設定するためのものです。

パイプライン UI で CrowdStrike FDR ソースを選択した後: 

1. SQS キュー URL の識別子を {{< ui >}}SQS Queue URL Key{{< /ui >}} に入力します。この識別子は、`https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue` のようなフィードの通知 URL を参照します。空白のままにすると、[デフォルト][7]が使用されます。
1. AWS アクセスキー ID の識別子を {{< ui >}}AWS Access Key ID Key{{< /ui >}} に入力します。空白のままにすると、[デフォルト][7]が使用されます。
1. AWS シークレットアクセスキーの識別子を {{< ui >}}AWS Secret Access Key Key{{< /ui >}} に入力します。空白のままにすると、[デフォルト][7]が使用されます。
1. FDR フィードの {{< ui >}}AWS Region{{< /ui >}} (`us-west-2` など) を選択します。{{< ui >}}Copy feed credentials{{< /ui >}} ページにあるストレージリージョンを使用します。

{{< img src="observability_pipelines/sources/crowdstrike_fdr_settings.png" alt="SQS キュー URL、AWS 認証情報、リージョンの各フィールドと、オプションの SQS 設定および TLS 設定を含む CrowdStrike FDR ソース設定。" style="width:45%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### オプション設定{#optional-settings}

#### SQS 設定{#sqs-settings}

- {{< ui >}}Visibility timeout{{< /ui >}}: Worker がメッセージに記載されたファイルを処理している間、SQS メッセージが他の受信者から見えなくなる秒数を入力します。
    - 最小値は`0`です。最大値は`43200`（12時間）です。デフォルトは、Worker バージョン 2.27.0 以降では `600` (10 分)、それ以前のサポート対象バージョンでは `300` (5 分) です。
    - Worker によるメッセージ内のファイルの処理時間がタイムアウトを超えると、メッセージが再配信され、ログが重複する可能性があります。フィードに大きなファイルが含まれている場合は、可視性タイムアウトの値を増やしてください。
    - これを`0`に設定すると、メッセージが他の受信者からすぐに見えるようになり、ログが重複する可能性があります。
- {{< ui >}}Number of receivers{{< /ui >}}: SQS キューをポーリングする同時タスクの数を入力します。
    - 最小値は`1`です。デフォルトは Worker のスレッド数です。
- {{< ui >}}Messages per poll{{< /ui >}}: 1 回のポーリングで Worker が受信できる SQS メッセージの最大数を入力します。
    - 最小値は`1`です。最大値は`10`です。デフォルトは`1`です。

#### TLS の設定 {#configure-tls}

{{% observability_pipelines/tls_settings %}}

## シークレットのデフォルト設定{#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- CrowdStrike FDR SQS URL 識別子: 
	- FDR 通知を受信する CrowdStrike 管理の SQS キューの URL を参照します (例: `https://sqs.us-west-2.amazonaws.com/123456789012/cs-example-queue`)。
	- デフォルトの識別子は`SOURCE_CROWDSTRIKE_FDR_SQS_URL`です。
- CrowdStrike FDR AWS アクセスキー ID 識別子: 
	- FDR フィードの AWS アクセスキー ID を参照します。
	- デフォルトの識別子は `SOURCE_CROWDSTRIKE_FDR_AWS_ACCESS_KEY_ID` です。
- CrowdStrike FDR AWS シークレットアクセスキー識別子: 
	- FDR フィードの AWS シークレットアクセスキーを参照します。
	- デフォルトの識別子は `SOURCE_CROWDSTRIKE_FDR_AWS_SECRET_ACCESS_KEY` です。
- CrowdStrike FDR TLS パスフレーズ識別子 (TLS が有効な場合): 
	- デフォルトの識別子は `SOURCE_CROWDSTRIKE_FDR_KEY_PASS` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

{{% /tab %}}
{{< /tabs >}}

## CrowdStrike FDR パックを使用した FDR ログの処理 {#process-fdr-logs-with-the-crowdstrike-fdr-pack}

ソースを追加した後、[CrowdStrike FDR パック][8]を追加して FDR イベントを解析し、大量に発生するものの有用な情報が少ないイベントを除外して、メトリクスを生成します。

## ヘルスメトリクス {#health-metrics}

すべてのソースから出力される[コンポーネントメトリクス][9]および[ソースバッファメトリクス][10]については、[Pipelines Usage Metrics][11]のドキュメントを参照します。CrowdStrike FDR ソースメトリクスでフィルタリングまたはグループ化するには、タグ `component_type:crowdstrike_fdr` を使用します。

### CrowdStrike FDR metrics {#crowdstrike-fdr-metrics}

- 個々のコンポーネントでフィルタリングまたはグループ化するには、`component_id` タグを使用します。
- ソースタイプでフィルタリングまたはグループ化するには、`component_type` タグを使用します。

`pipelines.sqs_message_received_messages_total`
: **説明**: 受信した SQS メッセージの数。
: **メトリクスタイプ**: count

`pipelines.sqs_message_processing_succeeded_total`
: **説明**: 正常に処理された SQS メッセージの数。
: **メトリクスタイプ**: count

`pipelines.sqs_message_delete_succeeded_total`
: **説明**: 正常に削除された SQS メッセージの数。
: **メトリクスタイプ**: count

`pipelines.s3_object_processing_succeeded_duration_seconds`
: **説明**: S3 オブジェクトの処理に成功するまでにかかった時間 (秒)。
: **メトリクスタイプ**: distribution

`pipelines.s3_object_processing_failed_duration_seconds`
: **説明**: S3 オブジェクトの処理に失敗するまでにかかった時間 (秒)。
: **メトリクスタイプ**: distribution

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/sources/amazon_s3/
[2]: https://docs.crowdstrike.com/access?ft:originId=l74bb59e
[3]: /ja/observability_pipelines/configuration/set_up_pipelines/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /ja/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: #secret-defaults
[8]: /ja/observability_pipelines/packs/crowdstrike/
[9]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[10]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[11]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/