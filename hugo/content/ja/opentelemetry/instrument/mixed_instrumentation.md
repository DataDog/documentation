---
aliases:
- /ja/opentelemetry/guide/otel_api_tracing_interoperability
- /ja/opentelemetry/interoperability/otel_api_tracing_interoperability/
description: OpenTelemetry SDK で計測されたサービスと、Datadog SDK で計測されたサービスを並行して実行します。トレースのつながりとサービスの識別情報の一貫性を保ち、テレメトリを一度だけ収集します。
further_reading:
- link: /tracing/trace_collection/trace_context_propagation/
  tag: ドキュメント
  text: トレースコンテキストの伝播
- link: /opentelemetry/instrument/migrate/
  tag: ドキュメント
  text: 既存の計測の移行
- link: /opentelemetry/guide/combining_otel_and_datadog_metrics/
  tag: ドキュメント
  text: OpenTelemetry と Datadog メトリクスの組み合わせ
title: OpenTelemetry と Datadog ネイティブ計測の混在
---
## 概要 {#overview}

移行中など、多くの環境では次の両方の種類の計測が使われています:

- **Datadog ネイティブ計測**: Datadog セマンティクスを使用し、Datadog プロトコル経由で Datadog Agent に送信する Datadog SDK。
- **OpenTelemetry 計測**: OpenTelemetry セマンティック規約を使用し、OTLP 経由で OpenTelemetry Collector に送信する DDOT SDK またはアップストリームの OpenTelemetry SDK。

Datadog は、両方を同じトレース、サービスマップ、およびサービスページに表示します。このページを使用して、トレースを接続し、サービスの一貫性を保ち、テレメトリを一度だけ収集するようにします。

## プロセスごとに 1 つの SDK を実行します{#run-one-sdk-per-process}

各サービスに対して、Datadog SDK または OpenTelemetry SDK のいずれかを選択します。アプリケーションプロセスごとに 1 つの SDK を実行し、両方を同時に実行しないようにします。

Kubernetes 上で OpenTelemetry Operator が OpenTelemetry SDK を注入する場合、ポッドテンプレートに `admission.datadoghq.com/enabled: "false"` ラベルを追加します。このラベルにより、Datadog Admission Controller が Datadog SDK も注入するのを防ぎます。[OpenTelemetry Operator による自動注入][1] を参照します。

Datadog SDK も OpenTelemetry API を実装しています。OpenTelemetry API でインストルメントされたコードは、Datadog SDK、DDOT SDK、およびアップストリームの OpenTelemetry SDK と連携します。サービスがある SDK から別の SDK に移行しても、コードを変更する必要はありません。Datadog SDK については、[コードベースのカスタムインストルメンテーション][2] を参照します。OpenTelemetry SDK については、[OpenTelemetry API を使用したコードベースのインストルメンテーション][3] を参照します。

## トレースの接続を維持する{#keep-the-traces-connected}

Datadog SDK および OpenTelemetry SDK でインストルメントされたサービスのトレースは、[W3C Trace Context][4] (`tracecontext`) によってつながったままになります。すべての伝播設定に `tracecontext` と `baggage` を含めます: `DD_TRACE_PROPAGATION_STYLE`、`DD_TRACE_PROPAGATION_STYLE_EXTRACT`、`DD_TRACE_PROPAGATION_STYLE_INJECT`、および `OTEL_PROPAGATORS`。

SDK はデフォルトでこれらのスタイルを伝播します:

- **Datadog SDK**: すべての Datadog SDK の最近のバージョンは、`datadog`、`tracecontext`、`baggage` を抽出して挿入します。.NET 用 Datadog SDK は、バージョン 2.22.0 から `tracecontext` を挿入します。
- **OpenTelemetry SDK**: OpenTelemetry SDK は、OpenTelemetry Operator によって構成された DDOT SDK を含め、`tracecontext` および `baggage` プロパゲーターを使用します。アップストリームの OpenTelemetry SDK は Datadog ヘッダーを読み取らないため、`tracecontext` が Datadog SDK との唯一のリンクとなります。

Datadog SDK を使用している一部のサービスが、古いバージョンなどで `datadog` スタイルのみを伝播する場合、DDOT SDK を使用しているサービスで `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage` を設定します。これらの DDOT SDK は、両方のスタイルを読み書きするようになります。

RUM セッションおよび Synthetic テストも、W3C Trace Context を通じて OpenTelemetry でインストルメントされたサービスのトレースに接続します。[RUM とトレースの相関][5] を参照します。

## サービスの同一性を維持する{#keep-a-consistent-service-identity}

Datadog で 1 つのサービスとして表示されるように、両方の種類の計測で同じサービス名、環境、およびバージョンを指定します。各 Datadog SDK の設定は、OpenTelemetry リソース属性にマッピングされます:

| Datadog SDK ([統合サービスタグ付け][6]) | OpenTelemetry SDK (リソース属性) |
|---|---|
| `DD_SERVICE` | `service.name` (例: `OTEL_SERVICE_NAME` | から)
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Kubernetes ラベル `tags.datadoghq.com/service`、`env`、および `version` | OpenTelemetry の [Kubernetes リソース属性の規約][7] に従った、`resource.opentelemetry.io/service.name` などの Kubernetes ポッドアノテーション|

サービスを OpenTelemetry SDK に移行する際は、既存の `DD_SERVICE` から `service.name` を取得します。そうしないと、Datadog 上で新しいサービスとして表示されます。

## 両方の命名規則でクエリする{#query-both-naming-conventions}

両方の種類のサービスをそれぞれの命名規則でカバーするモニター、SLO、ダッシュボードを、たとえばトレースメトリクス名ごとに 1 つのクエリを使用して構築します。Datadog SDK と OpenTelemetry SDK では、同じデータに対して異なる名前が使用される場合があります:

- **Datadog APM オペレーション名とトレースメトリクス**: たとえば、Python 用 Datadog SDK は `trace.flask.request.hits` を生成し、Python 用 DDOT SDK は `trace.http.server.request.hits` を生成します。
- **Datadog APM リソース名**: OpenTelemetry SDK は OpenTelemetry セマンティック規約に従います。たとえば、HTTP クライアントスパンは `GET` のようにメソッドのみを使用します。
- **スパン属性**: たとえば、Datadog SDK は `http.status_code` を使用し、OpenTelemetry SDK は `http.response.status_code` を使用します。
- **ランタイムメトリクス**: Datadog SDK は Datadog ランタイムメトリクスを生成します。OpenTelemetry SDK は、`jvm.memory.used` のような OpenTelemetry ランタイムメトリクスを生成します。

メトリクスについては、[OpenTelemetry と Datadog メトリクスの組み合わせ][8] を参照します。移行ページの [変更点][9] セクションに違いが記載されています。

## 各シグナルを一度だけ収集する {#collect-each-signal-once}

Datadog Agent と OpenTelemetry Collector は、同じノード上で並行して実行できます。Datadog Agent は、Datadog SDK を使用するサービスと DDOT SDK の Datadog 固有の機能に対応します。OpenTelemetry Collector は OTLP テレメトリを受信します。各サービスのテレメトリを、いずれか一方を通じて送信します:

- **トレースおよびトレースメトリクス**: Datadog Agent は、Datadog SDK を使用するサービスのトレースメトリクスを計算します。OpenTelemetry Collector の Datadog コネクタは、OpenTelemetry SDK を使用するサービスのトレースメトリクスを計算します。同じスパンを両方に送信するとトレースメトリクスが二重にカウントされるため、送信しないでください。
- **ログ**: 各コンテナのログは、Datadog Agent または OpenTelemetry Collector の `file_log` レシーバーのいずれかを使用して、一度だけ収集します。もう一方が収集するコンテナは除外します。
- **メトリクス**: 各ノードのインフラストラクチャメトリクスは、Datadog Agent または OpenTelemetry Collector を使用して、一度だけ収集します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/automatic_injection/
[2]: /ja/tracing/trace_collection/custom_instrumentation/
[3]: /ja/opentelemetry/instrument/code_based_instrumentation/
[4]: https://www.w3.org/TR/trace-context/
[5]: /ja/opentelemetry/correlate/rum_and_traces/
[6]: /ja/getting_started/tagging/unified_service_tagging/
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /ja/opentelemetry/guide/combining_otel_and_datadog_metrics/
[9]: /ja/opentelemetry/instrument/migrate/#what-changes