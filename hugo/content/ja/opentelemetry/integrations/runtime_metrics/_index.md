---
aliases:
- /ja/opentelemetry/runtime_metrics/
- /ja/opentelemetry/integrations/runtime_metrics/go/
- /ja/opentelemetry/integrations/runtime_metrics/dotnet/
- /ja/opentelemetry/integrations/runtime_metrics/java/
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: APMランタイムメトリクス
- link: /opentelemetry/mapping/metrics_mapping/
  tag: ドキュメント
  text: OpenTelemetryメトリクスのマッピング
title: OpenTelemetryランタイムメトリクス
---
## 概要 {#overview}

ランタイムメトリクスは、メモリ使用量、ガベージコレクション、並列化など、アプリケーションのパフォーマンスに関する洞察を提供します。Datadog SDK は、サポートされている各言語で[ランタイムメトリクスの収集][5]を提供します。また、OpenTelemetry (OTel) も、OpenTelemetry SDK を通じて Datadog に送信できる互換性のあるランタイムメトリクスを収集します。

## 互換性 {#compatibility}

Datadog は、以下の言語の OpenTelemetry ランタイムメトリクスをサポートしています。
- Java
- .NET
- Go
- Node.js
- Python

ホストおよびコンテナのメトリクスのマッピングについては、[OpenTelemetry メトリクスのマッピング][1]を参照します。

## セットアップ手順 {#setup-instructions}

### 1. 前提条件 {#1-prerequisites}

- [OpenTelemetry メトリクスを Datadog に送信する設定][2]が完了していること。
- [Datadog の対応する言語インテグレーション][3]をインストール済みであること。

### 2. アプリケーションの構成 {#2-configure-your-application}

言語を選択すると、ランタイムメトリクスを送信するための OpenTelemetry SDK の設定手順が表示されます。

**注**: ランタイムメトリクスは、`MeterProvider`とメトリクスエクスポーターが設定されている場合にのみエクスポートされます。`OTEL_METRICS_EXPORTER`環境変数を設定するか、SDK の初期化時にプログラムで `metricReader` を設定します。Go、Node.js、Python では MeterProvider を手動で設定する必要がありますが、Java と .NET では自動インスツルメンテーションエージェントによって自動的に設定されます。

{{< tabs >}}
{{% tab "Java" %}}

#### 自動インスツルメンテーション {#automatic-instrumentation}

Java アプリケーションで[OpenTelemetry 自動インスツルメンテーション][3]を使用する場合、ランタイムメトリクスはデフォルトで有効になっています。

#### 手動インスツルメンテーション {#manual-instrumentation}

[OpenTelemetry 手動インスツルメンテーション][4]を使用する場合は、使用している Java バージョンのガイドに従います。
- [Java 8][5]
- [Java 17][6]

#### 実験的なテレメトリ {#experimental-telemetry}

実験的な OpenTelemetry ランタイムテレメトリを有効にすると、Java 向けに Datadog と OpenTelemetry の間のメトリクスマッピングが追加される場合があります。有効にするには、以下の環境変数を設定します。

```
OTEL_INSTRUMENTATION_RUNTIME_TELEMETRY_EMIT_EXPERIMENTAL_TELEMETRY=true
```

#### 追加の JMX メトリクス {#additional-jmx-metrics}

デフォルトのランタイムインスツルメンテーション以外の JVM メトリクスを収集するには、[OpenTelemetry JMX Metric Scraper][9]をインストールします。スクレイパーは JMX 経由で MBeans をスクレイピングして OpenTelemetry メトリクスとして出力し、Datadog はそれらをランタイムメトリクスにマッピングします([収集されるデータ](#data-collected)の [JVM Contrib テーブル](#jvm-contrib)を参照)。

これらの追加メトリクスを収集するには、`otel.jmx.target.source=legacy` でスクレイパーを設定します。スクレイパーの `instrumentation` ソースは、OpenTelemetry Java SDK が標準で生成するものと同じセマンティック規約に準拠したメトリクスを出力するため、収集対象は増えません。

**注**: OpenTelemetry Java エージェントでサポートされる最小バージョンは [2.0.0](https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/tag/v2.0.0) です。

[3]: https://opentelemetry.io/docs/instrumentation/java/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/java/manual/
[5]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java8/library
[6]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/runtime-telemetry/runtime-telemetry-java17/library
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor
[9]: https://github.com/open-telemetry/opentelemetry-java-contrib/tree/main/jmx-scraper

{{% /tab %}}

{{% tab "Go" %}}

#### 手動インスツルメンテーション {#manual-instrumentation-1}

OpenTelemetry Goアプリケーションは[手動でインスツルメント][3]されます。ランタイムメトリクスを有効にするには、[runtime パッケージ][4]のドキュメントを参照します。

**注**: [`go.opentelemetry.io/contrib/instrumentation/runtime`][4]でサポートされる最小バージョンは v0.46.0 で、Go 1.20 以降と [OpenTelemetry Go SDK v1.21.0+](https://github.com/open-telemetry/opentelemetry-go/releases/tag/v1.21.0) も必要です。

[3]: https://opentelemetry.io/docs/instrumentation/go/manual/
[4]: https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/cumulativetodeltaprocessor

{{% /tab %}}

{{% tab ".NET" %}}

#### 自動インスツルメンテーション {#automatic-instrumentation-1}

.NETアプリケーションで[OpenTelemetry自動インスツルメンテーション][3]を使用する場合、ランタイムメトリクスはデフォルトで有効になります。

#### 手動インスツルメンテーション {#manual-instrumentation-2}

[OpenTelemetry手動インスツルメンテーション][4]を使用する場合は、[OpenTelemetry.Instrumentation.Runtimeライブラリ][5]のドキュメントを参照してください。

#### メトリクスエクスポート間隔 {#metric-export-interval}

.NET OTel SDKのデフォルトのメトリクスエクスポート間隔は、Datadog .NET SDKのデフォルトとは異なります。Datadog では、.NET サービスで [OTEL_METRIC_EXPORT_INTERVAL][7] 環境変数を設定し、Datadog のデフォルトのメトリクスエクスポート間隔に合わせることを推奨します: 

```
OTEL_METRIC_EXPORT_INTERVAL=10000
```

**注**: サポートされている .NET OpenTelemetry SDK の最小バージョンは [1.5.0](https://github.com/open-telemetry/opentelemetry-dotnet/releases/tag/core-1.5.0) です。

[3]: https://opentelemetry.io/docs/instrumentation/net/automatic/
[4]: https://opentelemetry.io/docs/instrumentation/net/manual/
[5]: https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime
[7]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#periodic-exporting-metricreader
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatorateprocessor

{{% /tab %}}

{{% tab "Node.js" %}}

#### 自動インスツルメンテーション {#automatic-instrumentation-2}

Node.jsアプリケーションで[OpenTelemetry自動インスツルメンテーション][3]を使用する場合、ランタイムメトリクスは[`@opentelemetry/instrumentation-runtime-node`][5]パッケージを通じてデフォルトで有効になります。

#### 手動インスツルメンテーション {#manual-instrumentation-3}

[OpenTelemetry手動インスツルメンテーション][4]を使用する場合は、[`@opentelemetry/instrumentation-runtime-node`][5]ライブラリのドキュメントを参照してください。

#### ホストメトリクス {#host-metrics}

システムCPUやメモリ使用量などのホストレベルのメトリクスは、OpenTelemetry自動インスツルメンテーションには含まれていません。これらのメトリクスを収集するには: 

1. [`@opentelemetry/host-metrics`][6] パッケージをインストールして設定します: 
   
   ```shell
   npm install @opentelemetry/host-metrics
   ```

2. 既存の `MeterProvider` でパッケージを初期化します: 

   ```javascript
   const { HostMetrics } = require('@opentelemetry/host-metrics');
   const { metrics } = require('@opentelemetry/api');
   const hostMetrics = new HostMetrics({
     meterProvider: metrics.getMeterProvider(),
   });
   hostMetrics.start();
   ```

このパッケージによって収集されるメトリクスのリストについては、[Node.js Contrib Hostテーブル](#nodejs-contrib-host)を参照してください。

**注**: [`@opentelemetry/instrumentation-runtime-node`][5]でサポートされる最小バージョンは [0.9.0](https://github.com/open-telemetry/opentelemetry-js-contrib/releases/tag/instrumentation-runtime-node-v0.9.0) です。

[3]: https://opentelemetry.io/docs/zero-code/js/
[4]: https://opentelemetry.io/docs/languages/js/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/instrumentation-runtime-node
[6]: https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics

{{% /tab %}}

{{% tab "Python" %}}

#### インストール {#installation}

ランタイムメトリクスは、Pythonアプリケーションではデフォルトで有効になっていません。[`opentelemetry-instrumentation-system-metrics`][5] パッケージをインストールします: 

```shell
pip install opentelemetry-instrumentation-system-metrics
```

#### 自動インスツルメンテーション {#automatic-instrumentation-3}

Pythonアプリケーションに[OpenTelemetry自動インスツルメンテーション][3]を使用している場合、インストール後に`opentelemetry-instrument`がパッケージを検出して有効にします。

#### 手動インスツルメンテーション {#manual-instrumentation-4}

[OpenTelemetry 手動インスツルメンテーション][4]を使用する場合は、アプリケーションでパッケージを有効にします: 

```python
from opentelemetry.instrumentation.system_metrics import SystemMetricsInstrumentor

SystemMetricsInstrumentor().instrument()
```

[3]: https://opentelemetry.io/docs/zero-code/python/
[4]: https://opentelemetry.io/docs/languages/python/instrumentation/
[5]: https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics

{{% /tab %}}

{{< /tabs >}}

## ランタイムメトリクスダッシュボードの表示 {#view-runtime-metric-dashboards}

セットアップが完了すると、以下の場所でランタイムメトリクスを表示できます。
- サービスの詳細ページ（以下のJavaの例を参照）
- フレームチャートのメトリクスタブ
- デフォルトのランタイムダッシュボード（[Javaの例][7]）

{{< img src="opentelemetry/otel_runtime_metrics_service_page.png" alt="JVMメトリクスタブでOpenTelemetryランタイムメトリクスを表示しているサービスページ" style="width:100%;" >}}

## 収集されるデータ {#data-collected}

以下の表は、Datadogの標準搭載のアプリ内機能のために収集されるOpenTelemetryランタイムメトリクスと、その説明、およびDatadogが正しいデータポイントを識別するために使用する属性条件（**フィルター**）をまとめたものです。

これらのメトリクスをDatadogで利用できるようにするために必要なCollectorプロセッサの設定については、上記の[Collector設定](#2-configure-your-application)の手順を参照してください。

{{< tabs >}}
{{< tab "Java" >}}

<h3>JVM インスツルメンテーション</h3>
<p>これらのメトリクスは、最新バージョンのOpenTelemetry Java SDKを使用している場合に収集されます。</p>
{{< mapping-table resource="jvm-instrumentation.csv">}}

<h3>JVM Contrib</h3>
<p>これらのメトリクスは、OpenTelemetry JMX Metric Scraper を使用する際に収集されます。</p>
{{< mapping-table resource="jvm-contrib.csv">}}

<h3>非推奨の JVM メトリクス</h3>
<p>これらのメトリクスは、OpenTelemetry Java SDK バージョン 1.32.0 以前を使用する際に収集されます。</p>
{{< mapping-table resource="jvm-deprecated.csv">}}

{{< /tab >}}

{{< tab "Go" >}}

<h3>Go ランタイムメトリクス</h3>
<p>これらのメトリクスは、OpenTelemetry Go <a href="https://pkg.go.dev/go.opentelemetry.io/contrib/instrumentation/runtime">ランタイム計測パッケージ</a>によって収集されます。</p>
{{< mapping-table resource="go-contrib-runtime.csv">}}

{{< /tab >}}

{{< tab ".NET" >}}

<h3>.NET System.Runtime</h3>
<p>これらのメトリクスは、.NET ランタイムに組み込まれた <code>System.Runtime</code> メーターによって、.NET 9.0 以降で出力されます。OpenTelemetry SDK はこれらを自動的に収集およびエクスポートします。</p>
{{< mapping-table resource="dotnet.csv">}}

<h3>.NET Contrib Runtime</h3>
<p>これらのメトリクスは、<a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Runtime">OpenTelemetry.Instrumentation.Runtime</a> パッケージによって収集されます。.NET 9.0 以降では、これらは上記の System.Runtime メトリクスと重複します。</p>
{{< mapping-table resource="dotnet-contrib-runtime.csv">}}

<h3>.NET Contrib Process</h3>
<p>これらのメトリクスは、<a href="https://github.com/open-telemetry/opentelemetry-dotnet-contrib/tree/main/src/OpenTelemetry.Instrumentation.Process">OpenTelemetry.Instrumentation.Process</a> パッケージによって収集されます。</p>
{{< mapping-table resource="dotnet-contrib-process.csv">}}

{{< /tab >}}

{{< tab "Node.js" >}}

<h3>Node.js Contrib Runtime</h3>
<p>これらのメトリクスは、OpenTelemetry Node.js SDK の最新バージョンを使用した自動計測から出力されます。</p>
{{< mapping-table resource="node-contrib-runtime.csv">}}

<h3>Node.js Contrib Host</h3>
<p>これらのメトリクスは、<a href="https://github.com/open-telemetry/opentelemetry-js-contrib/tree/main/packages/host-metrics">@opentelemetry/host-metrics</a> パッケージによって収集されます。このパッケージは OpenTelemetry の自動計測には含まれておらず、手動でインストールおよび設定する必要があります。</p>
{{< mapping-table resource="node-contrib-host.csv">}}

{{< /tab >}}

{{% tab "Python" %}}

<h3>Python ランタイムメトリクス</h3>
<p>これらのメトリクスは、<a href="https://github.com/open-telemetry/opentelemetry-python-contrib/tree/main/instrumentation/opentelemetry-instrumentation-system-metrics"><code>opentelemetry-instrumentation-system-metrics</code></a> パッケージによって収集されます。次の表は、OpenTelemetry と Datadog の Python ランタイムメトリクス間の概念的な対応関係を示しています。両システム間でメトリクスタイプが異なるため、直接的なメトリクス名のマッピングはありません。</p>

| OTEL | Datadog | 説明 | フィルター |
| --- | --- | --- | --- |
| `process.cpu.time` | `runtime.python.cpu.time.sys` | カーネル内で実行されている秒数。| `type`: `system` |
| `process.cpu.time` | `runtime.python.cpu.time.user` | カーネル外で実行されている秒数。| `type`: `user` |
| `process.cpu.utilization` | `runtime.python.cpu.percent` | CPU 使用率(パーセント)。OTel は、生値を CPU コア数の 100 倍で除算します。| |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.voluntary` | 自発的なコンテキストスイッチの数。| `type`: `voluntary` |
| `process.context_switches` | `runtime.python.cpu.ctx_switch.involuntary` | 非自発的なコンテキストスイッチの数。| `type`: `involuntary` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen0` | 世代 0 オブジェクトの数。| `count`: `0` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen1` | 世代 1 オブジェクトの数。| `count`: `1` |
| `process.runtime.{python_implementation}.gc_count` | `runtime.python.gc.count.gen2` | 世代 2 オブジェクトの数。| `count`: `2` |
| `process.memory.usage` | `runtime.python.mem.rss` | 常駐セットメモリ。| |
| `process.thread.count` | `runtime.python.thread_count` | スレッド数。| |

{{% /tab %}}

{{< /tabs >}}

## トラブルシューティング {#troubleshooting}

### メトリクス名のマッピング {#metric-name-mapping}

OpenTelemetry ランタイムメトリクスは、メトリクス名によって Datadog にマッピングされます。マッピングが機能しなくなるため、OpenTelemetry ランタイムメトリクス用のホストメトリクスの名前は変更しないでください。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/mapping/metrics_mapping/
[2]: /ja/opentelemetry/setup/
[3]: https://app.datadoghq.com/integrations
[5]: /ja/tracing/metrics/runtime_metrics/
[7]: https://app.datadoghq.com/dash/integration/256/jvm-metrics