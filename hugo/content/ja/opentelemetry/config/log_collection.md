---
aliases:
- /ja/opentelemetry/integrations/log_collection/
- /ja/opentelemetry/collector_exporter/log_collection
further_reading:
- link: /opentelemetry/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
- link: /opentelemetry/correlate/logs_and_traces/
  tag: ドキュメント
  text: OpenTelemetry のトレースとログの関連付け
title: ログ収集
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/log_collection.png" alt="OpenTelemetry から送信された情報ログ" style="width:100%;" >}}

ファイルからログを収集するには、OpenTelemetry Collector で [filelog レシーバー][1] を設定し、データを Datadog にエクスポートするログパイプラインに含めます。

詳細については、[filelog レシーバー][1] に関する OpenTelemetry プロジェクトのドキュメントを参照します。


## セットアップ {#setup}

{{< tabs >}}
{{% tab "ホスト" %}}

収集対象のログファイルと同じホストにデプロイされたコレクターの場合、コレクター設定で収集するログファイルのパスを指定します。

```yaml
receivers:
  filelog:
    include_file_path: true
    poll_interval: 500ms
    include:
      - /var/log/*/app.log
    operators:
      - type: json_parser
      # Layout must match log timestamp format. If this section is removed, timestamp will correspond to the time of log intake by Datadog.
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```


{{% /tab %}}

{{% tab "Kubernetes" %}}

`values.yaml` に以下の行を追加します。

```yaml
presets:
  logsCollection:
    enabled: true
    includeCollectorLogs: true
```

filelog レシーバーはファイルパスへのアクセス権限を必要とします。このプリセットは、`/var/log/pods` 用の必要なボリュームをコレクターコンテナにマウントし、`/var/log/pods/*/*/*.log` からすべてのログを収集します。プリセットで指定される設定の全リストについては、[Kubernetes の重要なコンポーネント][1] を参照します。

コレクター設定では、さまざまな形式に基づいてログを解析するための一連のオペレーターを設定します。

```yaml
filelog:
    include:
      - /var/log/pods/*/*/*.log
    exclude:
      - /var/log/pods/abc/*.log
    operators:
      - type: json_parser
      - type: trace_parser
        trace_id:
          parse_from: attributes.trace_id
        span_id:
          parse_from: attributes.span_id
        trace_flags:
          parse_from: attributes.trace_flags
      - type: time_parser
        parse_from: attributes.time
        layout: '%Y-%m-%dT%H:%M:%S%z'
```

[1]: https://opentelemetry.io/docs/kubernetes/collector/components/#filelog-receiver
{{% /tab %}}

{{< /tabs >}}

### ログ統合パイプラインを有効にする {#activate-log-integration-pipelines}

Datadog の[ログ統合パイプライン][4]は、Java、Python、PostgreSQL、Kafka などの一般的なテクノロジーのログを解析します。パイプラインは、`source` タグがそのテクノロジーと一致するログを処理します。OpenTelemetry で収集されたログには、Datadog が `source` タグにマッピングする `datadog.log.source` リソース属性がない限り、汎用的な `source:otlp_log_ingestion` タグが付けられます。

ベストプラクティスとして、アプリケーションとミドルウェアを問わず、Datadog にログが送信されるすべてのワークロードに `datadog.log.source` を設定します。対応する統合パイプラインのソースを使用し、アプリケーションにはその言語 (`java`、`go`、`python`、`nodejs`、`csharp`) を、ミドルウェアには統合のログソース (`postgresql`、`mysql`、`redis`、`kafka`、`nginx`) を指定します。これは DDOT (Datadog Distribution of OpenTelemetry) SDK (ソフトウェア開発キット) とアップストリームの OpenTelemetry SDK のどちらを使用する場合も、OTLP (OpenTelemetry Protocol) 経由でエクスポートされたログと Collector がファイルから読み取るログのどちらについても同様に機能します。

{{< tabs >}}
{{% tab "Kubernetes" %}}

各ワークロードのポッドテンプレートに注釈を付けます: 

```yaml
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/datadog.log.source: postgresql
```

`extract.otel_annotations` が `true` の場合、`k8sattributes` プロセッサーは `resource.opentelemetry.io/*` ポッドの注釈をリソース属性に変換します。ログパイプラインにプロセッサーを追加し、各ログをそのポッドに関連付けます: 

```yaml
processors:
  k8sattributes:
    extract:
      otel_annotations: true
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
service:
  pipelines:
    logs:
      receivers: [otlp, filelog]
      processors: [k8sattributes, batch]
```

`/var/log/pods` から読み取られたログの場合、filelog レシーバーの `container` オペレーターがログファイルのパスから `k8s.pod.uid` を抽出します。

{{% /tab %}}
{{% tab "ホスト" %}}

Collector がファイルから読み取るログについては、テクノロジーごとに 1 つのレシーバーを使用して、filelog レシーバーの `resource` 設定で属性を設定します: 

```yaml
receivers:
  filelog/postgresql:
    include: [/var/log/postgresql/*.log]
    resource:
      datadog.log.source: postgresql
```

OpenTelemetry SDK でインストルメント化されたアプリケーションの場合は、アプリケーションの環境で属性を設定します: 

```shell
OTEL_RESOURCE_ATTRIBUTES=datadog.log.source=java
```

{{% /tab %}}
{{< /tabs >}}

統合パイプラインは、そのテクノロジーのデフォルトのログ形式を解析します。カスタムログ形式や、filelog レシーバーのオペレーターによって変更されたログ行は、パイプラインの解析ルールと一致しない場合があります。

### カスタムタグ {#custom-tags}
Datadog のカスタムタグをログに追加するには、ログに `ddtags` 属性を設定します。例えば、[transform processor][3] を使用して次のように設定できます: 

```yaml
processors:
  transform:
    log_statements:
      - context: log
        statements:
          - set(attributes["ddtags"], "first_custom:tag, second_custom:tag")
```

## 収集されたデータ {#data-collected}

設定されたファイルからのログ。


## ログ出力の例 {#example-logging-output}

```
ResourceLog #0
Resource SchemaURL: https://opentelemetry.io/schemas/1.6.1
Resource attributes:
     -> k8s.container.name: Str(loadgenerator)
     -> k8s.namespace.name: Str(otel-staging)
     -> k8s.pod.name: Str(opentelemetry-demo-loadgenerator-d8c4d699d-ztt98)
     -> k8s.container.restart_count: Str(1)
     -> k8s.pod.uid: Str(92bf09ed-0db9-4f69-a9d6-1dadf12e01aa)
     -> k8s.pod.ip: Str(192.168.55.78)
     -> cloud.provider: Str(aws)
     -> cloud.platform: Str(aws_ec2)
     -> cloud.region: Str(us-east-1)
     -> cloud.account.id: Str(XXXXXXXXX)
     -> cloud.availability_zone: Str(us-east-1c)
     -> host.id: Str(i-0368add8e328c28f7)
     -> host.image.id: Str(ami-08a2e6a8e82737230)
     -> host.type: Str(m5.large)
     -> host.name: Str(ip-192-168-53-115.ec2.internal)
     -> os.type: Str(linux)
     -> k8s.daemonset.uid: Str(6d6fef61-d4c7-4226-9b7b-7d6b893cb31d)
     -> k8s.daemonset.name: Str(opentelemetry-collector-agent)
     -> k8s.node.name: Str(ip-192-168-53-115.ec2.internal)
     -> kube_app_name: Str(opentelemetry-collector)
     -> kube_app_instance: Str(opentelemetry-collector)
     -> k8s.pod.start_time: Str(2023-11-20T12:53:23Z)
ScopeLogs #0
ScopeLogs SchemaURL:
InstrumentationScope
LogRecord #0
ObservedTimestamp: 2023-11-20 13:02:04.332021519 +0000 UTC
Timestamp: 2023-11-20 13:01:46.095736502 +0000 UTC
SeverityText:
SeverityNumber: Unspecified(0)
Body: Str( return wrapped_send(self, request, **kwargs))
Attributes:
     -> log.file.path: Str(/var/log/pods/otel-staging_opentelemetry-demo-loadgenerator-d8c4d699d-ztt98_92bf09ed-0db9-4f69-a9d6-1dadf12e01aa/loadgenerator/1.log)
     -> time: Str(2023-11-20T13:01:46.095736502Z)
     -> logtag: Str(F)
     -> log.iostream: Str(stderr)
Trace ID:
Span ID:
Flags: 0
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor
[4]: /ja/logs/log_configuration/pipelines/?tab=source#integration-pipelines