---
description: OpenTelemetry Kube Stack インストーラーを使用する代わりに、自分でインストールして管理する OpenTelemetry
  Operator と OpenTelemetry Collector を使用して、Kubernetes 上で自動インジェクションを設定します。
further_reading:
- link: /opentelemetry/instrument/automatic_injection/
  tag: ドキュメント
  text: OpenTelemetry Operator による自動インジェクション
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: ドキュメント
  text: Kubernetes への DDOT Collector のインストール
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 外部サイト
  text: OpenTelemetry Operator による自動インスツルメンテーション
title: 独自の OpenTelemetry Operator の使用
---
## 概要 {#overview}

クラスター内ですでに OpenTelemetry Operator と OpenTelemetry Collector を実行している場合、または [OpenTelemetry Kube Stack インストーラー][1]を使用せずに自分でインストールする場合は、このページを使用します。セットアップするもの: 

1. OpenTelemetry Operator。
2. DaemonSet として実行する OpenTelemetry Collector。
3. DDOT SDK を使用する場合は、DDOT SDK アドオン専用として OpenTelemetry の構成とともにデプロイする Datadog Agent。
4. OpenTelemetry Operator が定義する Kubernetes リソースタイプである `Instrumentation` カスタムリソース。これにより、OpenTelemetry SDK のイメージとその設定を指定します。

すでにインストールされているコンポーネントの手順はスキップします。次に、[ワークロードにアノテーションを付けます][2]。

## OpenTelemetry Operator のインストール {#install-the-opentelemetry-operator}

[OpenTelemetry Operator][3] と cert-manager をインストールします。OpenTelemetry Operator の admission webhook には cert-manager が必要です。コマンドについては、[OpenTelemetry Operator のインストール][4]を参照します。

## OpenTelemetry Collector の DaemonSet としてのデプロイ {#deploy-the-opentelemetry-collector-as-a-daemonset}

Datadog は、OpenTelemetry Collector を DaemonSet として実行することを推奨しています。各ノードの OpenTelemetry Collector は、そのノード上のポッドのテレメトリを受信します。その `k8s_attributes` プロセッサは、ポッド名、ワークロード名、ホスト名など、ポッドの Kubernetes およびホストのメタデータをテレメトリに付加します。

{{< tabs >}}
{{% tab "DDOT Collector (推奨)" %}}

Preview の [DDOT Collector][11]を OpenTelemetry Operator を使用して DaemonSet としてデプロイします。[Kubernetes への DDOT Collector のインストール][12]を参照します。

[11]: /ja/opentelemetry/setup/ddot_collector/
[12]: /ja/opentelemetry/setup/ddot_collector/kubernetes/

{{% /tab %}}
{{% tab "アップストリームの OpenTelemetry Collector" %}}

OpenTelemetry Collector Contrib の Datadog コンポーネントを使用して、アップストリームの OpenTelemetry Collector を DaemonSet としてデプロイします。[OpenTelemetry Collector のデプロイ][13]を参照します。

[13]: /ja/opentelemetry/setup/collector_exporter/deploy/

{{% /tab %}}
{{< /tabs >}}

ポッドが OpenTelemetry Collector に接続するために使用するエンドポイントを控えます。これを `Instrumentation` リソースの `<OTEL_COLLECTOR_HOST>` として使用します。

## DDOT SDK アドオン用 Datadog Agent のデプロイ {#deploy-the-datadog-agent-for-the-ddot-sdk-add-ons}

このセクションは DDOT SDK にのみ適用されます。Datadog は、Live Debugger、Dynamic Instrumentation、Continuous Profiler などの [DDOT SDK アドオン用 Datadog Agent][6]を推奨しています。

1. Datadog Agent をデプロイします。[Datadog Agent の追加][5]を参照します。
2. Datadog Agent のホストを控えます。これを `Instrumentation` リソースの `<DATADOG_AGENT_HOST>` として使用します。

## Instrumentation リソースの作成 {#create-the-instrumentation-resource}

1. OpenTelemetry SDK のタブを選択します。
2. `<OTEL_COLLECTOR_HOST>` とデプロイ環境を実際の値に置き換えます。DDOT SDK を使用する場合は、Datadog Agent が必要なアドオン用の `<DATADOG_AGENT_HOST>` も置き換えます。
3. コマンドを実行し、ワークロードの名前空間に `Instrumentation` リソースを作成します。

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: ddot-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
    # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
    - name: OTEL_TRACES_EXPORTER
      value: otlp
    - name: DD_TRACE_OTEL_ENABLED
      value: "true"
    - name: DD_TRACE_OTEL_SEMANTICS_ENABLED
      value: "true"
    - name: DD_METRICS_OTEL_ENABLED
      value: "true"
    # OTLP logs export: on for Java, and for Go through inject-sdk. The dotnet, nodejs, and python sections turn it off
    - name: DD_LOGS_OTEL_ENABLED
      value: "true"
    # Let the OpenTelemetry Collector compute the RED metrics
    - name: OTEL_TRACES_SPAN_METRICS_ENABLED
      value: "false"
    # Recommended: add the trace and span IDs to application logs, for trace-log correlation
    - name: DD_LOGS_INJECTION
      value: "true"
    # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
    - name: DD_AGENT_HOST
      value: <DATADOG_AGENT_HOST>
  # DDOT SDK images. The env of a language section takes precedence over the env list above
  java:
    image: datadog/dd-otel-autoinstrumentation-java:1.69.1-preview
  dotnet:
    image: datadog/dd-otel-autoinstrumentation-dotnet:3.59.0-preview
    env:
      # Load the DDOT SDK for .NET instead of the upstream OpenTelemetry SDK
      - name: CORECLR_PROFILER
        value: "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}"
      - name: CORECLR_PROFILER_PATH
        value: /otel-auto-instrumentation-dotnet/linux/Datadog.Trace.ClrProfiler.Native.so
      - name: DD_DOTNET_TRACER_HOME
        value: /otel-auto-instrumentation-dotnet
      # Logs are collected from the standard output: OTLP export of the ILogger logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  nodejs:
    image: datadog/dd-otel-autoinstrumentation-js:6.27-preview
    env:
      # Logs are collected from the standard output: OTLP logs export would turn off the log injection
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  python:
    image: datadog/dd-otel-autoinstrumentation-python:4.17.2-preview
    env:
      # Logs are collected from the standard output: OTLP export of the logging module's logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
EOF
```

DDOT SDK を有効にする 4 つの変数を残します。

`DD_LOGS_OTEL_ENABLED` の値は言語によって異なります。各[言語ページ][10]に理由が記載されています: 

- **`true`**: Java ワークロードと、`inject-sdk` でアノテーションが付けられた Go ワークロード向けに、共通の `env` リスト内。
- **`false`**: `dotnet`、`nodejs`、`python` セクション内。これらの `env` が優先されます。

.NET、Node.js、Python のログは標準出力から収集されます。これらには、`DD_LOGS_INJECTION=true` が追加するトレース ID とスパン ID が含まれます。

Alpine などの musl ベースのイメージ上で動作する .NET アプリケーションでは、代わりに `CORECLR_PROFILER_PATH` の参照先を `linux-musl` ディレクトリに設定します。

Datadog Agent は Datadog 固有の機能のみを提供します。トレース、メトリクス、ログは、Datadog Agent の有無にかかわらず OpenTelemetry Collector に送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)を参照します。

[10]: /ja/opentelemetry/instrument/manually_managed_sdks/

{{% /tab %}}
{{% tab "アップストリームの OpenTelemetry SDK" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: upstream-otel-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
EOF
```

OpenTelemetry Operator は、デフォルトでそのリリースに対応するアップストリームの OpenTelemetry SDK イメージを使用します。バージョンを固定するには、`java`、`dotnet`、`nodejs`、`python` の各セクションで `image` を設定します。

{{% /tab %}}
{{< /tabs >}}

両者を切り替えるには、イメージと DDOT SDK の変数を変更します。コア設定はそのまま維持されます。

## 次のステップ {#next-steps}

1. [ワークロードにアノテーションを付ける][2]。アノテーションには、`Instrumentation` リソースの名前空間と名前 (例えば `my-namespace/ddot-instrumentation` や `my-namespace/upstream-otel-instrumentation`) を使用します。ワークロードの名前空間に `Instrumentation` リソースが 1 つしかない場合は、`"true"` も使用できます。
2. [セットアップを確認する][7]。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer
[2]: /ja/opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /ja/opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /ja/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /ja/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[7]: /ja/opentelemetry/instrument/automatic_injection/#verify