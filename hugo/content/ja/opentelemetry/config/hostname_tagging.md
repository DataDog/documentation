---
aliases:
- /ja/opentelemetry/collector_exporter/hostname_tagging
description: Datadog に送信される OpenTelemetry テレメトリの一貫したホスト識別とタグ付けを設定します。
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
- link: /opentelemetry/mapping/hostname/
  tag: ドキュメント
  text: OpenTelemetry セマンティック規約のホスト名へのマッピング
title: ホスト名とタグ付け
---
{{< img src="opentelemetry/collector_exporter/hostname_tagging.png" alt="OpenTelemetry から収集されたホスト名情報" style="width:100%;" >}}

## 概要 {#overview}

Datadog は、OpenTelemetry リソース属性を使用して、メトリクス、トレース、ログをホストと照合します。ホストからのすべてのテレメトリが同じ方法でホストを識別する場合、そのホストからのシグナルを関連付けることができ、テレメトリはそのホストのタグを継承します。

ホスト名の解決順序およびサポートされているリソース属性の完全なリストについては、[Mapping OpenTelemetry Semantic Conventions to Hostnames][8] を参照します。

## ホスト名に関する推奨事項 {#hostname-recommendations}

適切な設定は、テレメトリを Datadog に送信する方法によって異なります。テレメトリの送信経路に含まれる各構成を確認し、該当するセクションに従います。たとえば、ノードレベルの Collector がゲートウェイ経由でテレメトリを送信する場合、ノードレベルの Collector とゲートウェイの両方に関する推奨事項に従います。

| テレメトリの送信方法 | 推奨事項 |
|---|---|
| [Datadog Agent による OTLP 取り込み ](#otlp-ingestion-by-the-datadog-agent) | テレメトリを生成するすべてのホストで Agent を実行します。ホスト名属性を省略するか、Agent のホスト名に設定します。|
| [Datadog Agent を使用しない DDOT Collector ](#ddot-collector-without-the-datadog-agent) | 各 Kubernetes ノードで、`DD_HOSTNAME` を `<NODE_NAME>-<CLUSTER_NAME>` に設定します。|
| [Datadog に直接エクスポートする Agent の Collector ](#ddot-collector-exporting-directly-to-datadog) | Agent の Collector は、デフォルトで Datadog Exporter パイプラインに `infraattributes` プロセッサを追加します。ホスト上で `allow_hostname_override` を有効にします。Fargate では、プラットフォームのリソース属性を指定します。|
| [OTLP 経由で Datadog にエクスポートするアップストリームの OpenTelemetry Collector ](#opentelemetry-collector-exporting-to-datadog-over-otlp) | 各ホストまたは Kubernetes ノードで Collector を実行します。推奨設定の `resource_detection` プロセッサを維持し、Kubernetes では `k8s_attributes` プロセッサも維持します。|
| [Collector を使用しない直接 OTLP 取り込み ](#direct-otlp-intake-without-a-collector) | エクスポート前に、SDK または管理対象プラットフォームでホストまたはプラットフォームのリソース属性を設定します。|
| [ゲートウェイ経由でエクスポートする Collector ](#collector-exporting-through-a-gateway) | ノードレベルの Collector でホスト情報を付加し、それらのリソース属性をゲートウェイ経由でも維持します。|
| [Datadog Exporter を使用する既存の設定 ](#existing-configurations-using-the-datadog-exporter) | 各ホストまたは Kubernetes ノードで Collector を実行し、推奨設定と同じプロセッサを設定します。|

### Datadog Agent による OTLP 取り込み {#otlp-ingestion-by-the-datadog-agent}

OTLP テレメトリを生成するすべてのホストに Datadog Agent をデプロイします。Datadog は、あるホストから別のホスト上の Agent へのテレメトリ送信をサポートしていません。セットアップ手順については、[Set Up the Agent's OTLP Endpoint][11] を参照します。

受信したテレメトリに有効な [ホスト名属性][8] がない場合、Datadog は Agent のホスト名を使用します。`host.name`、`host.id`、またはその他のホスト名属性を設定する場合は、ホストの重複を避けるため、Agent のホスト名に設定します。ホスト名の解決を上書きするには、`datadog.host.name` リソース属性を Agent のホスト名に設定します。

### Datadog Agent を使用しない DDOT Collector {#ddot-collector-without-the-datadog-agent}

これは、Datadog Agent なしで実行される [DDOT Collector on Kubernetes][26] に適用されます。

各ノードが一貫したホスト名を報告するように、`DD_HOSTNAME` 環境変数を `<NODE_NAME>-<CLUSTER_NAME>` に設定します。Datadog はノードの Kubernetes メトリクスに同じ名前を使用するため、各ノードは 1 つのホストとして表示されます。設定については、[Install the DDOT Collector on Kubernetes][26] を参照します。

**注**: バージョン 7.86.0 より前では、クラウドプロバイダーのメタデータがないノード上で `DD_HOSTNAME` がない場合、DDOT Collector の起動に失敗することがあります。そのポッドは `unable to reliably determine the host name` というエラーで終了します。

### Datadog に直接エクスポートする Agent の Collector {#ddot-collector-exporting-directly-to-datadog}

Agent の Collector は、`infraattributes` プロセッサを使用して、インフラストラクチャ属性とタグを OTLP テレメトリに追加します。デフォルトでは、Agent の Collector は、Datadog Exporter を使用するパイプラインにこのプロセッサを追加します。プロセッサは、インフラストラクチャタグを検索できるように、ソースコンテナを識別するリソース属性を必要とします。サポートされている属性とトラブルシューティングの手順については、[テレメトリからインフラストラクチャタグが欠落している][10] を参照します。

残りの設定は、Agent の Collector がホスト上で実行されているかどうかによって異なります。

#### ホストベースのデプロイメント {#host-based-deployments}

これは、[Kubernetes DaemonSet][9] として、また [Linux][14] および [Windows][15] ホスト上で実行される Agent の Collector に適用されます。

Agent の Collector は Datadog Agent とは別のプロセスとして実行されるため、受信テレメトリのホスト名属性が Agent のホスト名とは異なる名前に解決される可能性があります。その結果、1 つのノードが 2 つのホストとして表示されます。Agent のホスト名を使用するには、`allow_hostname_override` を有効にします: 

```yaml
processors:
  infraattributes:
    allow_hostname_override: true
```

`infraattributes` がまだ含まれていない場合は、各パイプラインの `processors` リストに追加します。Agent の Collector は、プロセッサがリストにないパイプラインに独自のコピーを自動的に追加し、そのコピーにはデフォルト設定が使用されます。

#### Fargate サイドカーデプロイメント {#fargate-sidecar-deployments}

これは、Datadog Agent がアプリケーションと同じタスクまたはポッド内でサイドカーコンテナとして実行される [ECS Fargate][16] および [EKS Fargate][17] 上の Agent の Collector に適用されます。

Fargate はホストベースのデプロイメントをサポートしていないため、[ホストベースのガイダンス](#host-based-deployments)は適用されません。代わりに、`infraattributes` が必要とするプラットフォームのリソース属性を指定します: 

- ECS Fargate では、ECS リソース検出器を OpenTelemetry SDK に追加して、`aws.ecs.task.arn` 属性を提供します。
- EKS Fargate では、EKS リソース検出器を SDK に追加するか、`[env, eks]` 検出器を含むリソース検出プロセッサを Agent の Collector 設定に追加します。例については、[EKS Fargate インストールガイド][17] を参照します。

### OTLP 経由で Datadog にエクスポートするアップストリーム OpenTelemetry Collector {#opentelemetry-collector-exporting-to-datadog-over-otlp}

これは、Collector が OTLP HTTP エクスポーターを使用して Datadog にテレメトリを送信する、[推奨されるアップストリーム OpenTelemetry Collector のセットアップ][21] に適用されます。

各ホストまたは Kubernetes ノードで 1 つの Collector を実行し、同じホストまたはノード上の Collector にテレメトリを送信します。推奨設定では、各環境のホスト検出がすでに設定されています。設定を調整する場合は、以下の設定を維持してください。

- **ホストおよび VM**: `system` 検出器を使用した `resource_detection` プロセッサ。クラウドプロバイダーを使用している場合は、その検出器を追加します。
- **Docker**: Collector はコンテナ内からホストを検出できません。Collector の `OTEL_RESOURCE_ATTRIBUTES` 環境変数に `host.name` を設定します。
- **Kubernetes**: `k8s_attributes` プロセッサおよび `resource_detection` プロセッサ。クラウド以外の Kubernetes では、Collector の `OTEL_RESOURCE_ATTRIBUTES` 環境変数に `k8s.node.name` を設定します。クラウド上の Kubernetes では、環境変数の代わりにクラウドプロバイダー用の検出器を使用します。テレメトリに `k8s.cluster.name` が含まれ、`cloud.provider` 属性がない場合、Datadog はホスト名を `<NODE_NAME>-<CLUSTER_NAME>` とします。

ホスト検出が含まれていない Collector 設定にホスト検出を追加する方法については、[Collector でのホスト名プロセッサの設定](#collector-configuration)を参照します。

推奨設定の `span_metrics` コネクタはホスト属性をディメンションとして使用するため、APM トレースメトリクスはホストタグを保持します。設定を調整する場合は、すべてのディメンションを維持します。詳細については、[Span metrics connector][24] を参照します。

推奨設定では `host.name` が設定されているため、そのままでは AWS Lambda、ECS Fargate、EKS Fargate などのサーバーレスまたはタスクベースのランタイムはサポートされません: 

- **ECS Fargate**: [Agent's Collector][16] を使用するか、[アップストリーム Collector の設定を調整][25]します。
- **EKS Fargate**: [Agent's Collector][17] を使用します。Datadog は、EKS Fargate 上のアップストリーム OpenTelemetry Collector をサポートしていません。
- **AWS Lambda およびその他のサーバーレスプラットフォーム**: [Collector を使用しない直接 OTLP 取り込み](#direct-otlp-intake-without-a-collector)を参照します。

<div class="alert alert-info">ホスト名のリソース属性はテレメトリを識別しますが、[<a href="/infrastructure/list/">Infrastructure Host List</a>](インフラストラクチャホストリスト)にホストは追加されません。推奨設定には <a href="/opentelemetry/integrations/host_metrics/">ホストメトリクスレシーバー</a>が含まれ、これによって [Infrastructure Host List] にホストが登録されます。これを削除すると、ホストはそこに表示されなくなります。GKE Autopilot および AKS Automatic の構成例では、これは省略されています。</div>

### Collector を使用しない OTLP の直接取り込み {#direct-otlp-intake-without-a-collector}

これは、Datadog Agent や OpenTelemetry Collector を使用せず、テレメトリが [Datadog OTLP intake][22] に直接送信される場合に適用されます。例: 

- OpenTelemetry SDK を使用してエクスポートするホスト上のアプリケーション
- AWS Lambda、ECS Fargate、Azure Functions、Cloud Run などの [サーバーレスプラットフォーム][12]
- [マネージドプラットフォーム][13]

テレメトリをエクスポートする前に、環境のリソース属性を設定します。SDK に組み込まれたリソース検出器が利用可能な場合は有効にし、そうでなければ属性を自分で設定します。サーバーレスプラットフォームやマネージドプラットフォームでは、`host.name` の代わりにプラットフォームのリソース属性を使用してワークロードを識別します。

ECS Fargate または EKS Fargate で Agent's Collector をサイドカーとして実行する場合は、代わりに [Fargate サイドカーデプロイメント](#fargate-sidecar-deployments)を参照します。

### ゲートウェイ経由でエクスポートする Collector {#collector-exporting-through-a-gateway}

これは、アップストリーム OpenTelemetry Collector のゲートウェイデプロイメント、および [Kubernetes 上でゲートウェイとして使用する Agent's Collector][18] に適用されます。

ゲートウェイデプロイメントでは、Datadog にエクスポートする Collector は、テレメトリを生成したホスト上では実行されません。テレメトリがホスト情報なしでゲートウェイに到達すると、多くのホストからのテレメトリがゲートウェイのホスト名に集約されたり、各ゲートウェイポッドが独自のホストとして登録されたりする可能性があります。

ノードレベルの Collector でホスト情報を付与します。次に、これらのリソース属性を再検出せずに保持するよう、ゲートウェイを構成します。

- **アップストリーム OpenTelemetry Collector**: Kubernetes では、`k8s_attributes` プロセッサをパススルーモードで、`resource_detection` プロセッサをノードレベルの Collector に追加します。クラウド上の Kubernetes では、クラウドプロバイダー用の検出器を使用します。[Collector でのホスト名プロセッサの設定](#collector-configuration)にある **Kubernetes DaemonSet -> Gateway** の例を参照します。
- **Agent's Collector**: [Agent's Collector のゲートウェイインストールガイド][18]に示すように、`infraattributes` プロセッサを DaemonSet 設定に保持します。

ゲートウェイのデプロイメントで誤ったホストが報告される場合は、[ゲートウェイ Collector がホストメタデータを転送しない][19]を参照します。

### Datadog Exporter を使用する既存の構成 {#existing-configurations-using-the-datadog-exporter}

これは、[Datadog Exporter を使用した既存のアップストリーム OpenTelemetry Collector 構成][20]に適用されます。新しい Collector 構成には、[推奨されるアップストリーム OpenTelemetry Collector のセットアップ][21]を使用します。

各ホストまたは Kubernetes ノードで Collector を実行し、[推奨セットアップ](#opentelemetry-collector-exporting-to-datadog-over-otlp)と同じ方法でホスト検出を構成します。このページの [プロセッサの例](#collector-configuration)は、Datadog Exporter で動作します。Amazon EKS での Datadog Exporter の完全な例については、[`k8s-values.yaml`][4] を参照します。

Collector がゲートウェイに転送する場合は、[ゲートウェイの推奨事項](#collector-exporting-through-a-gateway)にも従います。

## ホスト名の問題の診断{#diagnose-hostname-issues}

APM トレースのホスト名がない場合、一時的な Kubernetes ポッドの名前に似ている場合、または Datadog Agent が報告したホスト名と異なる場合、Datadog は `datadog.apm.hostname_issue` ゲージを出力します。このメトリクスは課金に影響しません。

<div class="alert alert-info">この <code>issue_type</code> 値はヒューリスティックから得られるため、正しい構成でも生成される可能性があります。このメトリクスを使用して、1 つのノードが 2 つのホストとして表示される、トレースがホストにリンクされない、ホストタグがないなど、すでに確認したホスト名の問題を調査します。</div>

トレースには最大で 1 つの `issue_type` が含まれます。以下の表を使用して、考えられる原因と修正方法を確認します: 

| `issue_type` | 示す内容 | 推奨されるアクション |
|---|---|---|
| `pod_like_gateway_mismatch` | トレースのホスト名が Agent のホスト名と異なり、Kubernetes ポッド名に似ています。| [ゲートウェイの推奨事項](#collector-exporting-through-a-gateway)に従います。ノードレベルの Collector で Kubernetes ノードの情報を付与し、ゲートウェイを通過する間もそれらのリソース属性を保持します。|
| `gateway_hostname_mismatch` | トレースのホスト名が Agent のホスト名と異なります。| [ゲートウェイの推奨事項](#collector-exporting-through-a-gateway)に従い、ゲートウェイを通過する間もホスト名のリソース属性を保持します。|
| `empty_hostname` | Datadog は、トレースに使用可能なホスト名を受信しませんでした。| [環境に応じた推奨事項](#hostname-recommendations)に従い、必要なホストまたはプラットフォームのリソース属性を指定します。|
| `pod_like_hostname` | トレースのホスト名が一時的な Kubernetes ポッド名に似ています。| テレメトリがポッドではなくノード、ホスト、またはプラットフォームを識別するように、[環境](#hostname-recommendations)に合わせてホスト検出を設定します。|

利用可能なメトリクスタグには、`issue_type`、`host`、`env`、`service`、`version`、および`span_source`があります。影響を受けるスパンには同じ `issue_type` タグが付与され、このタグを使用してサンプルとなるトレースを見つけ、そのリソース属性を調査できます。

ポッド名に似たホスト名に関する問題タイプでは、一般的な Kubernetes ポッドの命名パターンをヒューリスティックとして使用します。設定を更新した後、新しいトレースを調査し、その問題タイプが解消されていることを確認します。

## Collector でのホスト名プロセッサの設定 {#collector-configuration}

[リソース検出プロセッサ][2]を使用してホストとクラウドの属性を検出し、[Kubernetes 属性プロセッサ][3]を使用して Kubernetes メタデータを追加します。トレース、メトリクス、ログのパイプラインにプロセッサを追加します。Kubernetes では、`k8s_attributes` を `resource_detection` より前に記載します。これらの例は、OTLP HTTP エクスポーターと Datadog Exporter の両方で機能します。

推奨セットアップの Host、Docker、Kubernetes の設定には、これらのプロセッサがすでに含まれています。既存のプロセッサをこれらの例で置き換えないでください。推奨される `k8s_attributes` プロセッサは、`service.name` やその他のサービス属性もポッドのメタデータから設定します。これらの例は、ゲートウェイ、既存の Datadog Exporter 設定、ホスト検出を行わないその他の Collector 設定に使用します。

コンポーネント名 `resource_detection` と `k8s_attributes` には、OpenTelemetry Collector Contrib v0.153.0 以降が必要です。以前のバージョンでは `resourcedetection` と `k8sattributes` を使用します。以降のバージョンでは両方の名前を受け入れます。

完全でテスト済みの設定については、[推奨されるアップストリーム OpenTelemetry Collector セットアップ][21]を参照します。

{{< tabs >}}
{{% tab "ホスト" %}}

Collector の設定に以下を追加します: 

```yaml
processors:
  resource_detection:
    detectors: [env, system]
    timeout: 2s
    override: true # Disable if incoming attributes (especially host.name) are verified correct
    system:
      resource_attributes:
        # Optional: send CPU and OS details to the Infrastructure Host List
        os.description:
          enabled: true
        host.arch:
          enabled: true
        host.cpu.vendor.id:
          enabled: true
        host.cpu.family:
          enabled: true
        host.cpu.model.id:
          enabled: true
        host.cpu.model.name:
          enabled: true
        host.cpu.stepping:
          enabled: true
        host.cpu.cache.l2.size:
          enabled: true
```

クラウドプロバイダーを使用している場合は、その検出器を `detectors` リストの先頭に追加します: 

- Amazon EC2: `[ec2, env, system]`
- Google Cloud: `[gcp, env, system]`
- Azure: `[azure, env, system]`

{{% /tab %}}

{{% tab "Docker" %}}

Collector は、コンテナ内からホスト情報を検出できません。Collector コンテナの `OTEL_RESOURCE_ATTRIBUTES` 環境変数に `host.name` を設定します(例: `OTEL_RESOURCE_ATTRIBUTES=host.name=<YOUR_HOST_NAME>`)。次に、`env` 検出器を使用してその値を読み取ります: 

```yaml
processors:
  resource_detection:
    detectors: [env]
    timeout: 2s
    override: true # Disable if incoming attributes (especially host.name) are verified correct
```

{{% /tab %}}

{{% tab "Kubernetes DaemonSet" %}}

これらの例では、[OpenTelemetry Collector Helm チャート][101]を使用します。

`values.yaml` に以下を追加します。サービスアカウントとクラスターロールにより、`k8s_attributes` プロセッサにポッドのメタデータへの読み取りアクセス権が付与されます。クラウド以外の Kubernetes では、`OTEL_RESOURCE_ATTRIBUTES` がノード名を設定し、Datadog はその名前をホストとして使用します。テレメトリに `k8s.cluster.name` も含まれている場合、ホストは `<NODE_NAME>-<CLUSTER_NAME>` になります。Helm チャートは `OTEL_K8S_NODE_NAME` を設定します。

```yaml
extraEnvs:
  # Non-cloud Kubernetes only
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: "k8s.node.name=$(OTEL_K8S_NODE_NAME)"
serviceAccount:
  create: true
clusterRole:
  create: true
  rules:
    - apiGroups: [""]
      resources: ["pods", "namespaces", "nodes"]
      verbs: ["get", "watch", "list"]
    - apiGroups: ["apps"]
      resources: ["replicasets"]
      verbs: ["get", "list", "watch"]
    - apiGroups: ["extensions"]
      resources: ["replicasets"]
      verbs: ["get", "list", "watch"]
```

この構成では、チャートの `kubernetesAttributes` プリセットを有効にしないでください。このプリセットは、`k8sattributes` という名前の 2 つ目のプロセッサを追加します。

Collector の設定に以下を追加します。

```yaml
processors:
  k8s_attributes:
    passthrough: false
    auth_type: "serviceAccount"
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
      - sources:
          - from: resource_attribute
            name: k8s.pod.ip
      - sources:
          - from: resource_attribute
            name: k8s.pod.name
          - from: resource_attribute
            name: k8s.namespace.name
      - sources:
          - from: connection
    extract:
      metadata:
        - k8s.pod.name
        - k8s.pod.uid
        - k8s.deployment.name
        - k8s.node.name
        - k8s.namespace.name
        - k8s.pod.start_time
        - k8s.replicaset.name
        - k8s.replicaset.uid
        - k8s.daemonset.name
        - k8s.daemonset.uid
        - k8s.job.name
        - k8s.job.uid
        - k8s.cronjob.name
        - k8s.statefulset.name
        - k8s.statefulset.uid
        - container.image.name
        - container.image.tag
        - container.id
        - k8s.container.name
      labels:
        - tag_name: kube_app_name
          key: app.kubernetes.io/name
          from: pod
        - tag_name: kube_app_instance
          key: app.kubernetes.io/instance
          from: pod
        - tag_name: kube_app_version
          key: app.kubernetes.io/version
          from: pod
        - tag_name: kube_app_component
          key: app.kubernetes.io/component
          from: pod
        - tag_name: kube_app_part_of
          key: app.kubernetes.io/part-of
          from: pod
        - tag_name: kube_app_managed_by
          key: app.kubernetes.io/managed-by
          from: pod
  resource_detection:
    detectors: [env, system]
    timeout: 2s
    override: true # Disable if incoming attributes (especially host.name) are verified correct
    system:
      resource_attributes:
        host.name:
          enabled: false # Containers report inaccurate host names
```

マネージド Kubernetes ディストリビューションでは、`resource_detection` プロセッサを環境に適したバリエーションに置き換え、`OTEL_RESOURCE_ATTRIBUTES` を省略します。Amazon EKS、EKS Auto Mode、Google GKE、Azure AKS のバリエーションについては、[マネージド Kubernetes ディストリビューション][102]を参照します。

[101]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-collector
[102]: /ja/opentelemetry/setup/collector_exporter/#managed-kubernetes-distributions
{{% /tab %}}

{{% tab "Kubernetes DaemonSet -> Gateway" %}}

DaemonSet とゲートウェイの両方の `values.yaml` ファイルに、[**Kubernetes DaemonSet**](Kubernetes DaemonSet) タブに示されているサービスアカウントとクラスターロールを追加します。チャートの `kubernetesAttributes` プリセットは有効にしないでください。

DaemonSet:

```yaml
processors:
  k8s_attributes:
    passthrough: true
    auth_type: "serviceAccount"
  resource_detection:
    detectors: [env, system]
    timeout: 2s
    override: true # Disable if incoming attributes (especially host.name) are verified correct
    system:
      resource_attributes:
        host.name:
          enabled: false # Containers report inaccurate host names
```

クラウド以外の Kubernetes では、[**Kubernetes DaemonSet**] タブに示されているように、DaemonSet で `OTEL_RESOURCE_ATTRIBUTES` を設定します。マネージド Kubernetes ディストリビューションでは、`resource_detection` プロセッサを[マネージド Kubernetes ディストリビューション][201]にある環境に適したバリエーションに置き換えます。

パススルーモードでは、DaemonSet の `k8s_attributes` プロセッサはポッドの IP アドレスのみを追加します。ゲートウェイの `k8s_attributes` プロセッサは、そのアドレスを使用して Kubernetes API からポッドのメタデータを検索します。

ゲートウェイ

```yaml
processors:
  k8s_attributes:
    passthrough: false
    auth_type: "serviceAccount"
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.ip
    extract:
      metadata:
        - k8s.pod.name
        - k8s.pod.uid
        - k8s.deployment.name
        - k8s.node.name
        - k8s.namespace.name
        - k8s.pod.start_time
        - k8s.replicaset.name
        - k8s.replicaset.uid
        - k8s.daemonset.name
        - k8s.daemonset.uid
        - k8s.job.name
        - k8s.job.uid
        - k8s.cronjob.name
        - k8s.statefulset.name
        - k8s.statefulset.uid
        - container.image.name
        - container.image.tag
        - container.id
        - k8s.container.name
      labels:
        - tag_name: kube_app_name
          key: app.kubernetes.io/name
          from: pod
        - tag_name: kube_app_instance
          key: app.kubernetes.io/instance
          from: pod
        - tag_name: kube_app_version
          key: app.kubernetes.io/version
          from: pod
        - tag_name: kube_app_component
          key: app.kubernetes.io/component
          from: pod
        - tag_name: kube_app_part_of
          key: app.kubernetes.io/part-of
          from: pod
        - tag_name: kube_app_managed_by
          key: app.kubernetes.io/managed-by
          from: pod
```

[201]: /ja/opentelemetry/setup/collector_exporter/#managed-kubernetes-distributions
{{% /tab %}}

{{% tab "Kubernetes ゲートウェイ" %}}

DaemonSet Collector を使用せず、アプリケーションがゲートウェイに直接テレメトリを送信する場合は、この構成を使用します。ゲートウェイの `values.yaml` に、[**Kubernetes DaemonSet**] タブに示されているサービスアカウントとクラスターロールを追加します。チャートの `kubernetesAttributes` プリセットは有効にしないでください。

Collector の設定に以下を追加します。

```yaml
processors:
  k8s_attributes:
    passthrough: false
    auth_type: "serviceAccount"
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.ip
    extract:
      metadata:
        - k8s.pod.name
        - k8s.pod.uid
        - k8s.deployment.name
        - k8s.node.name
        - k8s.namespace.name
        - k8s.pod.start_time
        - k8s.replicaset.name
        - k8s.replicaset.uid
        - k8s.daemonset.name
        - k8s.daemonset.uid
        - k8s.job.name
        - k8s.job.uid
        - k8s.cronjob.name
        - k8s.statefulset.name
        - k8s.statefulset.uid
        - container.image.name
        - container.image.tag
        - container.id
        - k8s.container.name
      labels:
        - tag_name: kube_app_name
          key: app.kubernetes.io/name
          from: pod
        - tag_name: kube_app_instance
          key: app.kubernetes.io/instance
          from: pod
        - tag_name: kube_app_version
          key: app.kubernetes.io/version
          from: pod
        - tag_name: kube_app_component
          key: app.kubernetes.io/component
          from: pod
        - tag_name: kube_app_part_of
          key: app.kubernetes.io/part-of
          from: pod
        - tag_name: kube_app_managed_by
          key: app.kubernetes.io/managed-by
          from: pod
```

{{% /tab %}}
{{< /tabs >}}

### 収集されたデータ{#data-collected}

次の表は、これらのプロセッサが追加できるリソース属性の一覧です。**Datadog タグ** 列には、属性から Datadog が作成するタグが表示されます(該当する場合)。

{{% collapse-content title="リソース属性と Datadog タグ" level="p" %}}

| OpenTelemetry 属性 | Datadog タグ | プロセッサ |
|---|---|---|
| `host.arch` |  | `resource_detection` (`system`) |
| `host.name` |  | `resource_detection` (`system` またはクラウド検出器) |
| `host.id` |  | `resource_detection` (クラウド検出器) |
| `host.cpu.vendor.id` |  | `resource_detection` (`system`) |
| `host.cpu.family` |  | `resource_detection` (`system`) |
| `host.cpu.model.id` |  | `resource_detection` (`system`) |
| `host.cpu.model.name` |  | `resource_detection` (`system`) |
| `host.cpu.stepping` |  | `resource_detection` (`system`) |
| `host.cpu.cache.l2.size` |  | `resource_detection` (`system`) |
| `os.description` |  | `resource_detection` (`system`) |
| `os.type` |  | `resource_detection` (`system`) |
| `cloud.provider` | `cloud_provider` | `resource_detection` (クラウド検出器) |
| `cloud.platform` |  | `resource_detection` (クラウド検出器) |
| `cloud.account.id` |  | `resource_detection` (クラウド検出器) |
| `cloud.region` | `region` | `resource_detection` (クラウド検出器) |
| `cloud.availability_zone` | `zone` | `resource_detection` (クラウド検出器) |
| `host.type` |  | `resource_detection` (クラウド検出器) |
| `gcp.gce.instance.hostname` |  | `resource_detection` (`gcp`) |
| `gcp.gce.instance.name` |  | `resource_detection` (`gcp`) |
| `k8s.cluster.name` | `kube_cluster_name` | `resource_detection` (クラウド Kubernetes 検出器) |
| `host.image.id` |  | `resource_detection` (`ec2`) |
| `aws.ecs.cluster.arn` | `ecs_cluster_name` | `resource_detection` (`ecs`) |
| `aws.ecs.task.arn` | `task_arn` | `resource_detection` (`ecs`) |
| `aws.ecs.task.family` | `task_family` | `resource_detection` (`ecs`) |
| `aws.ecs.task.revision` | `task_version` | `resource_detection` (`ecs`) |
| `aws.ecs.launchtype` |  | `resource_detection` (`ecs`) |
| `aws.log.group.names` |  | `resource_detection` (`ecs`) |
| `aws.log.group.arns` |  | `resource_detection` (`ecs`) |
| `aws.log.stream.names` |  | `resource_detection` (`ecs`) |
| `aws.log.stream.arns` |  | `resource_detection` (`ecs`) |
| `azure.vm.name` |  | `resource_detection` (`azure`) |
| `azure.vm.size` |  | `resource_detection` (`azure`) |
| `azure.vm.scaleset.name` |  | `resource_detection` (`azure`) |
| `azure.resourcegroup.name` |  | `resource_detection` (`azure`) |
| `k8s.namespace.name` | `kube_namespace` | `k8s_attributes` |
| `k8s.pod.name` | `pod_name` | `k8s_attributes` |
| `k8s.pod.uid` |  | `k8s_attributes` |
| `k8s.pod.start_time` |  | `k8s_attributes` |
| `k8s.deployment.name` | `kube_deployment` | `k8s_attributes` |
| `k8s.replicaset.name` | `kube_replica_set` | `k8s_attributes` |
| `k8s.replicaset.uid` |  | `k8s_attributes` |
| `k8s.daemonset.name` | `kube_daemon_set` | `k8s_attributes` |
| `k8s.daemonset.uid` |  | `k8s_attributes` |
| `k8s.statefulset.name` | `kube_stateful_set` | `k8s_attributes` |
| `k8s.statefulset.uid` |  | `k8s_attributes` |
| `k8s.container.name` | `kube_container_name` | `k8s_attributes` |
| `k8s.job.name` | `kube_job` | `k8s_attributes` |
| `k8s.job.uid` |  | `k8s_attributes` |
| `k8s.cronjob.name` | `kube_cronjob` | `k8s_attributes` |
| `k8s.node.name` |  | `k8s_attributes` |
| `container.id` | `container_id` | `k8s_attributes` |
| `container.image.name` | `image_name` | `k8s_attributes` |
| `container.image.tag` | `image_tag` | `k8s_attributes` |

{{% /collapse-content %}}

## カスタムタグ付け {#custom-tagging}

### カスタムホストタグ {#custom-host-tags}

#### OTLP リソース属性として {#as-otlp-resource-attributes}

カスタムホストタグを追加するには、`datadog.host.tag.` プレフィックスを使用してリソース属性を設定します。

[OpenTelemetry SDK][5]では、`OTEL_RESOURCE_ATTRIBUTES` 環境変数を使用してこれらの属性を設定します: 

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.host.tag.<CUSTOM_TAG_NAME>=<CUSTOM_TAG_VALUE>
```

Collector では、リソースプロセッサを使用してこれらの属性を設定します: 

```yaml
processors:
  resource:
    attributes:
    - key: datadog.host.tag.<CUSTOM_TAG_NAME>
      action: upsert
      from_attribute: <SOURCE_ATTRIBUTE>
```

**注**: Datadog Exporter を使用する場合、カスタムホストタグには[Infrastructure List Host Information][7]で説明されているオプトインが必要です。

#### Datadog Exporter 内 {#in-the-datadog-exporter}

[Datadog Exporter][20]を使用した既存の設定では、エクスポーターの `host_metadata` セクションでカスタムホストタグを設定することもできます: 

```yaml
exporters:
  datadog:
    host_metadata:
      tags: ["team:infra", "<TAG_KEY>:<TAG_VALUE>"]
```

これらのタグは、ホスト名がエクスポーターのホストメタデータ内のホスト名と一致するテレメトリにのみ適用されます。任意のホストからのテレメトリにタグを付けるには、プロセッサを使用します。すべてのオプションについては、[Datadog Exporter の設定例][6]を参照します。

### ホストエイリアス {#host-aliases}

ホストエイリアスを設定するには、`datadog.host.aliases` リソース属性を設定します。たとえば、transform プロセッサを使用します: 

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          - set(attributes["datadog.host.aliases"], ["alias1", "alias2", "alias3"])
```

**注**: Datadog Exporter を使用する場合、ホストエイリアスには[Infrastructure List Host Information][7]で説明されているオプトインが必要です。

### カスタムコンテナタグ {#custom-container-tags}

カスタムコンテナタグを追加するには、`datadog.container.tag.` プレフィックスを付けたリソース属性を設定します。

[OpenTelemetry SDK][5] では、`OTEL_RESOURCE_ATTRIBUTES` 環境変数でこれらを設定します: 

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.container.tag.<CUSTOM_TAG_NAME>=<CUSTOM_TAG_VALUE>
```

Collector では、リソースプロセッサでこれらを設定します: 

```yaml
processors:
  resource:
    attributes:
    - key: datadog.container.tag.<CUSTOM_TAG_NAME>
      action: upsert
      from_attribute: <SOURCE_ATTRIBUTE>
```

##  詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/k8sattributesprocessor/README.md
[4]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/datadogexporter/examples/k8s-chart/k8s-values.yaml
[5]: https://opentelemetry.io/docs/languages/js/resources/
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/datadogexporter/examples/collector.yaml
[7]: /ja/opentelemetry/mapping/host_metadata/
[8]: /ja/opentelemetry/mapping/hostname/
[9]: /ja/opentelemetry/setup/agent/collector/kubernetes_daemonset/
[10]: /ja/opentelemetry/troubleshooting/#infrastructure-tags-are-missing-from-telemetry
[11]: /ja/opentelemetry/setup/otlp_ingest_in_the_agent/
[12]: /ja/opentelemetry/setup/otlp_ingest/serverless/
[13]: /ja/opentelemetry/setup/otlp_ingest/managed_platforms/
[14]: /ja/opentelemetry/setup/agent/collector/linux/
[15]: /ja/opentelemetry/setup/agent/collector/windows/
[16]: /ja/opentelemetry/setup/agent/collector/ecs_fargate/
[17]: /ja/opentelemetry/setup/agent/collector/eks_fargate/
[18]: /ja/opentelemetry/setup/agent/collector/kubernetes_gateway/
[19]: /ja/opentelemetry/troubleshooting/#gateway-collector-not-forwarding-host-metadata
[20]: /ja/opentelemetry/setup/collector_exporter/datadog_exporter/
[21]: /ja/opentelemetry/setup/collector_exporter/
[22]: /ja/opentelemetry/setup/otlp_ingest/
[24]: /ja/opentelemetry/setup/collector_exporter/#span-metrics-connector
[25]: /ja/opentelemetry/setup/collector_exporter/#serverless-and-task-based-runtimes
[26]: /ja/opentelemetry/setup/ddot_collector/kubernetes/