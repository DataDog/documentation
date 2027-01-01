---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
- link: /opentelemetry/integrations/opamp_extension/
  tag: ドキュメント
  text: OpAMP Extension
- link: /infrastructure/list/
  tag: ドキュメント
  text: Infrastructure List
- link: /infrastructure/resource_catalog/
  tag: ドキュメント
  text: Resource Catalog
title: Datadog Extension
---
## 概要 {#overview}

OpenTelemetry Collector Contrib [modules v0.129.0][4] 以降では、Datadog Extension が OpenTelemetry Collector の [contrib ディストリビューション][5] に含まれています。また、OpenTelemetry Collector の [カスタムビルド][6] でも利用できます。[DDOT Collector][8] では、この拡張機能は自動的に有効になります。

Datadog Extension を使用すると、[Fleet Automation][7]、[Infrastructure List][2]、[Resource Catalog][3] を通じて、OpenTelemetry Collector の構成とビルド情報を Datadog で直接確認できます。この拡張機能は、推奨される OTLP HTTP エクスポーター設定および Datadog Exporter と連携します。

Datadog Extension は、アップストリームの Collector を Fleet Automation に接続するための推奨方法です。代替手段として、[OpAMP Extension][11] を使用できます。

{{< img src="/agent/fleet_automation/fleet-automation-pipeline-view.png" alt="Fleet Automation の Pipeline Visualization による OTel Collector の構成表示" style="width:100%;" >}}

## 主な機能 {#key-features}

- **Collector の構成の可視化**: インフラストラクチャ内の任意の OTel Collector の構成全体を表示します。
- **ビルド情報**: Collector のバージョン、ビルドの詳細、コンポーネント情報を確認します。
- **ローカル検査エンドポイント**: ローカルでのデバッグと構成の検証に HTTP エンドポイントを使用します。
- **フリート管理**: Datadog UI から OpenTelemetry Collector のフリートを監視・管理します。

## セットアップ {#setup}

<div class="alert alert-danger"><a href="/opentelemetry/setup/ddot_collector/">DDOT Collector</a> を使用する場合は、Datadog Extension を手動で設定<strong>しない</strong>でください。すべての DDOT Collector バージョンで自動的に有効になります。</div>

### 1. Collector の設定に Datadog Extension を追加する {#1-add-the-datadog-extension-to-your-collector-configuration}

OpenTelemetry Collector の設定ファイルで Datadog Extension を設定します: 

```yaml
extensions:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    # hostname: "my-collector-host"  # Optional: must match the hostname in exported telemetry

service:
  extensions: [datadog]
```

### 2. アクティブなテレメトリパイプラインを設定する {#2-configure-an-active-telemetry-pipeline}

少なくとも 1 つのアクティブなテレメトリパイプラインを設定し、そのデータを Datadog にエクスポートします。推奨設定には、[OTLP HTTP エクスポーターのセットアップ][9] を使用します。

この拡張機能は、Collector とホストのメタデータを使用して、報告された構成を Datadog 内の対応するホストに関連付けます。

### 3. (オプション) カスタムリソース属性を追加する {#3-optional-add-custom-resource-attributes}

Datadog Extension は、Collector の内部テレメトリからリソース属性を自動的に収集し、Datadog に送信するメタデータペイロードに含めます。デプロイ環境、チーム、Kubernetes クラスター名などのカスタム属性を付与するには、`service.telemetry.resource` の下に設定します: 

```yaml
service:
  telemetry:
    resource:
      deployment.environment.name: production
      team.name: platform
      k8s.cluster.name: prod-us-east1-cluster-a
```

Collector は、`service.name`、`service.version`、`service.instance.id` (ランダムに生成された UUID) を内部テレメトリに自動的に付与します。これらを手動で設定する必要はありません。

### 4. Collector の内部テレメトリを有効にする {#4-enable-the-collectors-internal-telemetry}

Datadog Extension を実行するすべての Collector で、Collector の内部メトリクスを Datadog に送信します。Fleet Automation はこれらを使用して Collector の稼働状態を表示し、[Pipeline](パイプライン) ビューと [Topology](トポロジー) ビューの [**Show traffic**](トラフィックを表示) トグルを機能させます。セットアップについては、[Collector Health Metrics][10] を参照します。

### 5. (オプション) ゲートウェイのトポロジーを設定する {#5-optional-configure-gateway-topology}

Datadog に到達する前に 1 つ以上のゲートウェイ Collector を介してテレメトリを転送する OpenTelemetry Collector のゲートウェイ構成では、Datadog Extension がトポロジーを公開し、[Fleet Automation][7] に接続されたパイプライングラフとして表示できます: 

{{< img src="opentelemetry/integrations/datadog_extension_gateway_topology.png" alt="DaemonSet Collector が 2 層のゲートウェイ Collector を経由して Datadog にテレメトリを転送する様子を示す Fleet Automation のゲートウェイトポロジービュー" style="width:100%;" >}}

このビューを有効にするには、パイプライン内の各 Collector を次のように設定します: 

- エージェントまたは DaemonSet Collector の場合は `deployment_type` を `daemonset` に、ゲートウェイ Collector の場合は `gateway` に設定します。
- 下流のゲートウェイに転送する Collector で `gateway_destination` を設定します。値には、受信側ゲートウェイの Kubernetes Service を `<namespace>/<service>` 形式で指定します。
- ゲートウェイ Collector で `gateway_service` を設定します。値は、ゲートウェイPodへのアクセスを提供するKubernetes Serviceです。
- 多層パイプラインの **中間** ゲートウェイでは、**両方**の `gateway_service` (自身のサービス) と `gateway_destination` (次のゲートウェイ) を設定します。
- パイプライン内のすべての Collector で `k8s.cluster.name` を `service.telemetry.resource` の下に設定します。これは **必須**であり、`gateway_service` および `gateway_destination` とともに、Fleet Automation がパイプライングラフの再構築に使用する結合キーを形成します。
- パイプライン内のすべての Collector で [内部テレメトリ](#4-enable-the-collectors-internal-telemetry)を有効にします。この拡張機能は、[**Show traffic**] トグルを使用して、グラフの各エッジにおけるログ、メトリクス、トレースの量を表示します。

以下の例では、ノードローカルの DaemonSet がゲートウェイ Deployment に転送し、ゲートウェイ Deployment が Datadog Exporter を使用して Datadog に送信する、一般的な 2 層構成を扱います。

各 Collector は、`service.telemetry.metrics` を介して Prometheus のプルエンドポイントで自身のヘルスメトリクスを公開し、`prometheus/internal` レシーバーでそのエンドポイントをスクレイピングし、結果をアプリケーションテレメトリと同じメトリクスパイプラインに送ります。これにより、トポロジービューの各ノードとエッジに情報が表示されます。

#### DaemonSet Collector {#daemonset-collector}

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
  prometheus/internal:
    config:
      scrape_configs:
        - job_name: otelcol-internal
          scrape_interval: 10s
          static_configs:
            - targets: ['localhost:8888']

exporters:
  otlp:
    endpoint: otelcol-gateway.monitoring.svc.cluster.local:4317
    tls:
      insecure: true

extensions:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    deployment_type: daemonset
    gateway_destination: monitoring/otelcol-gateway

service:
  telemetry:
    metrics:
      level: normal
      readers:
        - pull:
            exporter:
              prometheus:
                host: 0.0.0.0
                port: 8888
                without_type_suffix: true
                without_units: true
    resource:
      k8s.cluster.name: my-cluster
      k8s.node.name: ${env:K8S_NODE_NAME}
      k8s.pod.name: ${env:K8S_POD_NAME}
  extensions: [datadog]
  pipelines:
    metrics:
      receivers: [otlp, prometheus/internal]
      exporters: [otlp]
    traces:
      receivers: [otlp]
      exporters: [otlp]
    logs:
      receivers: [otlp]
      exporters: [otlp]
```

DaemonSet の `metrics` パイプラインには `prometheus/internal` が含まれるため、Collector 自身のヘルスメトリクスはアプリケーションテレメトリとともに OTLP 経由でゲートウェイに送信され、ゲートウェイの Datadog Exporter を通じて Datadog に到達します。

#### ゲートウェイ Collector {#gateway-collector}

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
  prometheus/internal:
    config:
      scrape_configs:
        - job_name: otelcol-internal
          scrape_interval: 10s
          static_configs:
            - targets: ['localhost:8888']

exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    metrics:
      resource_attributes_as_tags: true
    sending_queue:
      batch:
        flush_timeout: 10s

extensions:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    deployment_type: gateway
    gateway_service: monitoring/otelcol-gateway

service:
  telemetry:
    metrics:
      level: normal
      readers:
        - pull:
            exporter:
              prometheus:
                host: 0.0.0.0
                port: 8888
                without_type_suffix: true
                without_units: true
    resource:
      k8s.cluster.name: my-cluster
      k8s.node.name: ${env:K8S_NODE_NAME}
      k8s.pod.name: ${env:K8S_POD_NAME}
  extensions: [datadog]
  pipelines:
    metrics:
      receivers: [otlp, prometheus/internal]
      exporters: [datadog]
    traces:
      receivers: [otlp]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      exporters: [datadog]
```

ゲートウェイの `metrics` パイプラインは、DaemonSet から OTLP 経由で転送されたテレメトリと、`prometheus/internal` から取得した自身の内部メトリクスを受け取り、すべて Datadog にエクスポートします。

#### 多層ゲートウェイパイプライン {#multi-layer-gateway-pipelines}

ゲートウェイ層が複数あるパイプラインでは、中間層で `gateway_service` と `gateway_destination` の両方を設定します。例えば、DaemonSet と Layer-1 ゲートウェイの間に Layer-2 ゲートウェイがある 3 層トポロジーでは、Layer-2 ゲートウェイの拡張機能を次のように設定します: 

```yaml
extensions:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    deployment_type: gateway
    gateway_service: monitoring/otelcol-gateway-l2
    gateway_destination: monitoring/otelcol-gateway-l1
```

DaemonSet は `monitoring/otelcol-gateway-l2` に転送し、Layer-2 ゲートウェイは `monitoring/otelcol-gateway-l1` に転送し、Layer-1 ゲートウェイは Datadog に送信します。各 Collector は同じ `k8s.cluster.name` を報告します。

## 構成オプション {#configuration-options}

| パラメータ | 説明 | デフォルト |
|-----------|-------------|---------|
| `api.key` | Datadog API キー (必須)。| - |
| `api.site` | Datadog サイト (例: `us5.datadoghq.com`)。| `datadoghq.com` |
| `api.fail_on_invalid_key` | API キーが無効な場合は起動時に終了します。| `true` |
| `hostname` | Collector のカスタムホスト名。| 自動検出 |
| `http.endpoint` | ローカル HTTP サーバーエンドポイント。| `localhost:9875` |
| `http.path` | メタデータ用の HTTP サーバーパス。| `/metadata` |
| `deployment_type` | Collector のデプロイ方法を識別します。この値は [Fleet Automation][7] に表示され、[ゲートウェイトポロジー](#5-optional-configure-gateway-topology)に必要です。次のいずれか: `gateway`、`daemonset`、または `unknown`。デフォルトの `unknown` は、デプロイタイプが設定されていないことを意味します。| `unknown` |
| `installation_method` | Collector のインストール方法。次のいずれか: `kubernetes`、`bare-metal`、`docker`、`ecs-fargate`、`eks-fargate`、または未設定。Collector v0.148.0 以降で利用可能です。| unset |
| `gateway_service` | **ゲートウェイ** Collector にのみ設定します。ゲートウェイ Collector の Pod の前段にある Kubernetes Service。形式: `service` または `namespace/service`。Collector v0.150.0 以降で利用可能です。| - |
| `gateway_destination` | テレメトリを下流のゲートウェイに転送するすべての Collector に設定します。この Collector がテレメトリを転送する Kubernetes Service。受信側のゲートウェイ Collector の `gateway_service` と一致する必要があります。形式: `service` または `namespace/service`。Collector v0.150.0 以降で利用可能です。| - |
| `proxy_url` | 送信リクエスト用の HTTP プロキシ URL。| - |
| `timeout` | HTTP リクエストのタイムアウト。| `30s` |
| `tls.insecure_skip_verify` | TLS 証明書の検証をスキップします。 | `false` |

<div class="alert alert-danger">
<strong>ホスト名の照合</strong>: カスタムのホスト名を指定する場合、 <code>hostname</code> Datadog Extension で指定する場合、そのホスト名はエクスポートされたテレメトリ内のホスト名と一致する必要があります。この拡張機能はパイプライン内のアプリケーションテレメトリからホスト名を推測せず、システムやクラウドプロバイダーの API、または手動設定からホスト名を取得します。Datadog Exporter を使用する場合、その <code>hostname</code> 値も一致する必要があります。そうしないと、Datadog がテレメトリを正しいホストに関連付けられず、重複したホストが表示される可能性があります。
</div>

### Datadog Exporter を使用した完全な設定例 {#complete-configuration-example-with-the-datadog-exporter}

以下の例では、Datadog Exporter を使用しています。拡張機能自体には Datadog Exporter は必要ありません。推奨パイプラインでは、[OpenTelemetry Collector のセットアップ][9]にある OTLP HTTP エクスポーターの設定を使用します。

```yaml
extensions:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    hostname: "my-collector-host"
    http:
      endpoint: "localhost:9875"
      path: "/metadata"
    proxy_url: "http://proxy.example.com:8080"
    timeout: 30s
    tls:
      insecure_skip_verify: false

exporters:
  datadog/exporter:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    hostname: "my-collector-host"
    sending_queue:
      batch:
        flush_timeout: 10s

service:
  extensions: [datadog]
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [datadog/exporter]
    metrics:
      receivers: [otlp]
      exporters: [datadog/exporter]
```

## Collector 設定の表示 {#viewing-collector-configuration}

設定が完了すると、OpenTelemetry Collector の設定とビルド情報をさまざまな場所で確認できます。

### Fleet Automation{#fleet-automation}
1. [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Fleet Automation{{< /ui >}}][7] に移動します。
2. Collector ファセットを使用して OTel Collector ホストをフィルタリングし、ホストをクリックします。
3. サイドパネルで [{{< ui >}}Info{{< /ui >}}] タブを選択し、ビルド情報を表示します。
4. [{{< ui >}}Configurations{{< /ui >}}] タブを選択して、OTel Collector 設定の YAML ファイル全体またはパイプラインの可視化を表示します。

{{< img src="/agent/fleet_automation/fleet-automation-yaml-view.png" alt="Fleet Automation での OTel Collector 設定 YAML の表示" style="width:100%;" >}}

### [Infrastructure List (Host List)](インフラストラクチャリスト (ホストリスト)) {#infrastructure-list-host-list}

1. Datadog アカウントで [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Hosts{{< /ui >}}][2] に移動します。
2. OpenTelemetry Collector を実行しているホストをクリックします (**注**: `field:apps:otel` でフィルタリングすると、Collector インスタンスだけが表示されます)。
3. ホスト詳細パネルで [{{< ui >}}OTel Collector{{< /ui >}}] タブを選択し、ビルド情報と Collector の設定全体を確認します。

### [Resource Catalog](リソースカタログ) {#resource-catalog}

1. Datadog アカウントで [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resource Catalog{{< /ui >}}][3] に移動します
2. ホストをフィルタリングするか、Collector インスタンスを検索します。
3. OpenTelemetry Collector を実行しているホストをクリックします。
4. {{< ui >}}Collector{{< /ui >}} まで下にスクロールして、ビルド情報と Collector の設定全体を確認します。

## ローカル HTTP サーバー {#local-http-server}

Datadog Extension には、デバッグと検査に使用するローカル HTTP サーバーが含まれています。

```bash
# Access collector metadata locally
curl http://localhost:9875/metadata
```

このエンドポイントは以下を提供します。
- Collector の設定 (機密情報を除去済み)
- ビルド情報およびバージョン詳細
- アクティブなコンポーネントリスト
- 拡張機能のステータス

## トラブルシューティング{#troubleshooting}

### 設定が Datadog に表示されない {#configuration-not-appearing-in-datadog}

1. **ホスト名の一致を確認**: Datadog Extension のホスト名が、エクスポートされたテレメトリのホスト名と一致していることを確認します。Datadog Exporter を使用している場合は、そのホスト名も一致していることを確認します。
2. **API キーを確認**: API キーが有効で、適切な権限があることを確認します。
3. **Collector のログを確認**: 拡張機能の初期化とデータ送信に関するログを確認します。
4. **拡張機能が有効か確認**: 拡張機能がサービス設定に含まれていることを確認します。

### HTTP サーバーの問題 {#http-server-issues}

1. **ポートの競合**: ポート 9875 が使用可能であることを確認するか、別のポートを設定します。
2. **ネットワークアクセス**: デバッグを行う場所から HTTP サーバーにアクセスできることを確認します。
3. **ログを確認**: HTTP サーバーの起動に関する問題がないか、拡張機能のログを確認します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/infrastructure
[3]: https://app.datadoghq.com/infrastructure/catalog
[4]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.129.0
[5]: https://github.com/open-telemetry/opentelemetry-collector-releases/releases/tag/v0.129.1
[6]: https://opentelemetry.io/docs/collector/custom-collector/
[7]: https://app.datadoghq.com/fleet
[8]: /ja/opentelemetry/setup/ddot_collector/
[9]: /ja/opentelemetry/setup/collector_exporter/
[10]: /ja/opentelemetry/integrations/collector_health_metrics/
[11]: /ja/opentelemetry/integrations/opamp_extension/