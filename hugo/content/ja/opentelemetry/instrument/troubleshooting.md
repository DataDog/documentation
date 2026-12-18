---
description: DDOT SDK およびアップストリームの OpenTelemetry SDK (OpenTelemetry Operator によって注入、または手動で管理)
  を使用した OpenTelemetry インストルメンテーションの問題を解決します。
further_reading:
- link: /opentelemetry/troubleshooting/
  tag: ドキュメント
  text: 'OpenTelemetry のトラブルシューティング: OpenTelemetry Collector、ホスト名、タグ'
- link: /tracing/troubleshooting/tracer_startup_logs/
  tag: ドキュメント
  text: 起動ログ
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/automatic/
  tag: 外部サイト
  text: OpenTelemetry Operator の自動インストルメンテーションのトラブルシューティング
title: アプリケーションインストルメンテーションのトラブルシューティング
---
## 概要 {#overview}

このページでは、[OpenTelemetry Operator による自動注入][1]または[手動で管理する OpenTelemetry SDK][2]のいずれかの設定方法で発生したアプリケーションインストルメンテーションの問題を解決する方法を説明します。OpenTelemetry Collector、ホスト名、タグの問題については、[OpenTelemetry のトラブルシューティング][3]を参照します。

まず、OpenTelemetry SDK の実際に適用されている構成 (OTLP エンドポイント、プロトコル、有効なシグナル) を確認します。DDOT SDK を使用している場合は、[起動ログ][4]を確認します。構成ログだけでは、テレメトリが配信されていることは確認できません。

## OpenTelemetry Operator が OpenTelemetry SDK を注入しない{#the-opentelemetry-operator-doesnt-inject-the-opentelemetry-sdk}

**症状**: ポッドが OpenTelemetry SDK なしで起動します。`opentelemetry-auto-instrumentation-*` initコンテナおよび`OTEL_*`環境変数が存在しません。

**解決策**:

- **アノテーションの場所**: `instrumentation.opentelemetry.io/inject-<language>`アノテーションを、Deployment 自体のメタデータではなく、**ポッドテンプレート** (`spec.template.metadata.annotations`) に配置します。
- **ポッドの再起動**: アノテーションの追加後、または `Instrumentation` リソースの変更後に、`kubectl rollout restart deployment/my-app -n my-namespace` などを使用してポッドを再起動します。OpenTelemetry Operator は、ポッドの作成時にのみ SDK を注入します。
- **`Instrumentation`リソース**: ワークロードのネームスペースに `Instrumentation` リソースを作成するか、アノテーションで `<namespace>/<instrumentation-name>` として指定します。ネームスペースに複数の `Instrumentation` リソースがある場合は、アノテーションで 1 つを指定する必要があります。
- **OpenTelemetry Operator の健全性**: OpenTelemetry Operator とその admission webhook が稼働していることを確認します。注入エラーがないか、OpenTelemetry Operator のログを確認します。Webhook には証明書が必要で、通常は cert-manager から取得します。

## スパンが重複している{#spans-are-duplicated}

**症状**: 各リクエストで、同じ操作に対して 2 つのトレースまたは 2 つのスパンが生成されるか、同じ名前のサービスが 2 つ生成されます。

**原因**: 同じコードに対して 2 つの OpenTelemetry SDK またはインストルメンテーションが実行されています。

**解決策**: アプリケーションプロセスごとに 1 つの OpenTelemetry SDK を実行します。

- **Datadog Admission Controller と OpenTelemetry Operator**: どちらも同じポッドに SDK を注入しています。Datadog Admission Controller (Datadog Operator、Single Step Instrumentation) が Datadog SDK を注入しないよう、ポッドテンプレートに `admission.datadoghq.com/enabled: "false"` ラベルを追加します。これはアノテーションではなく、ラベルである必要があります。
- **注入された OpenTelemetry SDK とバンドルされた OpenTelemetry SDK**: アプリケーションにはすでに OpenTelemetry SDK (例: OpenTelemetry Spring Boot starter) が含まれており、OpenTelemetry Operator が別の SDK を注入しています。これらのワークロードでは、`inject-<language>` の代わりに `instrumentation.opentelemetry.io/inject-sdk` を使用するか、バンドルされた SDK を削除します。
- **インストルメンテーションライブラリ**: アプリケーションが、DDOT SDK もインストルメントするライブラリに対して、アップストリームの OpenTelemetry インストルメンテーションライブラリを登録しています。[アップストリームの OpenTelemetry インストルメンテーションライブラリの使用][5]を参照します。

## テレメトリが OpenTelemetry Collector に到達しない{#no-telemetry-reaches-the-opentelemetry-collector}

**症状**: 起動ログには OpenTelemetry SDK が表示されていますが、トレース、メトリクス、ログが OpenTelemetry Collector や Datadog に到達していません。

**解決策**:

- **エンドポイントとプロトコル**: `OTEL_EXPORTER_OTLP_PROTOCOL` をポートと一致させます。ポート `4318` は HTTP 経由の OTLP、ポート `4317` は gRPC 経由の OTLP です。Python 用のアップストリーム OpenTelemetry SDK は、デフォルトで `grpc` を使用します。Node.js 用の DDOT SDK は `http/json` のみをサポートしています。各[言語ページ][2]でサポートされているプロトコルを参照します。
- **DDOT SDK 変数**: `OTEL_TRACES_EXPORTER=otlp` および DDOT SDK を有効にするその他の変数を設定します。これらがないと、DDOT SDK はトレースを OpenTelemetry Collector ではなく Datadog Agent に送信します。
- **到達可能性**: Kubernetes では、OpenTelemetry SDK の送信先を、各ノードで実行される `daemon` OpenTelemetry Collector の Service に設定します。ネットワークポリシーによってトラフィックがブロックされていないことを確認します。

## APM でサービスまたはトレースメトリクスが表示されない{#services-or-trace-metrics-are-missing-in-apm}

**症状**: トレースは Datadog に到達していますが、サービスが Catalog に表示されないか、そのリクエスト率、エラー、レイテンシーが表示されません。

**解決策**:

- **DDOT SDK を使用したトレースメトリクス**: OpenTelemetry Collector が各サービスのトレースメトリクスを 1 回だけ計算するように `OTEL_TRACES_SPAN_METRICS_ENABLED=false` を設定します。
- **OpenTelemetry Collector パイプライン**: パイプラインに Datadog exporter を伴う Datadog connector、または OTLP HTTP exporter を伴う span metrics connector があることを確認します。OpenTelemetry のトラブルシューティングにある[APM でサービスまたはトレースメトリクスが表示されない][6]を参照します。

## サービス名、バージョン、または環境が正しくない{#the-service-name-version-or-environment-is-wrong}

**症状**: サービスが `unknown_service` として表示されるか、誤った名前で表示されるか、バージョンや環境が表示されません。

**解決策**:

- **`service.name`**: `OTEL_SERVICE_NAME` 環境変数で設定するか、Kubernetes では `resource.opentelemetry.io/service.name` ポッドアノテーションで設定します。
- **`service.version`**: Kubernetes では、OpenTelemetry の[Kubernetes リソース属性の規約][7]に従い、コンテナイメージタグから取得するようにします。それ以外の場合は、`OTEL_RESOURCE_ATTRIBUTES` で設定します。
- **`deployment.environment.name`**: `OTEL_RESOURCE_ATTRIBUTES`、または `Instrumentation` リソースの `resource.resourceAttributes` に設定します。

## トレースが Datadog のセマンティクスを使用する{#traces-use-datadog-semantics}

**症状**: DDOT SDK のスパンには、`http.response.status_code` などの OpenTelemetry 属性ではなく、`http.status_code` などの Datadog 属性が含まれます。

**解決策**: DDOT SDK を有効にする他の変数とともに `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` を設定します。[言語ページ][2]に記載されている最小バージョン以上を使用します。

## ログが重複している、トレースと関連付けられていない、または解析されていない{#logs-are-duplicated-not-correlated-with-traces-or-not-parsed}

**症状**: 同じログ行が Datadog に 2 回表示される、ログにトレース ID がない、または属性が解析されていません。

**解決策**:

- **重複したログ**: `DD_LOGS_OTEL_ENABLED=true` を使用すると、.NET および Python 用の DDOT SDK は `ILogger` と `logging` のログも OTLP 経由でエクスポートします。これにより、標準出力から収集されたログが重複します。これらの言語では `DD_LOGS_OTEL_ENABLED=false` を設定します。
- **DDOT SDK でトレース ID がない**: `DD_LOGS_INJECTION=true`を設定します。Node.js では、`DD_LOGS_OTEL_ENABLED=true`によってログインジェクションが無効になるため、`DD_LOGS_OTEL_ENABLED=false`も設定します。Datadog が解析ルールなしでトレース ID とスパン ID を読み取れるように、JSON 形式でログを出力します。
- **解析されない**: Datadog の[ログ統合パイプライン][8]を有効にするには、`datadog.log.source`リソース属性(例: `java`)を設定します。Kubernetes では、`resource.opentelemetry.io/datadog.log.source`ポッドアノテーションを使用します。

## Datadog 固有の機能が動作しない {#datadog-specific-capabilities-dont-work}

**症状**: トレース、メトリクス、ログは機能しているにもかかわらず、Continuous Profiler、Live Debugger、Dynamic Instrumentation、または Data Streams Monitoring にデータが表示されません。

**解決策**: 

- **OpenTelemetry SDK**: これらの機能には、アップストリームの OpenTelemetry SDK ではなく、DDOT SDK が必要です。
- **Datadog Agent**: アプリケーションからポート `8126`でアクセスできる Datadog Agent に `DD_AGENT_HOST`を設定します。Datadog Agent は、Remote Configuration をプロキシし、これらの機能のデータを転送します。
- **機能ごとの変数**: 各機能に対応する変数を使って有効にします(例: `DD_PROFILING_ENABLED=true`)。各機能の要件については、[機能の互換性][9]を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/automatic_injection/
[2]: /ja/opentelemetry/instrument/manually_managed_sdks/
[3]: /ja/opentelemetry/troubleshooting/
[4]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[5]: /ja/opentelemetry/instrument/instrumentation_libraries/
[6]: /ja/opentelemetry/troubleshooting/#services-or-trace-metrics-are-missing-in-apm
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups