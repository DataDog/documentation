---
description: Observability Pipelines Worker を使用して、Splunk HTTP Event Collector (HEC)
  からログを収集する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Splunk HTTP Event Collector (HEC) ソース
---
{{< product-availability >}}

## 概要 {#overview}

Observability Pipelines の Splunk HTTP Event Collector (HEC) ソースを使用して、Splunk HEC からログを受信します。HEC トークンをイベントメタデータとして保存し、以下の操作を行うことができます。

- イベントとともに送信された元のトークンを使用して、Observability Pipelines から Splunk HEC にログを送信します。
- Enrichment Table プロセッサを使用して、メタデータ内のトークンに基づいてルックアップファイルからログフィールドを追加し、そのフィールドの値に基づいてログを処理およびルーティングします。詳細については、[HEC トークンに基づくログのルーティング](#route-logs-based-on-hec-tokens)を参照してください。

**注記**: 
- Worker は、受信して保存した HEC トークンを次のコンポーネントに転送します。
- 保存された Splunk HEC トークンは、[Live Capture][9] には表示されません。
- [Splunk Distribution of the OpenTelemetry Collector から Observability Pipelines にログを送信](#send-logs-from-the-splunk-distribution-of-the-opentelemetry-collector-to-observability-pipelines)する場合は、Splunk HEC ソースを使用します。

## 前提条件 {#prerequisites}

{{% observability_pipelines/prerequisites/splunk_hec %}}

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: Splunk HEC アドレスの識別子と、該当する場合は TLS(トランスポート層セキュリティ) キーのパスフレーズおよび認証トークンキーの識別子のみを入力します。実際の値は入力<b>しないで</b>ください。</div>

このソースは、[パイプラインをセットアップ][1] する際に設定します。パイプラインは、[UI][6]、[API][7]、または [Terraform][8] を使用してセットアップできます。このセクションの手順は、UI でソースをセットアップするためのものです。

パイプライン UI で Splunk HEC ソースを選択した後: 

1. Splunk HEC アドレスの識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。
1. 以下のいずれかを行う場合にのみ、{{< ui >}}Store HEC token{{< /ui >}}を有効にします: 
    - {{< ui >}}From Source{{< /ui >}}トークン戦略を使用する Splunk HEC 送信先を使用します。
    - ローカルファイル内の Splunk HEC トークンをマッピングするために [Enrichment Table processor][10] を使用します。

{{% observability_pipelines/secrets_env_var_note %}}

### オプション設定{#optional-settings}

#### TLS の有効化 {#enable-tls}

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

#### 認証トークンの設定 {#configure-authentication-tokens}

Splunk HEC トークンを HTTP リクエストの認証ヘッダーに保存している場合、Observability Pipelines を設定して、受信した HTTP リクエストに有効なトークンが含まれているかを確認できます。有効なトークンを持たないリクエストイベントは破棄されます。

認証トークンを設定するには、{{< ui >}}Configure authentication tokens{{< /ui >}}トグルを有効にします: 

1. {{< ui >}}Manage Tokens{{< /ui >}}をクリックし、次に{{< ui >}}Add Token{{< /ui >}}をクリックします。
1. トークンキーの識別子を入力します。<br>**注**: 環境変数を使用している場合、このトークンの環境変数は、入力した識別子の先頭に `DD_OP_` を付加したものです。
1. (任意) このトークンで正常に認証されたログに追加情報を加える場合は、フィールドと値を入力します。

## HEC トークンに基づくログのルーティング {#route-logs-based-on-hec-tokens}

ログとともに送信された Splunk HEC トークンに基づいて、ログをフィルタリングおよびルーティングするには: 

1. Splunk HEC ソースで {{< ui >}}Store HEC token{{< /ui >}} を有効にします。
1. ローカルルックアップファイルを使用する [Enrichment Table processor][10] を追加します。{{< ui >}}Use Secret as source attribute{{< /ui >}}を有効にして、{{< ui >}}Splunk HEC token{{< /ui >}}を選択します。
1. プロセッサが追加する属性に基づいて、ログをフィルタリングまたはルーティングします。

サンプルのルックアップファイルとエンリッチされたログ出力については、[Splunk HEC の例][11] を参照してください。

## シークレットのデフォルト値 {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- Splunk HEC アドレス識別子: 
	- Observability Pipelines Worker が本来 Splunk インデクサー宛てのログを受信するためにリッスンする、`0.0.0.0:8088`のようなバインドアドレスを参照します。
	- デフォルトの識別子は`SOURCE_SPLUNK_HEC_ADDRESS`です。
- Splunk HEC TLS パスフレーズ識別子 (TLS が有効な場合): 
	- デフォルトの識別子は`SOURCE_SPLUNK_HEC_KEY_PASS`です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

{{% /tab %}}
{{< /tabs >}}

{{% observability_pipelines/log_source_configuration/splunk_hec %}}

## Splunk Distribution of the OpenTelemetry Collector から Observability Pipelines へのログの送信 {#send-logs-from-the-splunk-distribution-of-the-opentelemetry-collector-to-observability-pipelines}

Splunk Distribution of the OpenTelemetry Collector からログを送信するには、次の手順を実行します。

1. 環境に応じて Splunk OpenTelemetry Collector をインストールします: 
    - [Kubernetes][2]
    - [Linux][3]
1. [Splunk HEC ソース](#set-up-the-source-in-the-pipeline-ui)を使用して、[パイプラインを設定][4] します。
1. Splunk OpenTelemetry Collector を設定します: 
    ```bash
    cp /etc/otel/collector/splunk-otel-collector.conf.example etc/otel/collector/splunk-otel-collector.conf
    ```
    ```bash
    # Splunk HEC endpoint URL, if forwarding to Splunk Observability Cloud
    # SPLUNK_HEC_URL=https://ingest.us0.signalfx.com/v1/log
    # If you're forwarding to a Splunk Enterprise instance running on example.com, with HEC at port 8088:
    SPLUNK_HEC_URL=http://<OPW_HOST>:8088/services/collector
    ```
   -  `<OPW_HOST>`は、Observability Pipelines Worker に関連付けられたホスト (またはロードバランサー) の IP または URL です。
        - CloudFormation インストールの場合は、`LoadBalancerDNS` CloudFormation 出力に使用する正しい URL が記載されています。
        - Kubernetes インストールの場合は、Observability Pipelines Worker サービスの内部 DNS レコードを使用できます (例: `opw-observability-pipelines-worker.default.svc.cluster.local`)。

**注**: ファイアウォールを使用している場合は、Splunk OpenTelemetry Collector から Worker へのトラフィックがファイアウォールで許可されていることを確認してください。

[1]: /ja/observability_pipelines/configuration/set_up_pipelines/
[2]: https://help.splunk.com/en/splunk-observability-cloud/manage-data/splunk-distribution-of-the-opentelemetry-collector/get-started-with-the-splunk-distribution-of-the-opentelemetry-collector/collector-for-kubernetes
[3]: https://help.splunk.com/en/splunk-observability-cloud/manage-data/splunk-distribution-of-the-opentelemetry-collector/get-started-with-the-splunk-distribution-of-the-opentelemetry-collector/collector-for-linux
[4]: /ja/observability_pipelines/configuration/set_up_pipelines
[6]: https://app.datadoghq.com/observability-pipelines
[7]: /ja/api/latest/observability-pipelines/
[8]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[9]: /ja/observability_pipelines/configuration/live_capture/
[10]: /ja/observability_pipelines/processors/enrichment_table/
[11]: /ja/observability_pipelines/processors/enrichment_table/#splunk-hec-example