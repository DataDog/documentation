---
code_lang: php
code_lang_weight: 70
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: ドキュメント
  text: シングルステップ APM インスツルメンテーション
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
  tag: ドキュメント
  text: PHP アプリケーションのトレーシング
- link: /tracing/other_telemetry/connect_logs_and_traces/php/
  tag: ドキュメント
  text: PHP ログとトレースの相関付け
title: サイドカーを使用した PHP Cloud Run コンテナのインスツルメンテーション
type: multi-code-lang
---
<div class="alert alert-info">サンプルアプリケーションは<a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/php">GitHub で入手可能</a>です。</div>

## セットアップ{#setup}

### インスツルメンテーション{#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="php" %}}
   {{% /tab %}}

   {{% tab "YAML デプロイ" %}}
   {{% gcr-install-sidecar-yaml language="php" %}}
   {{% /tab %}}

   {{% tab "その他" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM トレーシングのセットアップ{#set-up-apm-tracing}

   **注**: [Datadog CLI または Terraform タブ](#instrumentation)でシングルステップインスツルメンテーション (プレビュー) を有効にした場合は、このセクションをスキップします。

   Dockerfile に Datadog PHP SDK をインストールします: 

   {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
RUN curl -LO https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php \
  && php datadog-setup.php --php-bin=all
{{< /code-block >}}

   `datadog-setup.php`スクリプトを実行する際、`--enable-appsec`フラグで App and API Protection を、`--enable-profiling`フラグでプロファイリングを有効にすることもできます。

   Alpine Linux を使用している場合は、インストーラーを実行する前に `libgcc` をインストールする必要があります: 

   {{< code-block lang="shell" disable_copy="false" >}}
apk add libgcc
{{< /code-block >}}

   詳細については、[PHP アプリケーションのトレーシング][1]を参照してください。

### ログのセットアップ{#set-up-logs}

   [インスツルメンテーション](#instrumentation)ステップで、共有ボリュームを作成しました。`DD_SERVERLESS_LOG_PATH` 環境変数も設定している場合がありますが、デフォルトは `/shared-volume/logs/app.log` です。

   `DD_SERVERLESS_LOG_PATH` で設定されたファイルにログを書き込むように、ロギングライブラリを構成します。例:

   {{< code-block lang="php" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log";

function logInfo($message) {
    Log::build([
        'driver' => 'single',
        'path' => LOG_FILE,
    ])->info($message);
}

logInfo('Hello World!');
{{< /code-block >}}

   Datadog では、高度な Datadog ログ解析を有効にするために、環境変数 `DD_LOGS_INJECTION=true` (メインコンテナ内) および `DD_SOURCE=php` (サイドカーコンテナ内) を設定することを推奨しています。

   詳細については、[PHP ログとトレースの相関付け][2]を参照してください。

### カスタムメトリクスの送信{#send-custom-metrics}

   カスタムメトリクスを送信するには、[DogStatsD クライアントをインストール][3]し、[コード例を表示][4]します。サーバーレスでは、*ディストリビューション*メトリクスタイプのみがサポートされています。

### アプリケーションの再デプロイ{#redeploy-your-application}

   前のセクションでアプリケーションコードまたは Dockerfile を変更した場合は、コンテナイメージを再ビルドし、Cloud Run サービスを再デプロイします。Datadog CLI を使用してインスツルメンテーションを行い、デプロイによって Cloud Run サービスの構成が置き換えられる場合は、再デプロイ後に `datadog-ci cloud-run instrument` コマンドを再度実行します。

{{% serverless-init-env-vars-sidecar language="php" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## トラブルシューティング{#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/php/
[2]: /ja/tracing/other_telemetry/connect_logs_and_traces/php/
[3]: /ja/extend/dogstatsd/?tab=php#install-the-dogstatsd-client
[4]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=php#code-examples-5