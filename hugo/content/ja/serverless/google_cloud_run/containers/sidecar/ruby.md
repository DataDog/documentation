---
code_lang: ruby
code_lang_weight: 60
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: ドキュメント
  text: シングルステップ APM インスツルメンテーション
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/
  tag: ドキュメント
  text: Ruby アプリケーションのトレーシング
- link: /tracing/other_telemetry/connect_logs_and_traces/ruby/
  tag: ドキュメント
  text: Ruby のログとトレースの関連付け
title: サイドカーを使用した Ruby Cloud Run コンテナのインスツルメンテーション
type: multi-code-lang
---
<div class="alert alert-info">サンプルアプリケーションは <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/ruby">GitHub で公開されています</a>。</div>

## セットアップ{#setup}

### インスツルメンテーション{#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="ruby" %}}
   {{% /tab %}}

   {{% tab "YAML デプロイ" %}}
   {{% gcr-install-sidecar-yaml language="ruby" %}}
   {{% /tab %}}

   {{% tab "その他" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APM トレーシングのセットアップ{#set-up-apm-tracing}

   **注**: [Datadog CLI または Terraform タブ](#instrumentation)でシングルステップインスツルメンテーション (プレビュー) を有効にした場合は、このセクションをスキップします。

   Gemfile に `datadog` gem を追加します:

   {{< code-block lang="gemfile" disable_copy="false" >}}
source 'https://rubygems.org'
gem 'datadog'
{{< /code-block >}}

   SDK の設定方法や自動インスツルメンテーションの有効化に関する詳細については、[Tracing Ruby applications][1] を参照します。

### ログのセットアップ{#set-up-logs}

   [[Instrumentation]](#instrumentation) ステップで共有ボリュームを作成しました。`DD_SERVERLESS_LOG_PATH`環境変数も設定している場合がありますが、デフォルト値は`/shared-volume/logs/app.log`です。

   `DD_SERVERLESS_LOG_PATH` で設定したファイルにログを書き込むように、ロギングライブラリを設定します。ログとトレースの関連付けやその他の機能のために、カスタム形式を設定することもできます。Datadog では、高度な Datadog ログ解析を有効にするために、サイドカーコンテナで環境変数 `DD_SOURCE=ruby` を設定することを推奨しています。

   次に、ロギングライブラリを更新します。たとえば、Ruby のネイティブ `logger` ライブラリを使用できます:

   {{< code-block lang="ruby" disable_copy="false" >}}
LOG_FILE = "/shared-logs/logs/app.log"
FileUtils.mkdir_p(File.dirname(LOG_FILE))

logger = Logger.new(LOG_FILE)
logger.formatter = proc do |severity, datetime, progname, msg|
  "[#{datetime}] #{severity}: [#{Datadog::Tracing.log_correlation}] #{msg}\n"
end

logger.info "Hello World!"
{{< /code-block >}}

   詳細については、[Correlating Ruby Logs and Traces][2] を参照してください。

### カスタムメトリクスの送信{#send-custom-metrics}

   カスタムメトリクスを送信するには、[DogStatsD クライアントをインストール][3]し、[コード例を参照][4]します。サーバーレスでは、*distribution* メトリクスタイプのみがサポートされています。

### アプリケーションの再デプロイ{#redeploy-your-application}

   前のセクションでアプリケーションコードまたは Dockerfile を変更した場合は、コンテナイメージを再ビルドし、Cloud Run サービスを再デプロイします。Datadog CLI を使用してインスツルメンテーションを行い、デプロイによって Cloud Run サービス構成が置き換えられる場合は、再デプロイ後に `datadog-ci cloud-run instrument` コマンドを再度実行します。

{{% serverless-init-env-vars-sidecar language="ruby" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## トラブルシューティング{#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/ruby/#instrument-your-application
[2]: /ja/tracing/other_telemetry/connect_logs_and_traces/ruby/
[3]: /ja/extend/dogstatsd/?tab=ruby#install-the-dogstatsd-client
[4]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=ruby#code-examples-5