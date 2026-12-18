---
aliases:
- /ja/opentelemetry/instrument/ddot_sdks/api_support/
- /ja/opentelemetry/instrument/dd_sdks/api_support/
- /ja/opentelemetry/instrument/dd_otel_sdks/api_support/
- /ja/opentelemetry/interoperability/api_support
- /ja/opentelemetry/instrument/api_support/
description: OpenTelemetry API を使用して、カスタムスパンと属性を作成します。同じコードが、DDOT SDK およびアップストリームの
  OpenTelemetry SDK で動作します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/traces/
  tag: ドキュメント
  text: DDOT SDK を使用した OpenTelemetry Traces API
- link: https://opentelemetry.io/docs/languages/
  tag: 外部サイト
  text: OpenTelemetry 言語 API および SDK
- link: /tracing/trace_collection/dynamic_instrumentation/
  tag: ドキュメント
  text: Dynamic Instrumentation を使用してコードを変更せずにスパンを追加する
title: OpenTelemetry API を使用したコードベースのインスツルメンテーション
---
## 概要 {#overview}

ゼロコードインスツルメンテーションは、サポートされているフレームワークとライブラリをカバーしています。ビジネスオペレーションやカスタム属性など、独自のコードに可視性を追加するには、OpenTelemetry API を使用してスパンを作成します。

インスツルメンテーションは OpenTelemetry API に依存しています。アプリケーション内の OpenTelemetry SDK がその API を実装し、スパンをエクスポートします。[自動インジェクションまたは手動セットアップ][1]を使用して、DDOT SDK またはアップストリームの OpenTelemetry SDK をインストールします。このページの例ではどちらの SDK でも同じ API を使用しているため、インスツルメンテーションを変更することなく SDK を切り替えることができます。各例では、コードの後に SDK 固有の初期化があれば記載しています。

## API を選択 {#choose-an-api}

<span id="add-custom-metrics-and-logs"></span>
<span id="metrics-and-logs"></span>

- **[Traces API][6]**: スパンの作成、属性の追加、イベントの記録を行います。このページの例ではスパンについて説明しています。
- **[Metrics API][8]**: DogStatsD の代替として、カスタムアプリケーションメトリクスを送信します。
- **[Logs API][9]**: Datadog ログインジェクションの代替手段として、カスタムアプリケーションログを送信します。

各リファレンスには言語フィルターがあり、DDOT SDK と Datadog SDK の両方について説明しています。アップストリーム OpenTelemetry SDK を使用する場合は、[お使いの言語の OpenTelemetry ドキュメント][7]を参照してください。

## スパンを作成する{#create-a-span}

アプリケーションの依存関係に OpenTelemetry API を追加し、トレーサーを取得してスパンを作成します。[言語ページ][3]にあるコア設定と SDK から始めます。

{{< programming-lang-wrapper langs="java,.net,nodejs,python,go" >}}

{{< programming-lang lang="java" >}}

OpenTelemetry API (`io.opentelemetry:opentelemetry-api`) を依存関係に追加します。OpenTelemetry SDK は追加しないようにします。DDOT SDK Java エージェントまたはアップストリーム OpenTelemetry SDK Java エージェントが提供します。

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.StatusCode;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

Tracer tracer = GlobalOpenTelemetry.getTracer("my-instrumentation");

Span span = tracer.spanBuilder("process-order").startSpan();
try (Scope scope = span.makeCurrent()) {
    span.setAttribute("order.id", orderId);
    processOrder(orderId);
} catch (Exception e) {
    span.recordException(e);
    span.setStatus(StatusCode.ERROR);
    throw e;
} finally {
    span.end();
}
```

- **DDOT SDK**: 追加のセットアップは不要です。
- **アップストリーム OpenTelemetry SDK**: 追加のセットアップは不要です。

{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}

.NET では、OpenTelemetry トレーシング API は `System.Diagnostics.ActivitySource` であり、これは .NET ランタイムの一部です。

```csharp
using System.Diagnostics;

public static class Telemetry
{
    public static readonly ActivitySource Source = new("MyCompany.MyApp");
}

using (Activity? activity = Telemetry.Source.StartActivity("process-order"))
{
    activity?.SetTag("order.id", orderId);
    ProcessOrder(orderId);
}
```

- **DDOT SDK**: 追加のセットアップは不要です。
- **アップストリーム OpenTelemetry SDK**: `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES` を使用して `ActivitySource` の名前を登録します(例: `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES=MyCompany.MyApp`)。

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

OpenTelemetry API (`@opentelemetry/api`) を依存関係に追加します。

```javascript
const { trace, SpanStatusCode } = require('@opentelemetry/api')

const otelTracer = trace.getTracer('my-instrumentation')

otelTracer.startActiveSpan('process-order', (span) => {
  try {
    span.setAttribute('order.id', orderId)
    processOrder(orderId)
  } catch (err) {
    span.recordException(err)
    span.setStatus({ code: SpanStatusCode.ERROR })
    throw err
  } finally {
    span.end()
  }
})
```

- **DDOT SDK**: アプリケーションの開始時に、スパンを作成するコードより前に、DDOT SDK の `TracerProvider` を一度登録します:

  ```javascript
  const tracer = require('dd-trace')
  new tracer.TracerProvider().register()
  ```

- **アップストリーム OpenTelemetry SDK**: 追加のセットアップは不要です。

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

DDOT SDK とアップストリーム OpenTelemetry SDK は、どちらも OpenTelemetry API (`opentelemetry-api`) を含んでいます。

```python
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

tracer = trace.get_tracer(__name__)

with tracer.start_as_current_span("process-order") as span:
    span.set_attribute("order.id", order_id)
    try:
        process_order(order_id)
    except Exception as e:
        span.record_exception(e)
        span.set_status(Status(StatusCode.ERROR))
        raise
```

- **DDOT SDK**: 追加のセットアップは不要です。
- **アップストリーム OpenTelemetry SDK**: 追加のセットアップは不要です。

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

OpenTelemetry API (`go.opentelemetry.io/otel`) をモジュールに追加します。

```go
import (
    "context"

    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/codes"
)

func processOrderWithSpan(ctx context.Context, orderID string) error {
    tracer := otel.Tracer("my-instrumentation")
    ctx, span := tracer.Start(ctx, "process-order")
    defer span.End()

    span.SetAttributes(attribute.String("order.id", orderID))
    if err := processOrder(ctx, orderID); err != nil {
        span.RecordError(err)
        span.SetStatus(codes.Error, err.Error())
        return err
    }
    return nil
}
```

- **DDOT SDK**: `main` の開始時に、DDOT SDK の `TracerProvider` をグローバルトレーサープロバイダーとして設定します:

  ```go
  import ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"

  provider := ddotel.NewTracerProvider()
  defer provider.Shutdown()
  otel.SetTracerProvider(provider)
  ```

- **アップストリーム OpenTelemetry SDK**: `otelc` は、ビルド時にアップストリーム OpenTelemetry SDK をセットアップします。[OpenTelemetry Go コンパイル時インスツルメンテーション](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation)を参照してください。

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

呼び出す関数にコンテキストを渡すことで、それらのスパンが同じトレースに結合されるようにします。属性名には、[OpenTelemetry Semantic Conventions][5] に従い、`http.request.method` や `db.system.name` などを使用します。

## コードを変更せずにスパンを追加する{#add-spans-without-code-changes}

<span id="datadog-specific-span-customization"></span>

アプリケーションコードを変更または再デプロイせずに Datadog からスパンを追加するには、[Dynamic Instrumentation][2] を使用します。Dynamic Instrumentation は、DDOT SDK および DDOT SDK アドオン用の Datadog Agent と連携します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/
[2]: /ja/tracing/trace_collection/dynamic_instrumentation/
[3]: /ja/opentelemetry/instrument/manually_managed_sdks/
[5]: https://opentelemetry.io/docs/specs/semconv/
[6]: /ja/opentelemetry/instrument/code_based_instrumentation/traces/
[7]: https://opentelemetry.io/docs/languages/
[8]: /ja/opentelemetry/instrument/code_based_instrumentation/metrics/
[9]: /ja/opentelemetry/instrument/code_based_instrumentation/logs/