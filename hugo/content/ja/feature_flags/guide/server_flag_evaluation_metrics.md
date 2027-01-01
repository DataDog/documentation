---
description: Datadog Agent とアプリケーションを設定し、サーバーサイドのフィーチャーフラグの評価メトリクスを出力して可視化します。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドのフィーチャーフラグ
- link: /feature_flags/concepts/flag_graphs/
  tag: ドキュメント
  text: フィーチャーフラグのグラフ
- link: /metrics/
  tag: ドキュメント
  text: メトリクス
- link: /dashboards/
  tag: ドキュメント
  text: ダッシュボード
title: サーバーサイドのフラグ評価メトリクスの設定
---
## 概要 {#overview}

フラグ評価メトリクスを使用すると、サーバーサイドアプリケーションによってフィーチャーフラグの各バリアントがどのくらいの頻度で返されるかを測定できます。これらのメトリクスを使用して、フラグの採用状況を経時的に追跡し、ターゲティングルールが期待どおりに機能していることを確認し、ダッシュボードでフラグ評価データをグラフ化します。

<div class="alert alert-warning">この <code>feature_flag.evaluations</code> メトリクスは実験的なものであり、将来のリリースで変更または削除される可能性があります。</div>

<div class="alert alert-info">この <code>feature_flag.evaluations</code> メトリクスは、実験の露出イベントや Event Platform Proxy (EVP) のフラグ評価イベントとは別です。露出イベントおよび EVP イベントは、互換性のあるローカルリレー、またはサポートされているエージェントレス SDK バージョンでは直接取り込みを使用します。このメトリクスは、ポート 4317 または 4318 の OTLP エンドポイントを使用します。</div>

EVP イベントを送信する SDK バージョン、そのプライバシー制御、および直接送信については、[サーバーサイドの評価イベントとプライバシー][8]を参照してください。

## 前提条件 {#prerequisites}

フラグ評価メトリクスを設定する前に、以下を確認してください。

- [サーバーサイドのフィーチャーフラグ][1]がすでに設定されていること。
- Datadog Agent 経由でメトリクスを送信するデプロイメントでは、Datadog Agent 7.32.0 以降が実行されており、OTLP メトリクスを受信できること。
- エージェントレスのサーバーレスデプロイメントの場合、プラットフォームにサポート対象のサーバーレステレメトリ経路が設定されていること。
- Java、Node.js、Python のサーバーレス環境については、[フィーチャーフラグのテレメトリを送信する][7]を参照してください。
- アプリケーションが[サーバー入門ガイド][1]に記載された SDK バージョン以降を使用していること。

エージェントレス配信とこのメトリクスは、独立したパスを使用します。エージェントレス配信を使用するSDKでも、メトリクスを出力できます。Datadog Agent またはサポートされているサーバーレステレメトリ設定を介して、必要な OTLP 経路を設定します。

アプリケーションの既存のフラグ設定ソースを維持します。メトリクスを有効にするために Agent 経由の送信は必要ありません。`DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` を追加しないでください。ソースが明示的に設定されていない場合、アプリケーションの送信方式がエージェントレス配信から Agent 経由の配信に切り替わることがあります。

## ステップ 1: OTLP レシーバーの設定 {#step-1-configure-an-otlp-receiver}

フラグ評価メトリクスは、OpenTelemetry (OTLP) を介して送信されます。Datadog Agent を介してメトリクスを送信するデプロイメントでは、デフォルトで無効になっている Agent の OTLP レシーバーを有効にします。設定手順については、[Agent の OTLP エンドポイントの設定][2]を参照してください。Agent を使用しないサーバーレスデプロイメントでは、Serverless Monitoring の設定でサポートされる OTLP またはカスタムメトリクスの経路を使用します。

アプリケーションで使用するプロトコル (ポート 4317 の gRPC またはポート 4318 の HTTP) のみを有効にします。

<div class="alert alert-info">Docker で Agent v7.61.0 以降を実行している場合は、 <code>HOST_PROC=/proc</code> Agent コンテナに設定して、OTLP パイプラインの既知の問題を回避します。</div>

## ステップ 2: アプリケーションの設定 {#step-2-configure-your-application}

Java を除く、サポート対象のトレーサーと配信モードの組み合わせでは、標準の[サーバーサイドのフィーチャーフラグ設定][1]に加えて、次の環境変数を設定します。Java では、`DD_METRICS_OTEL_ENABLED` は効果がありません。代わりに [Java: OpenTelemetry SDK の依存関係の追加](#java-add-the-opentelemetry-sdk-dependencies) を参照してください。

{{< code-block lang="bash" >}}
# Enable flag evaluation metrics
DD_METRICS_OTEL_ENABLED=true
{{< /code-block >}}

### Java: OpenTelemetry SDK の依存関係の追加 {#java-add-the-opentelemetry-sdk-dependencies}

Java プロバイダーは `feature_flag.evaluations` を OpenTelemetry SDK を介して記録し、OTLP でエクスポートするため、`opentelemetry-sdk-metrics` と `opentelemetry-exporter-otlp` の依存関係をアプリケーションのクラスパスに含める必要があります。[Java のフィーチャーフラグの依存関係][6]と併せて追加します。OpenTelemetry API と SDK のバージョンを一致させるため、OpenTelemetry BOM をインポートします。

{{< tabs >}}
{{% tab "Gradle (Groovy)" %}}
{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation platform('io.opentelemetry:opentelemetry-bom:1.66.0')
    implementation 'io.opentelemetry:opentelemetry-sdk-metrics'
    implementation 'io.opentelemetry:opentelemetry-exporter-otlp'
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Gradle (Kotlin)" %}}
{{< code-block lang="kotlin" filename="build.gradle.kts" >}}
dependencies {
    implementation(platform("io.opentelemetry:opentelemetry-bom:1.66.0"))
    implementation("io.opentelemetry:opentelemetry-sdk-metrics")
    implementation("io.opentelemetry:opentelemetry-exporter-otlp")
}
{{< /code-block >}}
{{% /tab %}}

{{% tab "Maven" %}}
{{< code-block lang="xml" filename="pom.xml" >}}
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>io.opentelemetry</groupId>
            <artifactId>opentelemetry-bom</artifactId>
            <version>1.66.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
<dependencies>
    <dependency>
        <groupId>io.opentelemetry</groupId>
        <artifactId>opentelemetry-sdk-metrics</artifactId>
    </dependency>
    <dependency>
        <groupId>io.opentelemetry</groupId>
        <artifactId>opentelemetry-exporter-otlp</artifactId>
    </dependency>
</dependencies>
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

Java トレーサーでは、OpenTelemetry SDK がクラスパスにある場合、プロバイダーが OTLP メトリクスエクスポーターを自動的に起動します。依存関係が不足している場合、メトリクスは出力されず、トレーサーは `OpenTelemetry SDK is not on the classpath` をログに記録します。

<div class="alert alert-info">Spring Boot アプリケーションでは、Spring Boot の OpenTelemetry 自動構成によっても <code>OpenTelemetrySdk</code> Bean が作成されます。解決された OpenTelemetry SDK のバージョンがクラスパス上の OpenTelemetry API のバージョンと一致しない場合、起動時に <code>BeanCreationException</code> の <code>openTelemetry</code> Beanと <code>NoClassDefFoundError: io/opentelemetry/sdk/internal/ScopeConfigurator</code>。 <code>opentelemetry-bom</code> 上記のようにインポートすると、APIとSDKのバージョンが揃い、エラーが解消されます。</div>

### Ruby: OpenTelemetry メトリクス用 gem の追加 {#ruby-add-the-opentelemetry-metrics-gems}

Ruby アプリケーションでは、OpenTelemetry メトリクス SDK と OTLP メトリクスエクスポーターの gem をアプリケーションのバンドルに追加します。

{{< code-block lang="ruby" filename="Gemfile" >}}
gem "opentelemetry-metrics-sdk", ">= 0.8"
gem "opentelemetry-exporter-otlp-metrics", ">= 0.4"
{{< /code-block >}}

`bundle install` を使用して gem をインストールします。これらの gem は、OpenTelemetry メータープロバイダーと OTLP メトリクスエクスポーターを提供します。Ruby トレーサーは、`DD_METRICS_OTEL_ENABLED=true` が設定されているときにそれらを使用します。gem がない場合、Ruby トレーサーは `feature_flag.evaluations` メトリクスを出力せず、`Failed to load OpenTelemetry metrics gems` をログに記録します。

### エンドポイント設定{#endpoint-configuration}

`DD_TRACE_AGENT_URL` とポート 8126 の標準 `serverless-init` リスナーは、OTLP メトリクスエンドポイントを設定しません。次のセクションで説明するように、OTLP エンドポイントを個別に設定します。Agent を使用しないサーバーレスデプロイメントでは、このメトリクスを設定する前に、お使いのプラットフォーム向けの Serverless Monitoring の設定手順に従います。

デフォルトでは、ほとんどのトレーサーは、`DD_AGENT_HOST` のポート `4318` (HTTP) で Agent に OTLP メトリクスを送信します。アプリケーションで Agent への接続に `DD_AGENT_HOST` をすでに設定している場合、エンドポイントの設定は不要です。

次のいずれかの場合は、OTLP エンドポイントを明示的に設定します。

- デフォルトの OTLP ポートで `DD_AGENT_HOST` にある Agent に接続できない場合 (リモートの Agent やデフォルト以外のポートを使用する場合など)。
- **Java** トレーサーを使用する場合。このフラグ評価メトリクスエクスポーターは、ポート `4318` で OTLP/HTTP のみをサポートします (gRPC はサポートしません)。Java トレーサーは `DD_AGENT_HOST` からエンドポイントを導出せず、デフォルトでは `http://localhost:4318` を使用します。Agent が `localhost` にない場合は、`OTEL_EXPORTER_OTLP_ENDPOINT` を Agent の HTTP エンドポイントに設定します。
- **Python** トレーサーを使用する場合。Python トレーサーはデフォルトで、HTTP ではなくポート `4317` の gRPC を使用します。Agent で gRPC OTLP レシーバーを有効にするか、プロトコルを変更して HTTP を使用します: 

{{< code-block lang="bash" >}}
OTEL_EXPORTER_OTLP_ENDPOINT=http://<AGENT_HOST>:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
{{< /code-block >}}

エンドポイントを設定するには、標準の OpenTelemetry 変数を使用します: 

{{< code-block lang="bash" >}}
# Point OTLP data at the Datadog Agent (HTTP, port 4318)
OTEL_EXPORTER_OTLP_ENDPOINT=http://<AGENT_HOST>:4318

# Or use gRPC (port 4317). For most tracers, the default protocol is http/protobuf,
# so set the protocol explicitly when switching to gRPC:
# OTEL_EXPORTER_OTLP_ENDPOINT=http://<AGENT_HOST>:4317
# OTEL_EXPORTER_OTLP_PROTOCOL=grpc
{{< /code-block >}}

`<AGENT_HOST>` を Datadog Agent のホスト名または IP アドレスに置き換えます。

Docker Compose の例: 

{{< code-block lang="yaml" filename="docker-compose.yml" >}}
services:
  datadog-agent:
    environment:
      - DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT=0.0.0.0:4317
      - DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT=0.0.0.0:4318
      - HOST_PROC=/proc  # If running Agent v7.61.0+ in Docker

  app-go:
    environment:
      - DD_METRICS_OTEL_ENABLED=true
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://datadog-agent:4318
    depends_on:
      datadog-agent:
        condition: service_healthy
{{< /code-block >}}

## ステップ 3: メトリクスの送信確認 {#step-3-verify-metrics-are-flowing}

デプロイ後、メトリクスが Datadog に到達していることを確認します。

1. [[Metrics Explorer](メトリクスエクスプローラー)][3] に移動し、`feature_flag.evaluations` を検索します。
2. アプリケーションがフラグを評価してから数分以内にメトリクスが表示されない場合は、以下を確認します。
   - Agent OTLP レシーバーが有効になっており、正しいポートが公開されていること。
   - `OTEL_EXPORTER_OTLP_ENDPOINT` が、別のコレクターではなく Agent を指していること。
   - アプリケーションが実行時にサーバー SDK を使用してフラグをアクティブに評価していること (コードパスが実行されていること)。

## ステップ 4: メトリクスの保持を有効にする {#step-4-enable-metric-retention}

デフォルトでは、`feature_flag.evaluations` は 1 時間分のデータのみを保持します。より長い履歴を保持するには: 

1. [[Metrics Catalog](メトリクスカタログ)][4] に移動し、`feature_flag.evaluations` を検索します。
2. メトリクスを選択し、[**Historical Metrics**](履歴メトリクス) を有効にします。

これはオプトイン設定であり、OTLP メトリクスに対して自動的に有効になることはありません。

## ダッシュボードでフラグ評価をグラフ化する {#graph-flag-evaluations-on-a-dashboard}

以下のクエリを使用して、[ダッシュボード][5] 上でフラグキーとバリアントごとにフラグ評価をグラフ化します。

{{< code-block lang="text" >}}
sum:feature_flag.evaluations{*} by {feature_flag.key,feature_flag.result.variant}
{{< /code-block >}}

`feature_flag.evaluations` メトリクスは、以下のタグを持つカウンターです。

| タグ                                  | 説明                                        |
| ------------------------------------ | -------------------------------------------------- |
| `feature_flag.key`                   | 評価対象のフラグキー                       |
| `feature_flag.result.variant`        | 評価によって返されたバリアント             |
| `feature_flag.result.reason`         | 評価結果の理由               |
| `feature_flag.result.allocation_key` | 評価されたターゲティングルールの識別子 (存在する場合のみ出力されます)|
| `error.type`                         | エラータイプ (エラー評価時のみ出力されます)|

## 参考情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/server/
[2]: /ja/opentelemetry/setup/otlp_ingest_in_the_agent/
[3]: https://app.datadoghq.com/metric/explorer
[4]: https://app.datadoghq.com/metric/catalog
[5]: /ja/dashboards/
[6]: /ja/feature_flags/server/java/#installation
[7]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[8]: /ja/feature_flags/guide/server_evaluation_events/