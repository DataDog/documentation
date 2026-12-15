---
aliases:
- /ja/opentelemetry/schema_semantics/hostname/
further_reading:
- link: /opentelemetry/
  tag: ドキュメント
  text: Datadog における OpenTelemetry のサポート
title: OpenTelemetry のセマンティック規則からホスト名へのマッピング
---
## 概要 {#overview}

OpenTelemetry は、ホスト名に関連するリソース属性について、特定のセマンティック規則を定義しています。任意のシグナルタイプの OpenTelemetry Protocol (OTLP) ペイロードに既知のホスト名リソース属性が含まれている場合、Datadog はこれらの規則に従い、その値をホスト名として使用しようとします。デフォルトのホスト名解決アルゴリズムは、他の Datadog 製品との互換性を考慮して構築されていますが、必要に応じてオーバーライドできます。

このアルゴリズムは、Datadog OTLP インテーク、[Datadog Exporter][3]、[Datadog Agent の OTLP インジェストパイプライン][2]、および [Agent の Collector][5] で使用されます。Collector を実行すると、[リソース検出プロセッサ][1] がアルゴリズムに必要なリソース属性を追加します。パスごとのガイダンスについては、[Hostname and Tagging][4] を参照します。

## ホスト名を決定するために使用される規則 {#conventions-used-to-determine-the-hostname}

規則はリソース属性内で以下の順序でチェックされ、最初に有効なホスト名が使用されます。有効な規則が存在しない場合は、フォールバックホスト名ロジックが使用されます。このフォールバックロジックは製品によって異なります。

1. Datadog 固有の規則を確認します: `host` および `datadog.host.name`。
1. AWS、Azure、GCP のクラウドプロバイダー固有の規則を確認します。
1. Kubernetes 固有の規則を確認します。
1. 特定の規則が見つからない場合は、`host.id` および `host.name` にフォールバックします。

以下のセクションでは、各規則セットについて詳しく説明します。

### 一般的なホスト名のセマンティック規則 {#general-hostname-semantic-conventions}

`host` および `datadog.host.name` の規則は、Datadog 固有の規則です。これらは最初に考慮され、通常の OpenTelemetry セマンティック規則を使用して検出されたホスト名を上書きするために使用できます。まず `host` を確認し、`host` が設定されていない場合は `datadog.host.name` を確認します。

`datadog.host.name` 規則は名前空間が指定されており、他のベンダー固有の動作と競合しにくいため、優先して使用します。

OpenTelemetry Collector を使用する場合、`transform` プロセッサを使用して、パイプラインに `datadog.host.name` 規則を設定できます。例えば、特定のパイプライン上のすべてのメトリクス、トレース、ログでホスト名を `my-custom-hostname` に設定するには、以下の設定を使用します: 

```yaml
transform:
  metric_statements: &statements
    - context: resource
      statements:
        - set(attributes["datadog.host.name"], "my-custom-hostname")
  trace_statements: *statements # Use the same statements as in metrics
  log_statements:   *statements # Use the same statements as in metrics
```

パイプラインに `transform` プロセッサも追加します。

バックエンドでのホスト名の重複排除処理により、ホストのエイリアスが時折表示されることがあります。これが問題を引き起こす場合は、サポートにお問い合わせください。

### クラウドプロバイダー固有の規則{#cloud-provider-specific-conventions}

`cloud.provider`リソース属性は、クラウドプロバイダーを特定するために使用されます。各プラットフォームのホスト名を特定するために、追加のリソース属性が使用されます。`cloud.provider` または必要なリソース属性のいずれかが欠けている場合は、次の規則セットが確認されます。

#### Amazon Web Services{#amazon-web-services}

`cloud.provider` の値が `aws` である場合、以下の規則が確認されます: 

1. `aws.ecs.launchtype` を確認し、ペイロードが ECS Fargate タスクからのものかどうかを判断します。その場合、`task_arn` をタグ名、`aws.ecs.task.arn` を識別子として使用します。
1. それ以外の場合は、`host.id` をホスト名として使用します。これは EC2 インスタンス ID と一致します。

#### Google Cloud {#google-cloud}

`cloud.provider` の値が `gcp` である場合、以下の規則が確認されます: 

1. `host.name` と `cloud.account.id` の両方が利用可能で、想定される形式であることを確認し、`host.name` からプレフィックスを削除して、両方を組み合わせてホスト名にします。

#### Azure {#azure}

`cloud.provider` の値が `azure` である場合、以下の規則が確認されます: 

1. `host.id` が利用可能で、想定される形式である場合は、それをホスト名として使用します。
1. それ以外の場合は、`host.name` にフォールバックします。

### Kubernetes 固有の規則{#kubernetes-specific-conventions}

`k8s.node.name` とクラスター名が利用可能な場合、ホスト名は `<node name>-<cluster name>` に設定されます。`k8s.node.name` のみが利用可能な場合、ホスト名はノード名に設定されます。

クラスター名を取得するために、以下の規則が確認されます。

1. `k8s.cluster.name` を確認し、存在する場合はそれを使用します。
2. `cloud.provider` が `azure` に設定されている場合、`azure.resourcegroup.name` からクラスター名を抽出します。
3. `cloud.provider` が `aws` に設定されている場合、`ec2.tag.kubernetes.io/cluster/` で始まる最初のリソース属性からクラスター名を抽出します。

### `host.id`および `host.name` {#hostid-and-hostname}

上記の規則がいずれも存在しない場合、`host.id` および `host.name` リソース属性がそのまま使用され、ホスト名が決定されます。まず `host.id` が確認され、`host.id` が設定されていない場合は `host.name` が確認されます。

**注:**OpenTelemetry 仕様では、`host.id` および `host.name` に、特定の環境で他の Datadog 製品が使用するものと一致しない値が含まれる可能性があります。複数の Datadog 製品を使用して同じホストを監視する場合、整合性を確保するために `datadog.host.name` を使用してホスト名を上書きする必要がある場合があります。

## インフラストラクチャ属性プロセッサ{#infra-attributes-processor}

[インフラストラクチャ属性プロセッサ][6] は、ラベルやアノテーションに基づいて Kubernetes タグの抽出を自動化し、これらのタグをトレース、メトリクス、ログのリソース属性として割り当てます。インフラストラクチャ属性プロセッサでは、正しい属性とホスト名を抽出するために、以下の [属性][7] (`container.id` など) を設定する必要があります。

インフラストラクチャ属性プロセッサは、属性から抽出されたホスト名を Agent のホスト名で上書きするように構成することもできます。

```
processors:
 infraattributes:
   allow_hostname_override: true
```

**注**: この設定は、Agent の Collector でのみ利用可能です。

## フォールバックホスト名のロジック{#fallback-hostname-logic}

リソース属性に有効なホスト名が見つからない場合、動作はインジェストパスによって異なります。

{{< tabs >}}
{{% tab "Datadog Exporter" %}}

フォールバックホスト名のロジックが使用されます。このロジックは、Datadog Exporter が実行されているマシンについて、 
以下のソースを確認することで、他の Datadog 製品と互換性のあるホスト名を生成します。

1. Datadog Exporter 設定の `hostname` フィールド。
1. クラウドプロバイダーの API。
1. Kubernetes のホスト名。
1. 完全修飾ドメイン名。
1. オペレーティングシステムのホスト名。

これにより、[ゲートウェイデプロイ環境][1]で不正確なホスト名が生成される可能性があります。これを回避するには、パイプラインで `resource detection` プロセッサを使用し、ホスト名を正確に解決します。

[1]: https://opentelemetry.io/docs/collector/deployment/gateway/
{{% /tab %}}
{{% tab "Datadog Agent の OTLP インジェストパイプライン" %}}

Datadog Agent のホスト名が使用されます。詳細については、[Datadog はどのように Agent のホスト名を決定しますか?][1] を参照します。

[1]: /ja/agent/faq/how-datadog-agent-determines-the-hostname/
{{% /tab %}}
{{< /tabs >}}

## 無効なホスト名{#invalid-hostnames}

以下のホスト名は無効とみなされ、破棄されます。
- `0.0.0.0`
- `127.0.0.1`
- `localhost`
- `localhost.localdomain`
- `localhost6.localdomain6`
- `ip6-localhost`

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#resource-detection-processor
[2]: /ja/opentelemetry/interoperability/otlp_ingest_in_the_agent
[3]: /ja/opentelemetry/setup/collector_exporter/datadog_exporter/
[4]: /ja/opentelemetry/config/hostname_tagging/#hostname-recommendations
[5]: /ja/opentelemetry/migrate/ddot_collector/
[6]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor
[7]: https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol/otlp/components/processor/infraattributesprocessor#expected-attributes