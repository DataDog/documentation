---
aliases:
- /ja/tracing/setup_overview/open_standards/otlp_ingest_in_the_agent/
- /ja/tracing/trace_collection/open_standards/otlp_ingest_in_the_agent/
- /ja/opentelemetry/otlp_ingest_in_the_agent/
- /ja/opentelemetry/interoperability/otlp_ingest_in_the_agent/
description: OpenTelemetry でインスツルメントされたアプリケーションから、Datadog Agent の OTLP エンドポイントに OTLP
  データを送信します。
further_reading:
- link: /metrics/open_telemetry/otlp_metric_types
  tag: ドキュメント
  text: OTLP メトリクスのタイプ
- link: /opentelemetry/runtime_metrics/
  tag: ドキュメント
  text: OpenTelemetry ランタイムメトリクス
- link: https://www.datadoghq.com/architecture/datadog-agent-otlp-receiver-in-kubernetes/
  tag: アーキテクチャセンター
  text: Kubernetes における Datadog Agent OTLP レシーバー
title: Datadog Agent の OTLP エンドポイントをセットアップする
---
Datadog Agent の OTLP エンドポイントは、[OpenTelemetry SDK][1] でインスツルメントされたアプリケーションから Datadog Agent にテレメトリデータを直接送信する方法です。これは Datadog Agent のコア機能の一部であるため、別のコレクターを実行する必要はありません。バージョン 6.32.0 および 7.32.0 以降、Datadog Agent は gRPC または HTTP 経由で OTLP トレースおよび [OTLP メトリクス][2] を取り込むことができます。バージョン 6.48.0 および 7.48.0 以降、Datadog Agent は gRPC または HTTP 経由で OTLP ログを取り込むことができます。

Datadog Agent の OTLP エンドポイントを使用すると、Datadog Agent のオブザーバビリティ機能を利用できます。App and API Protection、Continuous Profiler、Ingestion Rules など、一部の Datadog 製品は、アップストリームの OpenTelemetry SDK でインスツルメントされたアプリケーションからのデータをサポートしていません。[OpenTelemetry ランタイムメトリクスは一部の言語でサポートされています][10]。

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="OpenTelemetry SDK でインスツルメントされたアプリケーションは、OTLP を Datadog Agent の OTLP エンドポイントに送信します。Datadog Agent はそれを Datadog に送信します。" style="width:100%;" >}}

## 初期設定 {#initial-setup}

開始するには、まず OpenTelemetry SDK を使用して[アプリケーションをインスツルメント][3]します。次に、OTLP 形式のテレメトリデータを Datadog Agent にエクスポートします。この設定方法は、以下のページで説明されているように、サービスがデプロイされているインフラストラクチャの種類によって異なります。最新の OTLP バージョンとの互換性を目指していますが、Datadog Agent の OTLP エンドポイントはすべての OTLP バージョンと互換性があるわけではありません。Datadog Agent と互換性のある OTLP のバージョンは、OpenTelemetry Collector の OTLP レシーバーでもサポートされているバージョンです。サポートされている正確なバージョンを確認するには、Datadog Agent の `go.mod` ファイルで `go.opentelemetry.io/collector` のバージョンを確認します。

OpenTelemetry インスツルメンテーションのドキュメントを読み、インスツルメンテーションの送信先を Datadog Agent に設定する方法を確認します。以下で説明する `receiver` セクションは、[OpenTelemetry Collector OTLP レシーバー構成スキーマ][5]に従っています。

<div class="alert alert-warning">サポートされている構成では、OpenTelemetry データを生成するすべてのホストに、データを取り込む Datadog Agent をデプロイします。あるホストで実行されているコレクターやインスツルメントされたアプリから、別のホスト上の Datadog Agent に OpenTelemetry テレメトリを送信することはできません。ただし、Datadog Agent がコレクターまたは SDK でインスツルメントされたアプリと同じホスト上にある場合は、複数のパイプラインをセットアップできます。</div>

Datadog Agent による OTLP インジェストのホスト名に関する推奨事項については、[ホスト名とタグ付け][11]を参照します。

## Datadog Agent の OTLP エンドポイントを有効にする {#enabling-otlp-ingestion-on-the-datadog-agent}

{{< tabs >}}
{{% tab "ホスト" %}}

OTLP インジェストはデフォルトでオフになっており、`datadog.yaml` ファイルの構成を更新するか環境変数を設定することでオンにできます。以下の `datadog.yaml` 構成により、デフォルトポートでエンドポイントが有効になります。有効にすると、メトリクスとトレースのインジェストがデフォルトでオンになります。予期しないログの課金を防ぐため、ログのインジェストはデフォルトで無効になっています。

{{% otel-endpoint-note %}}

gRPC の場合、デフォルトポートは 4317: 

```yaml
otlp_config:
  receiver:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
  logs:
    enabled: false
```
HTTP の場合、デフォルトポートは 4318: 

```yaml
otlp_config:
  receiver:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
  logs:
    enabled: false
```

あるいは、環境変数でポートを指定してエンドポイントを構成することもできます: 

- gRPC の場合 (`localhost:4317`): `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT`
- HTTP の場合 (`localhost:4318`): `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT`

これらは、コア Agent とトレース Agent の両方の Datadog Agent プロセスに渡す必要があります。コンテナ化された環境で実行している場合は、`localhost` の代わりに `0.0.0.0` を使用して、サーバーがローカル以外のインターフェースでも利用できるようにします。

この機能には gRPC または HTTP のいずれかを設定します。[両方の設定を示すサンプルアプリケーション][1]はこちらです。

[1]: https://gist.github.com/gbbr/4a54dd02d34ad05e694952e0a02e1c67
{{% /tab %}}
{{% tab "Docker" %}}

1. 基本的なインストールは、[Datadog Docker Agent のセットアップ][1]に従って行います。

2. Datadog Agent コンテナで、以下のエンドポイント環境変数を設定し、対応するポートを公開します: 
   - gRPC の場合: `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT` を `0.0.0.0:4317` に設定し、ポート `4317` を公開します。
   - HTTP の場合: `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT` を `0.0.0.0:4318` に設定し、ポート `4318` を公開します。

<div class="alert alert-danger">
<strong>既知の問題</strong>: Datadog Agent バージョン 7.61.0 以降、Docker 環境で OTLP インジェストパイプラインが起動できず、以下のエラーが表示される場合があります: <code>Error running the OTLP ingest pipeline: failed to register process metrics: process does not exist</code>.<br><br>
影響を受けるバージョンを使用している場合は、以下の回避策のいずれかを使用できます: <br><br>
1. 環境変数を設定する <code>HOST_PROC</code> に <code>/proc</code> Datadog Agent の Docker コンテナ内で設定します。<br>
2. 削除する <code>/proc/:/host/proc/:ro</code> から <code>volumes</code> Datadog Agent の Docker コンテナ内から削除します。<br>
3. 設定する <code>pid</code> に <code>host</code> Datadog Agent の Docker コンテナ内で設定します。<br><br>
これらの設定は、 <code>docker</code> コマンドまたは Docker Compose ファイルを使用して適用できます。</div>

[1]: /ja/agent/docker/
{{% /tab %}}
{{% tab "Datadog Operator" %}}

1.  基本的なインストールは、[Datadog Agent setup for Kubernetes][1]に従って行います。

2.  Operator の `datadog-agent.yaml` マニフェストで、使用するプロトコル (gRPC または HTTP) を有効にします: 

    gRPC の場合: 
    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      # (...)
      features:
        otlp:
          receiver:
            protocols:
              grpc:
                enabled: true
    ```
    
    For HTTP:
    ```yaml
    apiVersion: datadoghq.com/v2alpha1
    kind: DatadogAgent
    metadata:
      name: datadog
    spec:
      # (...)
      features:
        otlp:
          receiver:
            protocols:
              http:
                enabled: true
    ```

{{% k8s-operator-redeploy %}}

これにより、各プロトコルがデフォルトポート (OTLP/gRPC の場合は `4317`、OTLP/HTTP の場合は `4318`) で有効になります。メトリクスとトレースはデフォルトで有効になっています。

[1]: /ja/agent/kubernetes/
{{% /tab %}}
{{% tab "Helm" %}}

1.  基本的なインストールは、[Datadog Agent setup for Kubernetes][1]に従って行います。

2.  Helm の `datadog-values.yaml` ファイルで、使用するプロトコル (gRPC または HTTP) を有効にします: 

    gRPC の場合: 
    ```yaml
    datadog:
      # (...)
      otlp:
        receiver:
          protocols:
            grpc:
              enabled: true
    ```

    For HTTP:
    ```yaml
    datadog:
      # (...)
      otlp:
        receiver:
          protocols:
            http:
              enabled: true
    ```

{{% k8s-helm-redeploy %}}

これにより、各プロトコルがデフォルトポート (OTLP/gRPC の場合は `4317`、OTLP/HTTP の場合は `4318`) で有効になります。メトリクスとトレースはデフォルトで有効になっています。

[1]: /ja/agent/kubernetes/
{{% /tab %}}
{{% tab "手動 (Daemonset)" %}}

1.  基本的なインストールは、[Manual Kubernetes installation guide][1]に従って行います。

2.  `trace-agent` コンテナとコア `agent` コンテナの両方で、以下の環境変数を設定します: 

    gRPC の場合: 
    ```yaml
    name: DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT # enables gRPC receiver on port 4317
    value: "0.0.0.0:4317"
    ```

    For HTTP:
    ```yaml
    name: DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_HTTP_ENDPOINT # enables HTTP receiver on port 4318
    value: "0.0.0.0:4318"
    ```

3. コンテナポート 4317 または 4318 を、コア `agent` コンテナのホストポートにマッピングします: 

    gRPC の場合: 
    ```yaml
    ports:
      - containerPort: 4317
        hostPort: 4317
        name: traceportgrpc
        protocol: TCP
    ```

    For HTTP
    ```yaml
    ports:
      - containerPort: 4318
        hostPort: 4318
        name: traceporthttp
        protocol: TCP
    ```

[1]: /ja/containers/guide/kubernetes_daemonset/
{{% /tab %}}
{{% tab "AWS Lambda" %}}

AWS Lambda と Datadog で OpenTelemetry を使用する際の、以下の項目を含む詳細な手順については: 

- OpenTelemetry を使用した Lambda 関数のインスツルメンテーション
- Datadog SDK 内での OpenTelemetry API サポートの使用
- Datadog Lambda Extension への OpenTelemetry トレースの送信

[AWS Lambda と OpenTelemetry][100] に関するサーバーレスドキュメントを参照します。

[100]: /ja/serverless/aws_lambda/opentelemetry/
{{% /tab %}}
{{< /tabs >}}

### OTLP ログ取り込みの有効化 {#enabling-otlp-logs-ingestion}

予期しない課金を避けるため、OTLP ログの取り込みはデフォルトで無効になっています。これを有効にするには、ログ収集と OTLP ログ取り込みの両方を明示的に有効にする必要があります。

{{< tabs >}}
{{% tab "ホスト" %}}

1. [ホスト用 Datadog Agent ログ収集セットアップ][7]に従って、ログ収集を有効にします: 

   ```yaml
   logs_enabled: true
   ```

2. `otlp_config.logs.enabled` を true に設定します: 

   ```yaml
   otlp_config:
     logs:
       enabled: true
   ```

[7]: /ja/agent/logs/
{{% /tab %}}
{{% tab "Docker" %}}

Datadog Agent コンテナに以下の環境変数を設定します: 

- `DD_LOGS_ENABLED=true`
- `DD_OTLP_CONFIG_LOGS_ENABLED=true`

{{% /tab %}}
{{% tab "Datadog Operator" %}}

使用している `datadog-agent.yaml` ファイル内

```yaml
spec:
  # (...)
  features:
    otlp:
      #(... enable gRPC or HTTP ingestion...)
    logCollection:
      enabled: true
  override:
    nodeAgent:
      containers:
        agent:
          env:
            - name: DD_OTLP_CONFIG_LOGS_ENABLED
              value: "true"
```

{{% k8s-operator-redeploy %}}

{{% /tab %}}
{{% tab "Helm" %}}

使用している `datadog-values.yaml` ファイル内: 

```yaml
datadog:
  # (...)
  otlp:
    #(... enable gRPC or HTTP ingestion...)
    logs:
      enabled: true
  logs:
    enabled: true
```

{{% k8s-helm-redeploy %}}

{{% /tab %}}
{{% tab "手動 (Daemonset)" %}}

コア Datadog Agent コンテナに以下の環境変数を設定します: 

```yaml
- name: DD_LOGS_ENABLED
  value: "true"
- name: DD_OTLP_CONFIG_LOGS_ENABLED
  value: "true"
```

詳細については、[DaemonSet でのログ収集][8]を参照します。

[8]: /ja/containers/guide/kubernetes_daemonset/#log-collection
{{% /tab %}}
{{< /tabs >}}

Datadog Agent でサポートされている他の環境変数や設定は多数あります。概要については、[Datadog Agent 設定ファイル][6]を参照します。

## OpenTelemetry のトレース、メトリクス、ログの Datadog Agent への送信 {#sending-opentelemetry-traces-metrics-and-logs-to-datadog-agent}

Datadog Agent で OTLP 取り込みを有効にした後、OpenTelemetry でインスツルメントされたアプリケーションがテレメトリーデータを Datadog Agent の OTLP エンドポイントにエクスポートするように構成します。`OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数を **アプリケーション**環境に設定し、データを Datadog Agent に送信するようにします。この構成を行わないと、Datadog Agent の OTLP レシーバーが有効になっていても、アプリケーションは Datadog Agent にテレメトリーデータを送信しません。

{{< tabs >}}
{{% tab "ホスト" %}}
アプリケーションの環境で `OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数を設定します: 

gRPC の場合: 

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4317"
```

HTTP の場合: 

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
```
{{% /tab %}}

{{% tab "Docker" %}}
1. アプリケーションコンテナで、`OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数を設定して Datadog Agent コンテナを指すようにします。例: 

   ```
   OTEL_EXPORTER_OTLP_ENDPOINT=http://<datadog-agent>:4318
   ```

2. 両方のコンテナは同じブリッジネットワーク内で定義されている必要があります。Docker Compose を使用している場合は、これが自動的に処理されます。そうでない場合は、[Docker アプリケーションのトレース][1]の Docker の例に従って、適切なポートを指定したブリッジネットワークを設定します。

[1]: /ja/agent/docker/apm/#docker-network
{{% /tab %}}

{{% tab "Kubernetes" %}}
アプリケーションのデプロイメントファイルで、OpenTelemetry クライアントがトレースを送信するエンドポイントを `OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数で設定します。

gRPC の場合: 

```yaml
env:
 - name: HOST_IP
   valueFrom:
     fieldRef:
       fieldPath: status.hostIP
 - name: OTEL_EXPORTER_OTLP_ENDPOINT
   value: "http://$(HOST_IP):4317" # sends to gRPC receiver on port 4317
```

HTTP の場合: 

```yaml
env:
 - name: HOST_IP
   valueFrom:
     fieldRef:
       fieldPath: status.hostIP
 - name: OTEL_EXPORTER_OTLP_ENDPOINT
   value: "http://$(HOST_IP):4318" # sends to HTTP receiver on port 4318
```
**注**: カスタムメトリクスのコンテナタグを充実させるには、OTLP メトリクスが生成されるアプリケーションコード内で適切なリソース属性を設定します。例えば、コンテナ[リソース検出器][1]を使用して `container.id` リソース属性を設定します。

[1]: https://opentelemetry.io/docs/concepts/resources/#resource-detectors
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">トレース送信用のエンドポイントを設定する際は、使用する OTLP ライブラリが必要とする正しいパスを指定してください。一部のライブラリでは、トレースの送信先として <code>/v1/traces</code> パスが想定されていますが、ルートパスを使用するものもあります <code>/</code>.</div>

## Unix ドメインソケット経由での OTLP の受信 {#receive-otlp-over-a-unix-domain-socket}

Datadog Agent の OTLP エンドポイントは、TCP ポートの代わりに Unix ドメインソケットでリッスンできます。各プロトコルについて、`transport` を `unix` に設定し、`endpoint` をソケットパスに設定します: 

```yaml
otlp_config:
  receiver:
    protocols:
      grpc:
        transport: unix
        endpoint: /var/run/datadog/otlp-grpc.sock
      http:
        transport: unix
        endpoint: /var/run/datadog/otlp-http.sock
```

gRPC の場合は、`DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_TRANSPORT` および `DD_OTLP_CONFIG_RECEIVER_PROTOCOLS_GRPC_ENDPOINT` 環境変数を設定することもできます。

Unix ドメインソケット経由の HTTP には、Datadog Agent v7.76.0 以降が必要です。それより前のバージョンでは、`http` 配下の `transport` キーが拒否され、どのプロトコルでも OTLP エンドポイントが起動しません。

Agent が正常にシャットダウンされずに停止した場合、ソケットファイルが残ることがあり、OTLP エンドポイントは `bind: address already in use` というエラーで起動に失敗します。Agent を再起動する前に、ソケットファイルを削除します。

アプリケーションからソケットファイルにアクセスできる必要があります。コンテナ環境では、ソケットのディレクトリを Agent コンテナとアプリケーションコンテナの両方にマウントします。

ソケットへの接続には、ソケットファイルに対する書き込み権限が必要です。Agent はプロセスのデフォルトのファイル権限でソケットを作成するため、通常は Agent のユーザーのみが書き込み可能です。アプリケーションを同じユーザーとして実行するか、ソケットの権限を変更します。

OpenTelemetry SDK の OTLP エクスポーターを構成して、ソケットに接続します。Unix ドメインソケットのサポートは SDK とエクスポーターに依存するため、お使いの SDK のエクスポーターのドキュメントを確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/instrumentation/
[2]: /ja/metrics/open_telemetry/otlp_metric_types/
[3]: https://opentelemetry.io/docs/concepts/instrumenting/
[4]: https://github.com/DataDog/datadog-agent/blob/main/CHANGELOG.rst
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/receiver/otlpreceiver/config.md
[6]: /ja/agent/configuration/agent-configuration-files/
[10]: /ja/opentelemetry/runtime_metrics/
[11]: /ja/opentelemetry/config/hostname_tagging/#otlp-ingestion-by-the-datadog-agent