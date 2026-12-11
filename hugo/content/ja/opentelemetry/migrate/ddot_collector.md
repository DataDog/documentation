---
aliases:
- /ja/opentelemetry/agent/migration/
- /ja/opentelemetry/guide/migrate/ddot_collector
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: ドキュメント
  text: Agent のコレクターにコンポーネントを追加する
- link: /opentelemetry/setup/ddot_collector/install/
  tag: ドキュメント
  text: Agent のコレクターをセットアップする
title: Agent のコレクターへ移行する
---
パイプラインを、アップストリームの OpenTelemetry (OTel) Collector から、Datadog Agent と並行して別プロセスとして実行される OpenTelemetry Collector である Agent のコレクターへ移行します。Agent のコレクターを使用すると、OpenTelemetry パイプラインと並行して、インテグレーションや Live Containers といった Agent の機能を利用できます。Agent をパイプラインから除外したい場合は、代わりに [DDOT Collector へ移行][12]します。

移行するには、Agent のコレクターをセットアップし、アプリケーションがテレメトリをそこに送信するように設定します。

<div class="alert alert-info">
Agent のコレクターは、DaemonSet としてのデプロイをサポートしています (<a href="https://opentelemetry.io/docs/collector/deployment/agent/">Agent のデプロイパターン</a>に従います)。<a href="https://opentelemetry.io/docs/collector/deployment/gateway/">ゲートウェイ</a>デプロイメントはプレビュー版で利用可能です。ゲートウェイアーキテクチャを使用している場合は、まずこのガイドに従って DaemonSet コレクターを移行します。次に、<a href="https://docs.datadoghq.com/opentelemetry/setup/ddot_collector/install/kubernetes_gateway/?code-lang=kubernetes_gateway">Kubernetes で Agent のコレクターをゲートウェイとしてセットアップする</a>の手順に従って、ゲートウェイレイヤーを移行します。
</div>

## 前提条件{#prerequisites}

移行プロセスを開始する前に、以下が準備されていることを確認してください。

- 有効な Datadog アカウント
- テレメトリデータを送信可能な、OpenTelemetry でインスツルメンテーションされたアプリケーション
- 現在使用しているアップストリームの OpenTelemetry Collector 設定へのアクセス権
- Kubernetes クラスターへの管理者アクセス権 (Kubernetes v1.29 以降が必要です)
  - **注**: EKS Fargate 環境はサポートされていません
- Helm v3 以降

## 既存の設定を確認する {#review-existing-configuration}

開始する前に、既存の設定がデフォルトでサポートされているかどうかを確認します。

1. 既存のアップストリーム OpenTelemetry Collector 設定ファイル (`otel-config.yaml`) を確認します。
1. Datadog Agent にデフォルトで含まれている [コンポーネントのリスト][1] と比較します。
1. Agent にデフォルトで含まれていないコンポーネントを使用している場合は、[Agent のコレクターにコンポーネントを追加する][4] の手順に従います。
1. 設定で `span_name_as_resource_name` または `span_name_remappings` を使用している場合は、[新しいオペレーション名のマッピングガイド][11] を確認します。Agent のコレクターでは、これらの新しいマッピングがデフォルトで有効です。

<div class="alert alert-info">Agent のコレクターは、アップストリームの OpenTelemetry Collector とは異なるデフォルト設定を使用する場合があります。これは、次のようなコンポーネントの動作に影響を与える可能性があります <code>filelogreceiver</code>。アップストリームの Collector から移行する際は、設定を注意深く確認します。</div>

### 設定例 {#example-configuration}

Collector 設定ファイルの例を 2 つ紹介します。

{{< tabs >}}
{{% tab "カスタム Collector コンポーネント" %}}

この例では、カスタム `metricstransform` コンポーネントを使用しています。

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  metricstransform:
    transforms:
      - include: system.cpu.usage
        action: insert
        new_name: host.cpu.utilization
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [metricstransform, infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

この場合は、[Agent のコレクターにコンポーネントを追加する][4] の手順に従います。

[4]: /ja/opentelemetry/setup/ddot_collector/custom_components
{{% /tab %}}

{{% tab "デフォルトの Agent コンポーネント" %}}

この例では、Datadog Agent にデフォルトで含まれているコンポーネントのみを使用しています。

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
receivers:
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

この場合は、Agent のコレクターのインストールに進むことができます。

{{% /tab %}}
{{< /tabs >}}

## Agent のコレクターをインストールする {#install-the-agent-with-opentelemetry-collector}

以下の手順に従って、Agent のコレクターをインストールします。

### Datadog Helm リポジトリを追加する {#add-the-datadog-helm-repository}

Helm リポジトリに Datadog リポジトリを追加するには: 

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

### Datadog API キーを設定する {#set-up-datadog-api-key}

1. Datadog の [API キー][8] を取得します。
1. API キーを Kubernetes シークレットとして保存します: 
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>
   ```
   `<DD_API_KEY>` を実際の Datadog API キーに置き換えます。

### Datadog Agent を設定する {#configure-the-datadog-agent}

YAML ファイルを使用して、[Datadog Agent チャート][4] の Helm チャートパラメータを指定します。

1. 空の `datadog-values.yaml` ファイルを作成します: 
   ```shell
   touch datadog-values.yaml
   ```
   <div class="alert alert-info">指定されていないパラメータには、<a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml">values.yaml</a> のデフォルト値が使用されます。</div>
1. Datadog API キーのシークレットを設定します: 
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
   {{< /code-block >}}
   `<DATADOG_SITE>` を [Datadog サイト][10] に設定します。設定しない場合は、デフォルトで US1 サイトの `datadoghq.com` が使用されます。

1. Agent のコレクターを有効にし、必要なポートを設定します: 
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  otelCollector:
    enabled: true
    ports:
      - containerPort: "4317" # default port for OpenTelemetry gRPC receiver.
        hostPort: "4317"
        name: otel-grpc
      - containerPort: "4318" # default port for OpenTelemetry HTTP receiver
        hostPort: "4318"
        name: otel-http
   {{< /code-block >}}
   コンテナポートを外部ネットワークに公開するには、`hostPort` を設定する必要があります。これにより、Datadog Agent が割り当てられているノードの IP アドレスを指すように OTLP エクスポーターを設定できます。

   ポートを公開したくない場合は、代わりに Agent サービスを使用できます: 
   1. 次の <code>hostPort</code> エントリを <code>datadog-values.yaml</code> 使用しているファイルから削除します。
   1. アプリケーションのデプロイメントファイル (`deployment.yaml`) で、OTLP エクスポーターが Agent サービスを使用するように設定します: 
      ```sh
      env:
        - name: OTEL_EXPORTER_OTLP_ENDPOINT
          value: 'http://<SERVICE_NAME>.<SERVICE_NAMESPACE>.svc.cluster.local'
        - name: OTEL_EXPORTER_OTLP_PROTOCOL
          value: 'grpc'
      ```

1. (オプション) Datadog の追加機能を有効にします: 
   <div class="alert alert-warning">これらの機能を有効にすると、追加料金が発生する場合があります。<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を確認し、進める前にカスタマーサクセスマネージャーにご相談ください。</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  apm:
    portEnabled: true
    peer_tags_aggregation: true
    compute_stats_by_span_kind: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true
   {{< /code-block >}}
1. (オプション) ポッドラベルを収集し、それらをタグとして使用してメトリクス、トレース、ログに付与します: 
   <div class="alert alert-warning">カスタムメトリクスは請求に影響を与える可能性があります。詳細については、<a href="https://docs.datadoghq.com/account_management/billing/custom_metrics">カスタムメトリクスの課金ページ</a>を参照してください。</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  podLabelsAsTags:
    app: kube_app
    release: helm_release
{{< /code-block >}}

## Agent のコレクターをデプロイする {#deploy-the-agent-with-opentelemetry-collector}

1. Kubernetes 環境に Datadog Agent および Agent のコレクターをインストールまたはアップグレードします: 
   ```sh
   helm upgrade -i <RELEASE_NAME> datadog/datadog \
     -f datadog-values.yaml \
     --set-file datadog.otelCollector.config=collector-config.yaml
   ```
1. [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}Fleet Automation{{< /ui >}}] に移動します。
1. [{{< ui >}}OTel Collector Version{{< /ui >}}] ファセットを選択します。
1. Agent を選択し、その設定を調べて、Agent のコレクターが正常にインストールされていることを確認します。

## アプリケーションを設定する {#configure-your-application}

既存のアプリケーションからアップストリームの Collector ではなく Datadog Agent にテレメトリを送信するには、正しい OTLP エンドポイントのホスト名を設定します。Datadog Agent は DaemonSet として実行されるため、アプリケーションは現在のホストをターゲットにする必要があります。

1. アプリケーションのデプロイメントマニフェストファイル (`deployment.yaml`) に移動します。
1. OTLP エンドポイントを設定するために、以下の環境変数を追加します: 
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: HOST_IP
    valueFrom:
     fieldRef:
        fieldPath: status.hostIP
  - name: OTLP_GRPC_PORT
    value: "4317"
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):$(OTLP_GRPC_PORT)'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
{{< /code-block >}}

### オペレーション名のマッピングの違い {#operation-name-mapping-differences}

以前にアップストリームの Collector で `span_name_as_resource_name` または `span_name_remappings` の設定を使用していた場合は、設定を変更する必要があります。

1. Datadog Exporter および Connector の設定からこれらの設定を削除します。
2. Agent の設定で `enable_operation_and_resource_name_logic_v2` 機能フラグを有効にします。

新しいオペレーション名マッピングへの移行に関する詳細な手順については、[新しいオペレーション名マッピングへの移行][11] を参照します。

## オブザーバビリティデータを関連付ける {#correlate-observability-data}

[統合サービスタグ付け][3] は Datadog 内のオブザーバビリティデータを結び付けるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。

統合サービスタグ付けを使用してアプリケーションを設定するには、`OTEL_RESOURCE_ATTRIBUTES` 環境変数を設定します: 

1. アプリケーションのデプロイメントマニフェストファイルを開きます。
1. アプリケーションのトレースと他のオブザーバビリティデータの関連付けを有効にするには、次の行を追加します: 
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: OTEL_SERVICE_NAME
    value: {{ include "calendar.fullname" . }}
  - name: OTEL_K8S_NAMESPACE
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.namespace
  - name: OTEL_K8S_NODE_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: spec.nodeName
  - name: OTEL_K8S_POD_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.name
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: >-
      service.name=$(OTEL_SERVICE_NAME),
      k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
      k8s.node.name=$(OTEL_K8S_NODE_NAME),
      k8s.pod.name=$(OTEL_K8S_POD_NAME),
      k8s.container.name={{ .Chart.Name }},
      host.name=$(OTEL_K8S_NODE_NAME),
      deployment.environment=$(OTEL_K8S_NAMESPACE)
{{< /code-block >}}

## データフローを確認する {#verify-data-flow}

アプリケーションの設定後、データが Datadog に正しく流れていることを確認します。

1. アプリケーションを再デプロイして、設定変更を適用します。
   ```sh
   kubectl apply -f deployment.yaml
   ```
1. Datadog アカウントでテレメトリデータが受信されていることを確認します。ログ、トレース、メトリクスを確認し、データが正しく収集および関連付けられていることを確認します。

## アップストリームの Collector のアンインストール {#uninstall-the-upstream-collector}

すべてのデータが Datadog で正しく収集されていることを確認したら、アップストリームの OpenTelemetry Collector を削除できます: 

1. 必要なすべてのデータが収集され、Datadog に表示されていることを確認します。
1. 環境からアップストリームの OpenTelemetry Collector をアンインストールします: 
   ```sh
   kubectl delete deployment old-otel-collector
   ```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/setup/ddot_collector/#included-components
[2]: /ja/opentelemetry/setup/ddot_collector/install/#install-the-datadog-agent-with-opentelemetry-collector
[3]: /ja/getting_started/tagging/unified_service_tagging
[4]: /ja/opentelemetry/setup/ddot_collector/custom_components
[5]: /ja/opentelemetry/setup/ddot_collector/install/?tab=helm#add-the-datadog-helm-repository
[6]: /ja/opentelemetry/setup/ddot_collector/install/#set-up-datadog-api-and-application-keys
[7]: /ja/opentelemetry/setup/ddot_collector/install/#configure-the-datadog-agent
[8]: https://app.datadoghq.com/organization-settings/api-keys/
[9]: https://app.datadoghq.com/organization-settings/application-keys
[10]: /ja/getting_started/site/
[11]: /ja/opentelemetry/guide/migrate/migrate_operation_names/
[12]: /ja/opentelemetry/migrate/upstream_to_ddot_collector/