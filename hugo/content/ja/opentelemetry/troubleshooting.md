---
further_reading:
- link: https://opentelemetry.io/docs/collector/troubleshooting/
  tag: 外部サイト
  text: OpenTelemetry のトラブルシューティング
title: トラブルシューティング
---
OpenTelemetry を Datadog で使用中に予期しない動作が発生した場合は、このガイドが問題の解決に役立つ可能性があります。問題が解決しない場合は、[Datadogサポート][1] までお問い合わせください。

テレメトリーの欠落、スパンの重複、SDK インジェクションの失敗など、アプリケーションのインスツルメンテーションに関する問題については、[Troubleshoot Instrumentation](/opentelemetry/instrument/troubleshooting/) を参照します。

## DDOT SDK 構成 {#ddot-sdk-configuration}

DDOT SDK の起動ログには、重要な OpenTelemetry 構成設定の有効な値が報告されます。テレメトリーの欠落や予期しない動作を調査する際は、この情報を使用して、SDK が意図した構成を適用したかどうかを確認します。報告される設定は、SDK の言語とバージョンによって異なります。設定ログだけでは、テレメトリーが正常に配信されたことは確認できません。

これらのログを有効にして場所を確認する手順については、[Tracer Startup Logs][18] を参照します。

## 正しくない、または予期しないホスト名{#incorrect-or-unexpected-hostnames}

OpenTelemetry を Datadog で使用する場合、ホスト名に関連するさまざまな問題が発生することがあります。以下のセクションでは、一般的なシナリオとその解決策について説明します。

### Kubernetes のホスト名とノード名が異なる {#different-kubernetes-hostname-and-node-name}

**症状**: Kubernetes にデプロイする際、Datadog が報告するホスト名が、予期されるノード名と一致しません。

**注**: テレメトリーに `k8s.node.name` と `k8s.cluster.name` の両方が含まれ、`cloud.provider` 属性がない場合、Datadog はホストに `<NODE_NAME>-<CLUSTER_NAME>` という名前を付けます。その名前は予期されたものであり、エラーではありません。ホスト名のルールの完全な順序については、[Mapping OpenTelemetry Semantic Conventions to Hostnames][19] を参照します。

**原因**: これは通常、`k8s.node.name` (および必要に応じて `k8s.cluster.name`) タグが欠落していることが原因です。

**解決策**:

1. アプリケーションのデプロイメントに `k8s.pod.ip` 属性を設定します: 

   ```yaml
   env:
     - name: MY_POD_IP
       valueFrom:
         fieldRef:
           apiVersion: v1
           fieldPath: status.podIP
     - name: OTEL_RESOURCE_ATTRIBUTES
       value: k8s.pod.ip=$(MY_POD_IP)
   ```

2. コレクターで `k8sattributes` プロセッサーを有効にします: 

   ```yaml
   k8sattributes:
   [...]
   processors:
     - k8sattributes
   ```

または、`datadog.host.name` 属性を使用してホスト名を上書きすることもできます: 

   ```yaml
   processors:
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.name"], "${NODE_NAME}")
   ```

ホスト識別属性の詳細については、[Mapping OpenTelemetry Semantic Conventions to Hostnames][2] を参照します。セットアップの推奨ホスト名設定については、[Hostname and Tagging][9] を参照します。

### AWS Fargate デプロイメントで予期しないホスト名が表示される {#unexpected-hostnames-with-aws-fargate-deployment}

**症状**: AWS Fargate 環境では、トレースに対して誤ったホスト名が報告される場合があります。

**原因**: Fargate 環境では、デフォルトのリソース検出が ECS メタデータを適切に識別できず、ホスト名が誤って割り当てられることがあります。

**解決策**:

コレクター設定で `resourcedetection` プロセッサーを設定し、`ecs` 検出器を有効にします: 

```yaml
processors:
  resourcedetection:
    detectors: [env, ecs]
    timeout: 2s
    override: false
```

### ゲートウェイコレクターがホストメタデータを転送しない {#gateway-collector-not-forwarding-host-metadata}

**症状**: ゲートウェイデプロイメントでは、複数のホストからのテレメトリーが単一のホストからのものとして表示されるか、ホストメタデータが適切に転送されません。

**原因**: これは、ゲートウェイコレクターの設定がエージェントコレクターからのホストメタデータ属性を保持または適切に転送していない場合に発生します。

**解決策**:

1. ホストメタデータを収集および転送するようにエージェントコレクターを設定します。

   ```yaml
   processors:
     resourcedetection:
       detectors: [system, env]
     k8sattributes:
       passthrough: true
   ```

2. 必要なメタデータを抽出および転送するようにゲートウェイコレクターを設定します。

   ```yaml
   processors:
     k8sattributes:
       extract:
         metadata: [node.name, k8s.node.name]
     transform:
       trace_statements:
         - context: resource
           statements:
             - set(attributes["datadog.host.use_as_metadata"], true)
   
   exporters:
     datadog:
       hostname_source: resource_attribute
   ```

詳細については、「[Mapping OpenTelemetry Semantic Conventions to Infrastructure List Host Information][3]」を参照してください。

### 同じホストが異なる名前で複数表示される {#the-same-host-shows-up-multiple-times-under-different-names}

**症状**: Datadog で単一のホストが複数の名前で表示されます。例えば、OpenTelemetry Collector (OTel ロゴ付き) からのエントリと、Datadog Agent からのエントリがそれぞれ表示されることがあります。

**原因**: 単一のホスト名リソース属性に統一せずに、複数のデータ取り込み方法 (例: OTLP + Datadog Agent、または DogStatsD + OTLP) でホストを監視している場合、Datadog はそれぞれの経路を別のホストとして扱います。

**解決策**:
1. 同じマシンから Datadog にデータを送信している、有効なテレメトリー取り込み経路をすべて特定します。
2. 単一のホスト名ソースを選択し、Datadog Agent のホスト名と特定のリソース属性 (例: `k8s.node.name`) のどちらを使用するかを決定します。
3. 各経路 (Agent、Collector など) が一貫したホスト名を報告するように設定します。例えば、OTLP 属性でホスト名を設定する場合は、変換プロセッサーを次のように設定します: 
    ```yaml
    processors:
      transform:
        trace_statements:
          - context: resource
            statements:
              - set(attributes["datadog.host.name"], "shared-hostname")
    ```
4. Datadog (インフラストラクチャリスト、ホストマップなど) で検証し、ホストが単一の名前で表示されることを確認します。

## 起動後のホストタグの遅延 {#host-tag-delays-after-startup}

**症状**: Datadog Agent または OpenTelemetry Collector の起動後、テレメトリーデータにホストタグが表示されるまでに遅延が発生する場合があります。この遅延は通常 10 分未満ですが、場合によっては 40〜50 分まで延びることがあります。

**原因**: この遅延は、タグをテレメトリーデータに関連付ける前に、ホストメタデータを Datadog のバックエンドで処理し、インデックス化する必要があるために発生します。

**解決策**: 

Datadog エクスポーター設定 (`host_metadata::tags`) または Datadog Agent の `tags` セクションで設定されたホストタグは、テレメトリーデータにすぐには適用されません。バックエンドがホストメタデータを解決すると、最終的にタグが表示されます。

具体的な手順については、セットアップを選択します: 

{{< tabs >}}
{{% tab "Datadog Agent OTLP インジェスト" %}}

ホストタグが解決されるまでの間を埋めるために、`datadog.yaml` で `expected_tags_duration` を設定します: 

```yaml
expected_tags_duration: "15m"
```

この設定により、指定された期間 (この例では 15 分間)、すべてのテレメトリーに期待されるタグが追加されます。

{{% /tab %}}

{{% tab "OpenTelemetry Collector" %}}

`transform` プロセッサーを使用して、ホストタグを OTLP 属性として設定します。例えば、環境タグとチームタグを追加するには、次のようにします: 

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          # OpenTelemetry semantic conventions
          - set(attributes["deployment.environment.name"], "prod")
          # Datadog-specific host tags
          - set(attributes["ddtags"], "env:prod,team:backend")
...
```

このアプローチでは、OpenTelemetry のセマンティック規約と Datadog 固有のホストタグを組み合わせ、OpenTelemetry 環境と Datadog 環境の両方で適切に機能するようにします。

{{% /tab %}}
{{< /tabs >}}

## テレメトリーにインフラストラクチャタグがない {#infrastructure-tags-are-missing-from-telemetry}

**症状**: DDOT Collector の設定で `infraattributes` プロセッサーを有効にしても、Kubernetes レベルのタグ (`k8s.pod.name`、`k8s.namespace.name`、またはポッドラベルなど) がトレース、メトリクス、ログに表示されません。

**原因**: `infraattributes` プロセッサーがソースコンテナを識別するには、受信テレメトリーに特定のリソース属性が必要です。

入力に `container.id` リソース属性が存在しない場合、プロセッサーは自動的にそれを検出しようとします。以下の方法が、優先度の高い順に試行されます。

| リソース属性                              | 検出方法                  |
|--------------------------------------------------|-----------------------------------|
| `process.pid` (int)                              | コンテナの外部 PID に基づく |
| `datadog.container.cgroup_inode` (int)           | コンテナの cgroup inode に基づく |
| `k8s.pod.uid` (str) + `k8s.container.name` (str) | コンテナのポッド名とコンテナ名に基づく |

テレメトリがいずれの検出方法の属性も提供していない場合、プロセッサは対応する Kubernetes メタデータを検索できません。

**解決策**:

以下の手順を順番に実行し、テレメトリに必要な属性が含まれていることを確認します。

1.  **SDK の自動インスツルメンテーションの使用 (推奨)**: 使用している言語の OpenTelemetry 自動インスツルメンテーションを新しいバージョンにアップグレードします。多くの場合、`container.id` や `process.pid` が自動的に提供されるため、これが推奨される最初のステップです。これらの属性が自動的に追加されない場合は、SDK のドキュメントを確認します。一部の SDK (Go など) では、これを有効にするための特定の設定 ([resource.WithContainerID][8] など) が用意されています。

2.  **リソース属性の手動設定**: 自動インスツルメンテーションで必要な属性が追加されない場合は、`OTEL_RESOURCE_ATTRIBUTES` を使用して手動で設定します。これにより、プロセッサは `k8s.pod.uid` および `k8s.container.name` の検出方法を使用できるようになります。例:
    ```yaml
    env:
      - name: OTEL_SERVICE_NAME
        value: {{ .Chart.Name }}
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
      - name: OTEL_K8S_POD_ID
        valueFrom:
          fieldRef:
            apiVersion: v1
            fieldPath: metadata.uid
      - name: OTEL_RESOURCE_ATTRIBUTES
        value: >-
          service.name=$(OTEL_SERVICE_NAME),
          k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
          k8s.node.name=$(OTEL_K8S_NODE_NAME),
          k8s.pod.name=$(OTEL_K8S_POD_NAME),
          k8s.pod.uid=$(OTEL_K8S_POD_ID),
          k8s.container.name={{ .Chart.Name }},
          host.name=$(OTEL_K8S_NODE_NAME),
          deployment.environment.name=$(OTEL_K8S_NAMESPACE)
    ```
3.  **Collector の `resourcedetection` プロセッサの使用**: SDK またはアプリケーションレベルでリソース属性を設定できない場合は、Collector の `resourcedetection` プロセッサを使用できます。`infraattributes` の前に配置します。

4.  **属性の確認**: DDOT Collector パイプラインで `debug` エクスポーターを使用し、必要なリソース属性 (`container.id`、`process.pid`、`k8s.pod.uid` など) がテレメトリに含まれていることを確認します。

このプロセッサで使用される属性の詳細については、[Infrastructure Attribute Processor documentation][7] を参照します。

## 「team」属性を Datadog のチームタグにマッピングできない{#unable-to-map-team-attribute-to-datadog-team-tag}

**症状**: OpenTelemetry の設定でリソース属性として設定されているにもかかわらず、Datadog のログとトレースにチームタグが表示されません。

**原因**: OpenTelemetry のリソース属性は、`ddtags` 属性を使用して Datadog のタグ形式に明示的にマッピングする必要があります。

**解決策**:

OpenTelemetry Collector の transform プロセッサを使用して、チームのリソース属性を `ddtags` 属性にマッピングします:

```yaml
processors:
  transform/datadog_team_tag:
    metric_statements:
      - context: datapoint
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
    trace_statements:
      - context: span
        statements:
          - set(attributes["ddtags"], Concat(["team:", resource.attributes["team"]],""))
```

<div class="alert alert-info">置換 <code>resource.attributes["team"]</code> 設定で異なる場合は、実際の属性名に置き換えます (例:<code>resource.attributes["arm.team.name"]</code>).</div>

設定を確認するには:

1. OpenTelemetry Collector を再起動して変更を適用します。
2. テストログとトレースを生成します。
3. Datadog のログとトレースにチームタグが表示されるか確認します。
4. チームタグがフィルタリングやダッシュボードで期待どおりに機能することを確認します。

## [Containers](コンテナ) ページにコンテナタグが表示されない{#container-tags-not-appearing-on-containers-page}

**症状**: Datadog の [Containers] ページにコンテナタグが表示されず、コンテナの監視および管理機能に影響が出ています。

**原因**: コンテナのリソース属性が Datadog で想定されるコンテナメタデータ形式に正しくマッピングされていない場合に発生します。

**解決策**:

Agent の OTLP エンドポイントを使用する場合、コンテナメタデータを正しく関連付けるために、特定のリソース属性を設定する必要があります。詳細については、[Resource Attribute Mapping][4] を参照します。

設定を確認するには:

1. 生のトレースデータを確認し、コンテナ ID とタグが Datadog 形式に正しく変換されていることを確認します (例: `container.id` は `container_id` になる必要があります)。
2. コンテナメタデータが [Containers] ページに表示されることを確認します。

## APM でサービスまたはトレースメトリクスが表示されない{#services-or-trace-metrics-are-missing-in-apm}

**症状**: トレースは Datadog に到達していますが、サービスが [Catalog](カタログ) やサービスページに表示されないか、リクエスト率、エラー、レイテンシなどのトレースメトリクスが欠落しています。

**原因**: Datadog がトレースのメトリクスを受信していないか、トレースにサービスと環境を識別する情報がありません。

**解決策**: 使用している構成に該当する項目を確認します:

- **OTLP HTTP エクスポーターを使用するアップストリーム Collector**: `span_metrics` コネクタを追加します。これにより、[Catalog] とサービスページに必要なトレースメトリクスが生成されます。これは、トレースパイプラインのエクスポーターであり、Datadogにエクスポートするメトリクスパイプラインのレシーバーである必要があります。また、すべてのスパンをカウントするために、サンプリングの前にスパンを受信する必要があります。[Span metrics connector][10] および [Trace forward connector][15] を参照します。
- **Datadog Exporter を使用するアップストリーム Collector**: Datadog Connector を追加して、トレースメトリクスを計算します。これは、トレースパイプラインのエクスポーターであり、メトリクスパイプラインのレシーバーである必要があります。[Datadog Exporter and Connector][11] を参照します。
- **DDOT Collector または Agent の Collector**: 構成から Datadog Connector を削除しないようにします。これは、トレースパイプラインのエクスポーターであり、メトリクスパイプラインのレシーバーである必要があります。[Kubernetes への DDOT Collector のインストール][16] または [Agent の Collector のセットアップ][14] を参照します。
- **Agent の OTLP エンドポイント**: Agent はデフォルトでトレースメトリクスを計算します。Agent で APM が有効になっていることを確認します。また、SDK が `_dd.stats_computed` リソース属性を設定していないことも確認します。この属性は、Agent に計算をスキップするよう指示します。[Agent の OTLP エンドポイント][17] を参照します。
- **Collector を使用せずに OTLP インテークへ直接送信する SDK**: Datadog は、OTLP トレースインテークエンドポイントに送信されたトレースについて、デフォルトではトレースメトリクスを計算しません。`compute_stats=true` ヘッダーをエクスポーターの構成に追加します。インテークは受信したスパンからのみトレースメトリクスを計算するため、インテークに届く前にサンプリングすると、その値が低くなります。このヘッダーを Collector 内の `span_metrics` コネクタと組み合わせないようにします。[トレースエンドポイント][12] を参照します。
- **すべての構成**: `service.name` および `deployment.environment.name` リソース属性を設定します。`service.name` がないと、OpenTelemetry SDK は `unknown_service` のようなデフォルト名を報告します。[Unified service tagging][13] を参照します。

## [Catalog] とダッシュボードにメトリクスが表示されない{#missing-metrics-in-catalog-and-dashboards}

**症状**: メトリクスが適切に収集されているにもかかわらず、[Catalog] とダッシュボードに表示されません。

**原因**: これは通常、セマンティック規約が正しくないか、適切にマッピングされていないために発生します。

**解決策**:

設定を確認するには:

1. メトリクスが必要な [セマンティック規約][4] に従っていることを確認します。
2. メトリクス名が OpenTelemetry の命名規約に従っていることを確認します。
3. [メトリクスマッピングリファレンス][5] を参照して、メトリクスが Datadog 形式に正しく変換されていることを確認します。

<div class="alert alert-info">セマンティック規約を扱う際は、メトリクスの命名と属性について最新の OpenTelemetry 仕様に従っていることを確認します。</div>

## ポートバインディングエラーおよび接続失敗 {#port-binding-errors-and-connection-failures}

**症状**: Agent の Collector をデプロイする際にポートの競合やバインディングの問題が発生するか、アプリケーションが Agent の Collector に接続できません。

**原因**: 通常、ポート名の競合や誤ったポート設定、複数のサービスによる同じポートの使用が原因です。

**解決策**: 

Datadog Operator は、デフォルトで Agent の Collector をポート `4317` (名前は `otel-grpc`) と `4318` (名前は `otel-http`) にバインドします。

デフォルトのポートを明示的に上書きするには、`features.otelCollector.ports` パラメーターを使用します:

```yaml
# Enable Features
features:
  otelCollector:
    enabled: true
    ports:
      - containerPort: 4317
        hostPort: 4317
        name: otel-grpc
      - containerPort: 4318
        hostPort: 4318
        name: otel-http
```

<div class="alert alert-danger">ポートを構成する際 <code>4317</code> および <code>4318</code>には、デフォルトの名前 <code>otel-grpc</code> および <code>otel-http</code> をそれぞれ使用して、ポートの競合を避ける必要があります。</div>

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/opentelemetry/schema_semantics/hostname/
[3]: /ja/opentelemetry/schema_semantics/host_metadata/
[4]: /ja/opentelemetry/schema_semantics/semantic_mapping/
[5]: /ja/opentelemetry/schema_semantics/metrics_mapping/#metrics-mappings
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#readme
[7]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor#readme
[8]: https://pkg.go.dev/go.opentelemetry.io/otel/sdk/resource#WithContainerID
[9]: /ja/opentelemetry/config/hostname_tagging/#hostname-recommendations
[10]: /ja/opentelemetry/setup/collector_exporter/#span-metrics-connector
[11]: /ja/opentelemetry/setup/collector_exporter/datadog_exporter/
[12]: /ja/opentelemetry/setup/otlp_ingest/traces/
[13]: /ja/opentelemetry/correlate/#prerequisite-unified-service-tagging
[14]: /ja/opentelemetry/setup/agent/collector/
[15]: /ja/opentelemetry/setup/collector_exporter/#trace-forward-connector
[16]: /ja/opentelemetry/setup/ddot_collector/kubernetes/
[17]: /ja/opentelemetry/setup/otlp_ingest_in_the_agent/
[18]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[19]: /ja/opentelemetry/mapping/hostname/