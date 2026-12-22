---
code_lang: dotnet
code_lang_weight: 50
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: ドキュメント
  text: Single Step APM Instrumentation
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
  tag: ドキュメント
  text: .NET Core アプリケーションのトレーシング
- link: /tracing/other_telemetry/connect_logs_and_traces/dotnet/
  tag: ドキュメント
  text: .NET ログとトレースの相関付け
title: サイドカーを使用した .NET Cloud Run コンテナのインスツルメンテーション
type: multi-code-lang
---
<div class="alert alert-info">サンプルアプリケーションは <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/dotnet">GitHub で公開されています</a>。</div>

## セットアップ{#setup}

### インスツルメンテーション{#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="csharp" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="dotnet" %}}
   {{% /tab %}}

   {{% tab "YAML デプロイ" %}}
   {{% gcr-install-sidecar-yaml language="csharp" %}}
   {{% /tab %}}

   {{% tab "その他" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APMトレーシングのセットアップ{#set-up-apm-tracing}

   **注**: [[Datadog CLI] または [Terraform] タブ](#instrumentation)で Single Step Instrumentation (Preview) を有効にした場合は、このセクションをスキップします。

   Dockerfile に Datadog .NET SDK をインストールします: 

   {{< tabs >}}
   {{% tab "標準 Linux (glibc)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ARG TRACER_VERSION
RUN curl -L -s "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm_${TRACER_VERSION}_amd64.deb" --output datadog-dotnet-apm.deb && \
   dpkg -i datadog-dotnet-apm.deb
{{< /code-block >}}
   {{% /tab %}}

   {{% tab "Alpine (musl)" %}}
{{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
# For alpine use datadog-dotnet-apm-2.57.0-musl.tar.gz
ARG TRACER_VERSION
ADD https://github.com/DataDog/dd-trace-dotnet/releases/download/v${TRACER_VERSION}/datadog-dotnet-apm-${TRACER_VERSION}.tar.gz /tmp/datadog-dotnet-apm.tar.gz

RUN mkdir -p /dd_tracer/dotnet/ && tar -xzvf /tmp/datadog-dotnet-apm.tar.gz -C /dd_tracer/dotnet/ && rm /tmp/datadog-dotnet-apm.tar.gz
{{< /code-block >}}
   {{% /tab %}}
   {{< /tabs >}}

   最新のトレーサーバージョンについては、[dd-trace-dotnet リリース][1]を参照します。

   詳細については、[.NET アプリケーションのトレーシング][2]を参照します。

### ログのセットアップ{#set-up-logs}

   [インスツルメンテーション](#instrumentation)ステップで、共有ボリュームを作成しました。`DD_SERVERLESS_LOG_PATH` 環境変数も設定している場合がありますが、デフォルト値は `/shared-volume/logs/app.log` です。

   `DD_SERVERLESS_LOG_PATH` に設定されたファイルにログを書き込むように、ロギングライブラリを構成します。.NET では、Datadog は JSON 形式でログを書き込むことを推奨しています。たとえば、`Serilog` などのサードパーティ製ロギングライブラリを使用できます: 

   {{< code-block lang="csharp" disable_copy="false" >}}
using Serilog;

const string LOG_FILE = "/shared-volume/logs/app.log";

builder.Host.UseSerilog((context, config) =>
{
    // Ensure the directory exists
    Directory.CreateDirectory(Path.GetDirectoryName(LOG_FILE)!);

    config.WriteTo.Console(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true))
          .WriteTo.File(new Serilog.Formatting.Json.JsonFormatter(renderMessage: true), LOG_FILE);
});

logger.LogInformation("Hello World!");
{{< /code-block >}}

   Datadog は、高度な Datadog ログ解析を有効にするために、環境変数 `DD_LOGS_INJECTION=true` (メインコンテナ内) および `DD_SOURCE=csharp` (サイドカーコンテナ内) を設定することを推奨しています。

   詳細については、[.NET ログとトレースの相関付け][3]を参照します。

### カスタムメトリックの送信{#send-custom-metrics}

   カスタムメトリックを送信するには、[DogStatsD クライアントをインストール][4]し、[コード例を参照][5]します。サーバーレスでは、*ディストリビューション*メトリックタイプのみがサポートされています。

### アプリケーションの再デプロイ{#redeploy-your-application}

   前のセクションでアプリケーションコードまたは Dockerfile を変更した場合は、コンテナイメージを再ビルドし、Cloud Run サービスを再デプロイします。Datadog CLI を使用してインスツルメンテーションを行い、デプロイによって Cloud Run サービスの構成が置き換えられる場合は、再デプロイ後に `datadog-ci cloud-run instrument` コマンドを再度実行します。

{{% serverless-init-env-vars-sidecar language="csharp" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## トラブルシューティング{#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet/releases/
[2]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux
[3]: /ja/tracing/other_telemetry/connect_logs_and_traces/dotnet/
[4]: /ja/extend/dogstatsd/?tab=dotnet#install-the-dogstatsd-client
[5]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=dotnet#code-examples-5