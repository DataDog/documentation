---
aliases:
- /ja/observability_pipelines/destinations/cloudprem/
description: Observability Pipelines Worker を使用して、Datadog BYOC (Bring Your Own Cloud)
  for Logs にログを送信する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Datadog BYOC for Logs 送信先
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の BYOC (Bring Your Own Cloud) for Logs 送信先を使用して、Datadog BYOC for Logs にログを送信します。


## 前提条件 {#prerequisites}

ログを受信するには、実行中の BYOC for Logs クラスターが必要です。Operator デプロイメントの場合は、最初にパイプラインとその送信先を作成し、次にパイプライン ID を使用してクラスターと管理対象 Worker をデプロイします。個別に管理される Worker の場合は、Worker をインストールする前にクラスターをデプロイし、そのインテークエンドポイントを取得します。[BYOC for Logs インストールガイド][3]を参照します。

## セットアップ {#setup}

[パイプラインをセットアップ][4]する際に、BYOC for Logs 送信先を設定します。[UI][1]、[API][5]、または[Terraform][6]を使用してパイプラインをセットアップできます。このセクションの手順では、UI を使用します。

### オプション設定 {#optional-settings}

#### TLS の有効化 {#enable-tls}

<div class="alert alert-danger">シークレット管理の場合: TLS キーのパスフレーズの識別子のみを入力してください。実際の値は <b>入力しない</b>でください。</div>

{{% observability_pipelines/tls_settings %}}
- (オプション) TLS 証明書検証用のサーバー名を入力します。

{{% observability_pipelines/secrets_env_var_note %}}

#### バッファリング {#buffering}

パイプライン UI で BYOC for Logs 送信先を選択した後、バッファリングを設定できます。

{{% observability_pipelines/destination_buffer %}}

{{< img src="observability_pipelines/destinations/cloudprem_settings.png" alt="BYOC for Logs の送信先設定" style="width:35%;" >}}

## シークレットのデフォルト値 {#secret-defaults}

`DatadogBYOCCluster`によって管理される Worker の場合、Operator が BYOC for Logs のインデクサーエンドポイント、Datadog サイト、および共有 API キーを提供します。デプロイ前にパイプラインの送信先を設定し、パイプライン ID を `spec.components.pipelines[].pipelineID` に入力します。以下の手動エンドポイント設定は、スタンドアロンの Worker に適用されます。[Datadog Operator を使用した BYOC for Logs のインストール][10]を参照します。

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- BYOC for Logs のエンドポイント URL 識別子: 
	- Observability Pipelines がログを送信するインテークエンドポイントを参照します。
	- シークレットマネージャーで: 
		- クラスター URL を定義します(例: `http://byoc-logs.acme.internal:7280`)。**注**: URL にはポートを含める必要があります。
		- Worker はエンドポイント URL に `/api/v2/logs` と `/api/v1/validate` を付加するため、転送ルールやファイアウォールルールを使用している場合は、これらのエンドポイントを許可する必要があります。
	- デフォルトの識別子は `DESTINATION_CLOUDPREM_ENDPOINT_URL` です。
- BYOC for Logs の TLS パスフレーズ識別子 (TLS が有効な場合): 
	- デフォルトの識別子は `DESTINATION_CLOUDPREM_KEY_PASS` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{< img src="observability_pipelines/destinations/cloudprem_env_vars.png" alt="BYOC for Logs の環境変数フィールドが表示されているインストールページ" style="width:75%;" >}}

- BYOC for Logs のエンドポイント URL
	- Observability Pipelines は、BYOC for Logs のインテークエンドポイントにログを送信します。`http://byoc-logs.acme.internal:7280` などのクラスター URL を定義します。**注**: URL にはポートを含める必要があります。
	- Worker はエンドポイント URL に `/api/v2/logs` と `/api/v1/validate` を付加するため、転送ルールやファイアウォールルールを使用している場合は、これらのエンドポイントを許可する必要があります。
  - 環境変数として保存されます: `DD_OP_DESTINATION_CLOUDPREM_ENDPOINT_URL`。
- BYOC for Logs の TLS パスフレーズ (TLS が有効な場合)
  - 環境変数として保存されます: `DD_OP_DESTINATION_CLOUDPREM_KEY_PASS`。

{{% /tab %}}
{{< /tabs >}}

## ヘルス指標{#health-metrics}

すべての送信先から出力される[コンポーネント指標][7]および[送信先バッファ指標][8]については、[Pipelines Usage Metrics][9]のドキュメントを参照してください。Datadog Logs 送信先指標でフィルタリングまたはグループ化するには、タグ `component_type:datadog_logs` を使用します。

## 送信先の仕組み{#how-the-destination-works}

### イベントのバッチ処理{#event-batching}

以下のいずれかの条件が満たされると、イベントのバッチがフラッシュされます。詳細については、[Destinations event batching][2]を参照してください。

| 最大イベント数 | 最大サイズ (MB) | タイムアウト (s)   |
|----------------|-------------------|---------------------|
| 1,000          | 4.25              | 5                   |

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/destinations/#event-batching
[3]: /ja/byoc-logs/install/
[4]: /ja/observability_pipelines/configuration/set_up_pipelines/
[5]: /ja/api/latest/observability-pipelines/
[6]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[7]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#destination-buffer-metrics
[9]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /ja/byoc-logs/install/datadog_operator/