---
algolia:
  tags:
  - opentelemetry
  - open telemetry
  - otel
  - opentelemetry demo
aliases:
- /ja/opentelemetry/getting_started/otel_demo_to_datadog/
- /ja/opentelemetry/otel_demo_to_datadog
further_reading:
- link: /internal_developer_portal/catalog/
  tag: ドキュメント
  text: カタログ
- link: /tracing/trace_explorer/
  tag: ドキュメント
  text: トレースエクスプローラー
- link: /tracing/trace_explorer/trace_queries/
  tag: ドキュメント
  text: トレースクエリ
- link: /error_tracking/
  tag: ドキュメント
  text: エラー追跡
title: OpenTelemetry Demo から Datadog へのデータ送信
---
## 概要 {#overview}

<div class="alert alert-info">このチュートリアルでは、Datadog Exporter と Datadog Connector を使用します。新しい Collector 構成には、<a href="/opentelemetry/setup/collector_exporter/">OpenTelemetry Collector のセットアップ</a>で説明する OTLP パイプラインを Datadog は推奨します。</div>

[OpenTelemetry Demo][1] は、OpenTelemetry (OTel) の
インストルメンテーションとオブザーバビリティ機能を実証するために、コミュニティによって開発されたマイクロサービスのデモアプリケーションです。これは、HTTP と gRPC を介して相互に通信する複数のマイクロサービスで構成された EC サイトです。すべてのサービスに OpenTelemetry による計装が施されており、トレース、メトリクス、ログが生成されます。

このページでは、OpenTelemetry Demo をデプロイし、そのデータを Datadog に送信するために必要な手順を説明します。

## 前提条件 {#prerequisites}

このガイドを完了するには、以下が用意されていることを確認してください。

1. まだアカウントをお持ちでない場合は、[Datadog アカウントを作成][2]します。
2. [Datadog API キー][3]を確認するか、作成します。
3. アプリケーション用に 6 GB の空き RAM。

Docker または Kubernetes (Helm を使用) でデモをデプロイできます。使用するデプロイ方法を選び、必要なツールがインストールされていることを確認します。

{{< tabs >}}
{{% tab "Docker" %}}

- Docker
- Docker Compose v2.0.0+
- Make (任意)

{{% /tab %}}

{{% tab "Kubernetes" %}}

- Kubernetes 1.24+
- Helm 3.9+
- kubectl が接続できるように構成された、稼働中の Kubernetes クラスター

{{% /tab %}}
{{< /tabs >}}

## デモの構成とデプロイ {#configuring-and-deploying-the-demo}

### リポジトリのクローン作成 {#cloning-the-repository}

`opentelemetry-demo`リポジトリをデバイスにクローンします:

```shell
git clone https://github.com/open-telemetry/opentelemetry-demo.git
```

### OpenTelemetry Collector の構成 {#configuring-the-opentelemetry-collector}

デモのテレメトリデータを Datadog に送信するには、OpenTelemetry Collector の構成に以下のコンポーネントを追加する必要があります。

- `Resource Processor`は `optional`ですが、Datadog が `env`タグにマッピングする `deployment.environment.name`リソース属性を設定するために推奨されるコンポーネントです。
- `Datadog Connector`は、Datadog APM トレースメトリクスの計算を担当します。
- `Datadog Exporter`は、トレース、メトリクス、ログを Datadog にエクスポートします。
- `Datadog Extension`は `optional`コンポーネントであり、インフラストラクチャ監視で OpenTelemetry Collector の構成を表示できるようにします。(詳しくは [Datadog Extension][13] を参照してください)。

これらのコンポーネントを構成するには、以下の手順を実行します。

{{< tabs >}}
{{% tab "Docker" %}}

1. デモ用リポジトリを開きます。ルートフォルダーに`docker-compose.override.yml`という名前のファイルを作成します。

2. 作成したファイルを開きます。次の内容を貼り付け、[Datadog site][7] と [Datadog API key][8] の環境変数を設定します。

    ```yaml
    services:
      otel-collector:
        command:
          - "--config=/etc/otelcol-config.yml"
          - "--config=/etc/otelcol-config-extras.yml"
          - "--feature-gates=datadog.EnableOperationAndResourceNameV2"
        environment:
          - DD_SITE_PARAMETER=<Your API Site>
          - DD_API_KEY=<Your API Key>
    ```

3. OpenTelemetry Collector を構成するには、`src/otel-collector/otelcol-config-extras.yml`を開き、ファイルに以下を追加します。

    ```yaml
    extensions:
      datadog/extension:
        api:
          site: ${env:DD_SITE_PARAMETER}
          key: ${env:DD_API_KEY}
        http:
          endpoint: "localhost:9875"
          path: "/metadata"

    exporters:
      datadog:
        traces:
          compute_stats_by_span_kind: true
          trace_buffer: 500
        api:
          site: ${env:DD_SITE_PARAMETER}
          key: ${env:DD_API_KEY}
        sending_queue:
          batch:
            min_size: 10
            max_size: 100
            flush_timeout: 10s

    processors:
      resource:
        attributes:
          - key: deployment.environment.name
            value: "otel"
            action: upsert

    connectors:
      datadog/connector:
        traces:
          compute_stats_by_span_kind: true

    service:
      extensions: [datadog/extension]
      pipelines:
        traces:
          receivers: [otlp]
          processors: [resourcedetection, memory_limiter, resource, transform/sanitize_spans]
          exporters: [otlp_grpc/jaeger, debug, spanmetrics, datadog, datadog/connector]
        metrics:
          receivers: [datadog/connector, docker_stats, httpcheck/frontend-proxy, hostmetrics, nginx, otlp, postgresql, redis, spanmetrics]
          processors: [resourcedetection, memory_limiter, resource]
          exporters: [otlp_http/prometheus, debug, datadog]
        logs:
          receivers: [otlp]
          processors: [resourcedetection, memory_limiter, resource]
          exporters: [opensearch, debug, datadog]
    ```

    By default, the collector in the demo application merges the configuration from two files:

    - `src/otel-collector/otelcol-config.yml`: contains the default configuration for the collector.
    - `src/otel-collector/otelcol-config-extras.yml`: used to add extra configuration to the collector.

    <div class="alert alert-info">
    YAML の値をマージすると、オブジェクトはマージされ、配列は置き換えられます。
    そのため、実際に設定されているよりも多くのコンポーネントがパイプラインで指定されています。
    前の設定は、メインの <code>otelcol-config</code> ファイルで設定された値を置き換えません。
    </div>

[7]: /ja/getting_started/site/
[8]: https://app.datadoghq.com/organization-settings/api-keys/

{{% /tab %}}

{{% tab "Kubernetes" %}}

1. Datadog Site と API Key のシークレットを保存するために、`dd-secrets`という名前のシークレットを作成します。

    ```shell
    kubectl create secret generic dd-secrets --from-literal="DD_SITE_PARAMETER=<Your API Site>" --from-literal="DD_API_KEY=<Your API Key>"
    ```

2. OpenTelemetry Demo を管理およびデプロイするために、OpenTelemetry の [Helm chart][4] をリポジトリに追加します。

    ```shell
    helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
    ```

3. 次の内容で`my-values-file.yml`という名前のファイルを作成します。

    ```yaml
    opentelemetry-collector:
      extraEnvsFrom:
        - secretRef:
            name: dd-secrets
      config:
        extensions:
          datadog/extension:
            api:
              site: ${env:DD_SITE_PARAMETER}
              key: ${env:DD_API_KEY}
            http:
              endpoint: "localhost:9875"
              path: "/metadata"
        exporters:
          datadog:
            traces:
              compute_stats_by_span_kind: true
              trace_buffer: 500
            hostname: "otelcol-helm"
            api:
              site: ${env:DD_SITE_PARAMETER}
              key: ${env:DD_API_KEY}
            sending_queue:
              batch:
                min_size: 10
                max_size: 100
                flush_timeout: 10s

        processors:
          resource:
            attributes:
              - key: deployment.environment.name
                value: "otel"
                action: upsert

        connectors:
          datadog/connector:
            traces:
              compute_stats_by_span_kind: true

        service:
          extensions: [health_check, datadog/extension]
          pipelines:
            traces:
              processors: [memory_limiter, resource, resourcedetection, transform]
              exporters: [otlp/jaeger, debug, spanmetrics, datadog, datadog/connector]
            metrics:
              receivers: [datadog/connector, otlp, spanmetrics]
              processors: [memory_limiter, resource, resourcedetection, transform]
              exporters: [otlphttp/prometheus, debug, datadog]
            logs:
              processors: [memory_limiter, resource, resourcedetection, transform]
              exporters: [opensearch, debug, datadog]
    ```

    <div class="alert alert-info">
    YAML の値をマージすると、オブジェクトはマージされ、配列は置き換えられます。
    そのため、実際に設定されているよりも多くのコンポーネントがパイプラインで指定されています。
    前の設定は、メインの <code>otelcol-config</code> ファイルで設定された値を置き換えません。
    </div>

[4]: https://opentelemetry.io/docs/demo/kubernetes-deployment/

{{% /tab %}}
{{< /tabs >}}

### デモの実行 {#running-the-demo}

{{< tabs >}}
{{% tab "Docker" %}}

make がインストールされている場合は、次のコマンドでデモを開始できます。

```shell
make start
```

`make`がインストールされていない場合は、`docker compose`コマンドを直接使用できます。

```shell
docker compose --env-file .env --env-file .env.override up --force-recreate --remove-orphans --detach
```

{{% /tab %}}

{{% tab "Kubernetes" %}}

Helm を使用して Kubernetes 上にデモアプリケーションをデプロイするには、次のコマンドを実行します。

```shell
helm install my-otel-demo open-telemetry/opentelemetry-demo --values my-values-file.yml
```

{{% /tab %}}
{{< /tabs >}}

## アプリケーションの操作 {#navigating-the-application}

Astronomy Shop の Web UI にアクセスし、アプリケーションを探索して、テレメトリデータがどのように生成されるかを確認できます。

{{< tabs >}}
{{% tab "Docker" %}}

<http://localhost:8080>に移動します。

{{% /tab %}}

{{% tab "Kubernetes" %}}

1. ローカルクラスターを実行している場合は、フロントエンドプロキシのポートフォワーディングを行う必要があります。

   ```shell
   kubectl port-forward svc/my-otel-demo-frontendproxy 8080:8080
   ```

2. <http://localhost:8080>へ移動します。

{{% /tab %}}
{{< /tabs >}}

## テレメトリデータの相関 {#telemetry-data-correlation}

デモのすべてのサービスで使用されているインストルメンテーションの手順は、
OpenTelemetry の公式ドキュメントで確認できます。

各サービスが実装された言語と、そのドキュメントは、
[言語機能リファレンステーブル][10]で確認できます。

## Datadog での OpenTelemetry データの調査 {#exploring-opentelemetry-data-in-datadog}

OTel Demo が実行されている間、組み込みの負荷生成ツールがアプリケーションのトラフィックをシミュレートします。
数秒後、Datadog にデータが届くことを確認できます。

### カタログ{#catalog}

OTel Demo に含まれるすべてのサービスを表示します。

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}}][11]へ移動します。

{{< img src="/getting_started/opentelemetry/otel_demo/software_catalog.png" alt="OpenTelemetry Demo アプリケーションのサービス一覧を表示するカタログページ" style="width:90%;" >}}

2. {{< ui >}}Map{{< /ui >}}を選択して、サービスがどのように接続されているかを確認します。{{< ui >}}Map layout{{< /ui >}}を{{< ui >}}Cluster{{< /ui >}}または{{< ui >}}Flow{{< /ui >}}に変更して、異なるモードでマップを表示します。

{{< img src="/getting_started/opentelemetry/otel_demo/software_catalog_flow.png" alt="すべてのサービスが接続されたサービスマップフローを表示します" style="width:90%;" >}}

3. {{< ui >}}Catalog{{< /ui >}}ビューを選択し、サービスを選択してサイドパネルでパフォーマンスの概要を表示します。

{{< img src="/getting_started/opentelemetry/otel_demo/software_catalog_service.png" alt="特定のサービスのパフォーマンスの概要とセットアップガイダンスを表示します" style="width:90%;" >}}

### Trace Explorer {#trace-explorer}

OTel Demo から受信したトレースを調査します。

1. {{< ui >}}Performance{{< /ui >}} > {{< ui >}}Setup Guidance{{< /ui >}}から {{< ui >}}View Traces{{< /ui >}}をクリックすると、選択したサービスをフィルターとして適用した [Trace Explorer](トレースエクスプローラー) が開きます。

{{< img src="/getting_started/opentelemetry/otel_demo/traces_view.png" alt="checkout サービスのすべてのインデックス済みスパンを表示するトレースビュー" style="width:90%;" >}}

2. インデックス済みスパンを選択して、このトランザクションのトレースの全詳細を表示します。

{{< img src="/getting_started/opentelemetry/otel_demo/trace_waterfall.png" alt="その特定のトランザクションに属するすべてのスパンを表示するトレースビュー" style="width:90%;" >}}

3. タブを切り替えて、追加の詳細を確認します。
   - ホストメトリクスを報告するサービスのインフラストラクチャメトリクス。
   - すでに実装されているサービスのランタイムメトリクス。
   - このトレースと相関するログエントリ。
   - このトレースにリンクされたスパンリンク。

### トレースクエリ{#trace-queries}

Datadog では、受信した OpenTelemetry データをフィルタリングし、グループ化できます。たとえば、特定のユーザーによるすべてのトランザクションを検索するには、Trace Queries を使用できます。

OTel Demo は `user.id`をスパンタグとして送信するため、これを使ってユーザーが開始したすべてのトランザクションをフィルタリングできます。

1. サイドパネルの {{< ui >}}Info{{< /ui >}}で、ユーザー ID の行にカーソルを合わせ、{{< ui >}}cog{{< /ui >}}アイコンをクリックし、{{< ui >}}filter by @app.user.id:<user_id>{{< /ui >}}を選択します。

2. 以前のフィルターをすべて削除し、{{< ui >}}@app.user.id{{< /ui >}}だけを適用して、指定したユーザー ID のスパンを含むすべてのトランザクションを表示します。

{{< img src="/getting_started/opentelemetry/otel_demo/trace_query.png" alt="特定の app.user.id を含むすべてのスパンをフィルタリングするトレースクエリ" style="width:90%;" >}}

### エラー追跡 {#error-tracking}

OpenTelemetry Demo には、エラーシナリオをシミュレートするための機能フラグエンジンが含まれています。

1. [http://localhost:8080/feature][12] に移動して、利用可能なシナリオを管理します。詳細については、[OpenTelemetry Demo のドキュメント][5]を参照してください。
2. デモでエラーが発生し始めたら、Datadog で影響を受けているサービスを可視化し、追跡できます。

{{< img src="/getting_started/opentelemetry/otel_demo/error_tracking.png" alt="エラー「PaymentService Fail Feature Flag Enabled」が表示されたエラー追跡ビュー" style="width:90%;" >}}

### OpenTelemetry Collector の設定 {#opentelemetry-collector-configuration}

Datadog Extension を使用すると、以下のいずれかのページで Datadog 内の OpenTelemetry Collector の設定を表示できます。

- [[Infrastructure List](インフラストラクチャリスト)][14]。
- [[Resource Catalog](リソースカタログ)][15]。

Collector が実行されているホスト名を選択すると、その完全な設定を可視化できます。

{{< img src="/getting_started/opentelemetry/otel_demo/collector_full_config.png" alt="Datadog 内でレンダリングされた OpenTelemetry Collector の設定" style="width:90%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-demo
[2]: https://www.datadoghq.com/free-datadog-trial/
[3]: https://app.datadoghq.com/organization-settings/api-keys/
[5]: https://opentelemetry.io/docs/demo/feature-flags/
[10]: https://opentelemetry.io/docs/demo/#language-feature-reference
[11]: https://app.datadoghq.com/services
[12]: http://localhost:8080/feature
[13]: /ja/opentelemetry/integrations/datadog_extension/
[14]: https://app.datadoghq.com/infrastructure
[15]: https://app.datadoghq.com/infrastructure/catalog