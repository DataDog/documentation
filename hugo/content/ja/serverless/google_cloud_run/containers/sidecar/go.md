---
code_lang: go
code_lang_weight: 30
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
  tag: ドキュメント
  text: Go アプリケーションのトレーシング
- link: /tracing/other_telemetry/connect_logs_and_traces/go/
  tag: ドキュメント
  text: Go のログとトレースの関連付け
title: サイドカーを使用した Go Cloud Run コンテナのインストルメンテーション
type: multi-code-lang
---
<div class="alert alert-info">サンプルアプリケーションは <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/go">GitHub で公開されています</a>。</div>

## セットアップ{#setup}

### インストルメンテーション{#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform %}}
   {{% /tab %}}

   {{% tab "YAML デプロイ" %}}
   {{% gcr-install-sidecar-yaml language="go" %}}
   {{% /tab %}}

   {{% tab "その他" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM トレーシングのセットアップ{#set-up-apm-tracing}

   1. メインアプリケーションに `dd-trace-go` から SDK を追加します。

      {{< code-block lang="shell" disable_copy="false" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace/tracer
{{< /code-block >}}

   2. トレーサーを初期化するために、アプリケーションコードに以下を追加します。
      {{< code-block lang="go" disable_copy="false" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

   追加のパッケージを追加することもできます。

   {{< code-block lang="shell" disable_copy="false" >}}
# Enable Profiling
go get github.com/DataDog/dd-trace-go/v2/profiler

# Patch /net/http
go get github.com/DataDog/dd-trace-go/contrib/net/http/v2
{{< /code-block >}}

   詳細については、[Go アプリケーションのトレーシング][1]と [Tracer README][2] を参照してください。

### ログをセットアップする{#set-up-logs}

   [インストルメンテーション](#instrumentation)のステップで、共有ボリュームを作成しました。`DD_SERVERLESS_LOG_PATH`環境変数を設定している場合もありますが、デフォルト値は`/shared-volume/logs/app.log`です。

   `DD_SERVERLESS_LOG_PATH` で設定されたファイルにログを書き込むように、ロギングライブラリを設定します。Go では、Datadog はログを JSON 形式で出力することを推奨しています。例えば、`logrus` のようなサードパーティー製のロギングライブラリを使用できます: 

   {{< code-block lang="go" disable_copy="false" >}}
const LOG_FILE = "/shared-volume/logs/app.log"

os.MkdirAll(filepath.Dir(LOG_FILE), 0755)
logFile, err := os.OpenFile(LOG_FILE, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0666)
defer logFile.Close()

logrus.SetOutput(logFile)
logrus.SetFormatter(&logrus.JSONFormatter{})
logrus.AddHook(&dd_logrus.DDContextLogHook{})

logrus.WithContext(ctx).Info("Hello World!")
{{< /code-block >}}

   Datadog は、高度な Datadog ログ解析を有効にするために、サイドカーコンテナの環境変数 `DD_SOURCE=go` を設定することを推奨しています。

   詳細については、[Go のログとトレースの関連付け][3]を参照してください。

### カスタムメトリクスの送信{#send-custom-metrics}

   カスタムメトリクスを送信するには、[DogStatsD クライアントをインストール][4]し、[コード例を表示][5]します。サーバーレスでは、*ディストリビューション*メトリクスタイプのみがサポートされています。

### アプリケーションの再デプロイ{#redeploy-your-application}

   前のセクションでアプリケーションコードまたは Dockerfile を変更した場合は、コンテナイメージを再ビルドし、Cloud Run サービスを再デプロイします。Datadog CLI を使用してインストルメンテーションを行い、デプロイメントによって Cloud Run サービスの構成が置き換えられる場合は、再デプロイ後に `datadog-ci cloud-run instrument` コマンドを再度実行します。

{{% serverless-init-env-vars-sidecar language="go" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## トラブルシューティング{#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/go/
[2]: https://github.com/DataDog/dd-trace-go?tab=readme-ov-file#installing
[3]: /ja/tracing/other_telemetry/connect_logs_and_traces/go/
[4]: /ja/extend/dogstatsd/?tab=go#install-the-dogstatsd-client
[5]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=go#code-examples-5