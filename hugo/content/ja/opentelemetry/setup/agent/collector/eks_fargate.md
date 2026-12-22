---
aliases:
- /ja/opentelemetry/setup/ddot_collector/install/eks_fargate/
code_lang: eks_fargate
code_lang_weight: 7
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent のコレクターにコンポーネントを追加する
title: EKS Fargate で Agent のコレクターをセットアップする
type: multi-code-lang
---
## 概要 {#overview}

Amazon EKS Fargate に Agent のコレクターをデプロイします。Agent のコレクターは、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。EKS Fargate は DaemonSet をサポートしていないため、Datadog Agent は各アプリケーションポッドのサイドカーコンテナとして実行されます。

<div class="alert alert-info">
  <strong>追加の OpenTelemetry コンポーネントが必要ですか？</strong>デフォルトパッケージに含まれないコンポーネントが必要な場合は、<a href="/opentelemetry/setup/agent/custom_components">Agent のコレクターにコンポーネントを追加する</a>に従って、Datadog Agent の機能を拡張します。デフォルトで含まれるコンポーネントのリストについては、<a href="/opentelemetry/agent/#opentelemetry-collector-components">OpenTelemetry Collector コンポーネント</a>を参照してください。
</div>

## 要件 {#requirements}

このガイドを完了するには、以下が必要です。

**Datadog アカウント**: 
1. Datadog アカウントがない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を見つけるか、作成します。

**ソフトウェア**: 
- [Fargate プロファイル][3]が構成された EKS クラスター。
- [kubectl][4]

**ネットワーク**: {{% otel-network-requirements %}}

## OpenTelemetry Collector を使用して Datadog Agent をインストールする {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">このインストールは、Datadog SDK + Agent のコレクターと、アップストリームの OpenTelemetry SDK + Agent のコレクターの両方の構成で必要です。このルートでは、Agent のコレクターが OTLP メトリクスとログを受信して転送します。</div>

### Datadog API キーを設定する {#set-up-datadog-api-key}

Datadog API キーを Kubernetes シークレットとして保存します: 

```shell
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

`<DD_API_KEY>` を実際の Datadog API キーに置き換えます。

### Datadog Agent サイドカーをポッド仕様に追加する {#add-the-datadog-agent-sidecar-to-your-pod-spec}

Datadog Agent をアプリケーションのポッド仕様にサイドカーコンテナとして追加します。エージェントとアプリケーションのコンテナは同じポッドネットワーク名前空間を共有するため、アプリケーションは OTLP データを `localhost` に送信します。

<div class="alert alert-info">
  Datadog Agent イメージは <code>public.ecr.aws/datadog/agent:latest-full</code>。この <code>latest-full</code> イメージには、Agent のコレクターが含まれています。標準の <code>latest</code> イメージには含まれていません。
</div>

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <SERVICE>
spec:
  selector:
    matchLabels:
      app: <SERVICE>
  template:
    metadata:
      labels:
        app: <SERVICE>
    spec:
      containers:
        - name: <SERVICE>
          image: <APP_IMAGE>
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://localhost:4317"
            - name: OTEL_EXPORTER_OTLP_PROTOCOL
              value: "grpc"
            - name: OTEL_SERVICE_NAME
              value: "<SERVICE>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.version=<VERSION>,deployment.environment.name=<ENV>"
        - name: datadog-agent
          image: public.ecr.aws/datadog/agent:latest-full
          env:
            - name: DD_API_KEY
              valueFrom:
                secretKeyRef:
                  name: datadog-secret
                  key: api-key
            - name: DD_SITE
              value: "<DATADOG_SITE>"
            - name: DD_OTELCOLLECTOR_ENABLED
              value: "true"
            - name: DD_OTELCOLLECTOR_INSTALLATION_METHOD
              value: "eks-fargate"
            - name: DD_EKS_FARGATE
              value: "true"
            - name: DD_LOGS_ENABLED
              value: "true"
            - name: DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL
              value: "true"
{{< /code-block >}}

以下のプレースホルダーを置き換えます: 
- `<SERVICE>`: サービスの名前。
- `<APP_IMAGE>`: アプリケーションのコンテナイメージ。
- `<VERSION>`: サービスのバージョン。
- `<ENV>`: デプロイ環境 (例: `production`)。
- `<DATADOG_SITE>`: [Datadog サイト][5]。サイトは {{< region-param key="dd_site" code="true" >}}。(右側で正しい {{< ui >}}DATADOG SITE{{< /ui >}} が選択されていることを確認してください。)

### EKS リソース検出を設定する {#configure-eks-resource-detection}

Agent のコレクター内の `infraattributes` プロセッサーは、Kubernetes リソース属性がある場合、テレメトリーに EKS インフラストラクチャタグを付与します。OpenTelemetry SDK に EKS リソース検出機能を追加するか、コレクターの設定で `resourcedetection` プロセッサーを設定します。

**OpenTelemetry SDK を使用する (推奨)**: AWS EKS リソース検出機能をアプリケーションに追加します。これにより、`cloud.provider`、`cloud.platform`、`k8s.cluster.name`、および Fargate 固有のメタデータなどの属性が提供されます。

**コレクターの `resourcedetection` プロセッサーを使用する**: コレクターの設定を管理できる場合は、`eks` と `env` の検出機能を追加します: 

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
processors:
  resourcedetection:
    detectors: [env, eks]
    timeout: 2s
    override: false
{{< /code-block >}}

`infraattributes` とともに、パイプラインのプロセッサーに `resourcedetection` を追加します: 

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [resourcedetection, infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog]
{{< /code-block >}}

## テレメトリーを Datadog に送信する {#send-your-telemetry-to-datadog}

テレメトリーデータを Datadog に送信するには: 

1. [アプリケーションをインスツルメントする](#instrument-the-application)
2. [オブザーバビリティデータを関連付ける](#correlate-observability-data)
3. [アプリケーションを実行する](#run-the-application)

### アプリケーションをインスツルメントする {#instrument-the-application}

[OpenTelemetry API を使用して][6]アプリケーションをインスツルメントします。

{{% collapse-content title="OpenTelemetry API でインスツルメントされたアプリケーションの例" level="p" %}}
例として、すでにインスツルメント済みの [Calendar サンプルアプリケーション][7] を使用できます。以下のコードは、OpenTelemetry のアノテーションと API を使用して [CalendarService.getDate()][8] メソッドをインスツルメントします: 
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### オブザーバビリティデータを関連付ける {#correlate-observability-data}

[統合サービスタグ付け][9]により、Datadog 内のオブザーバビリティデータが関連付けられるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。

コンテナ化された環境では、OpenTelemetry リソース属性の環境変数を使用して `env`、`service`、および `version` を設定します。Agent のコレクターはこのタグ付け設定を検出し、コンテナから収集するデータに適用します。

上記のデプロイメントマニフェスト内の `OTEL_SERVICE_NAME` および `OTEL_RESOURCE_ATTRIBUTES` 環境変数は、統合サービスタグ付けを設定します。

### アプリケーションを実行する {#run-the-application}

更新されたデプロイメントマニフェストを適用します: 

```shell
kubectl apply -f deployment.yaml
```

更新されたポッドが実行された後、メトリクス、トレース、およびログに対して統合サービスタグ付けが完全に有効になります。

### デプロイメントを検証する {#validate-the-deployment}

1. ポッド内のすべてのコンテナが実行されていることを確認します: 

   ```shell
   kubectl get pods -l app=<SERVICE>

Use Datadog to explore the observability data for your application.

### ログ{#logs}

ログを表示して、アプリケーションおよびシステムの動作を監視し、トラブルシューティングを行います。

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="[Log Explorer](ログエクスプローラー) でログを表示します。" style="width:100%;" >}}

### トレース{#traces}

トレースとスパンを表示し、同じトレースに関連付けられたインフラストラクチャメトリクスとともに、アプリケーションが処理したリクエストの状態とパフォーマンスを確認します。

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="[Trace Explorer](トレースエクスプローラー) でトレースを表示します。" style="width:100%;" >}}

### ランタイムメトリクス{#runtime-metrics}

アプリケーションのランタイム (JVM) メトリクスを監視します。

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="[JVM Metrics](JVM メトリクス) ダッシュボードで JVM メトリクスを表示します。" style="width:100%;" >}}

### コレクターのヘルスメトリクス{#collector-health-metrics}

Agent のコレクターのメトリクスを表示して、コレクターの健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="[OTel](OTel) ダッシュボードでコレクターのヘルスメトリクスを表示します。" style="width:100%;" >}}

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/eks/latest/userguide/fargate-profile.html
[4]: https://kubernetes.io/docs/tasks/tools/#kubectl
[5]: /ja/getting_started/site
[6]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[7]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[8]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[9]: /ja/getting_started/tagging/unified_service_tagging