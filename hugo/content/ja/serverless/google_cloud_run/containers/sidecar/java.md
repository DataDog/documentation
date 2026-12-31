---
code_lang: java
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: ドキュメント
  text: Single Step APM Instrumentation
- link: /tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
  tag: ドキュメント
  text: Java アプリケーションのトレーシング
- link: /tracing/other_telemetry/connect_logs_and_traces/java/
  tag: ドキュメント
  text: Java ログとトレースの相関付け
title: サイドカーを使用した Java Cloud Run コンテナのインスツルメンテーション
type: multi-code-lang
---
<div class="alert alert-info">サンプルアプリケーションは <a href="https://github.com/DataDog/serverless-gcp-sample-apps/tree/main/cloud-run/sidecar/java">GitHub で入手できます</a>。</div>

## セットアップ{#setup}

### インスツルメンテーション{#instrumentation}

   {{% serverless-init-install mode="sidecar" %}}

   {{< tabs >}}

   {{% tab "Datadog CLI" %}}
   {{% gcr-install-sidecar-datadog-ci-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "Terraform" %}}
   {{% gcr-install-sidecar-terraform-ssi language="java" %}}
   {{% /tab %}}

   {{% tab "YAML デプロイ" %}}
   {{% gcr-install-sidecar-yaml language="java" %}}
   {{% /tab %}}

   {{% tab "その他" %}}
   {{% gcr-install-sidecar-other %}}

5. {{% gcr-service-label %}}
   {{% /tab %}}

   {{< /tabs >}}

### APMトレーシングをセットアップする{#set-up-apm-tracing}

   **注**: [Datadog CLI または Terraform タブ](#instrumentation)で Single Step Instrumentation (プレビュー)を有効にした場合は、このセクションをスキップします。

   1. Dockerfile に Datadog Java SDK を追加します:

      {{< code-block lang="dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
ADD 'https://dtdg.co/latest-java-tracer' agent.jar
ENV JAVA_TOOL_OPTIONS="-javaagent:agent.jar"
{{< /code-block >}}

   2. SDK アーティファクトを追加します。
      {{< tabs >}}
      {{% tab "Maven" %}}
{{< code-block lang="xml" disable_copy="false" >}}
<dependency>
  <groupId>com.datadoghq</groupId>
  <artifactId>dd-trace-api</artifactId>
  <version>DD_TRACE_JAVA_VERSION_HERE</version>
</dependency>
{{< /code-block >}}
      {{% /tab %}}

      {{% tab "Gradle" %}}
{{< code-block lang="groovy" disable_copy="false" >}}
implementation 'com.datadoghq:dd-trace-api:DD_TRACE_JAVA_VERSION_HERE'
{{< /code-block >}}
      {{% /tab %}}
      {{< /tabs >}}

      See [dd-trace-java releases][1] for the latest tracer version.

   3. トレースしたいメソッドに `@Trace` アノテーションを追加します。

   詳細については、[Java アプリケーションのトレーシング][2]を参照してください。

### ログを設定する{#set-up-logs}

   [インスツルメンテーション](#instrumentation)のステップで、共有ボリュームを作成しました。`DD_SERVERLESS_LOG_PATH` 環境変数も設定している場合がありますが、デフォルトは `/shared-volume/logs/app.log` です。

   `DD_SERVERLESS_LOG_PATH` に設定されたファイルにログを書き込むように、ロギングライブラリを設定します。Java では、Datadog はログを JSON 形式で書き込むことを推奨しています。例えば、`Log4j 2` などのサードパーティ製ロギングライブラリを使用できます:

   {{< code-block lang="java" disable_copy="false" >}}
private static final Logger logger = LogManager.getLogger(App.class);
logger.info("Hello World!");
{{< /code-block >}}

   {{< code-block lang="xml" filename="resources/log4j2.xml" disable_copy="false" >}}
<Configuration>
  <Appenders>
    <Console name="Console"><JsonLayout compact="true" eventEol="true" properties="true"/></Console>
    <File name="FileAppender" fileName="/shared-volume/logs/app.log">
      <JsonLayout compact="true" eventEol="true" properties="true"/>
    </File>
  </Appenders>
  <Loggers><Root level="info"><AppenderRef ref="FileAppender"/></Root></Loggers>
</Configuration>
{{< /code-block >}}

   Datadog は、高度な Datadog ログ解析を有効にするために、環境変数 `DD_LOGS_INJECTION=true` (メインコンテナ内)および `DD_SOURCE=java` (サイドカーコンテナ内)を設定することを推奨しています。

   詳細については、[Java ログとトレースの相関付け][3]を参照してください。

### カスタムメトリクスを送信する{#send-custom-metrics}

   カスタムメトリクスを送信するには、[DogStatsD クライアントをインストール][4]し、[コード例を表示][5]します。サーバーレスでは、*distribution* メトリクスタイプのみがサポートされています。

### アプリケーションを再デプロイする{#redeploy-your-application}

   前のセクションでアプリケーションコードまたは Dockerfile を変更した場合は、コンテナイメージを再ビルドし、Cloud Run サービスを再デプロイします。Datadog CLI を使用してインスツルメンテーションを行い、デプロイによって Cloud Run サービス構成が置き換えられる場合は、再デプロイ後に `datadog-ci cloud-run instrument` コマンドを再度実行します。

{{% serverless-init-env-vars-sidecar language="java" defaultSource="cloudrun" %}}

{{% svl-tracing-env %}}

## トラブルシューティング {#troubleshooting}

{{% serverless-init-troubleshooting productNames="Cloud Run services" %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-java/releases
[2]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/
[3]: /ja/tracing/other_telemetry/connect_logs_and_traces/java/
[4]: /ja/extend/dogstatsd/?tab=java#install-the-dogstatsd-client
[5]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/?tab=java#code-examples-5