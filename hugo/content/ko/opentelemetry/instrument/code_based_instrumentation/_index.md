---
aliases:
- /ko/opentelemetry/instrument/ddot_sdks/api_support/
- /ko/opentelemetry/instrument/dd_sdks/api_support/
- /ko/opentelemetry/instrument/dd_otel_sdks/api_support/
- /ko/opentelemetry/interoperability/api_support
- /ko/opentelemetry/instrument/api_support/
description: OpenTelemetry API를 사용하여 커스텀 스팬 및 속성을 생성합니다. 동일한 코드는 DDOT SDK와 업스트림 OpenTelemetry
  SDK에서 작동합니다.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/traces/
  tag: Documentation
  text: DDOT SDK를 사용한 OpenTelemetry Traces API
- link: https://opentelemetry.io/docs/languages/
  tag: 외부 사이트
  text: OpenTelemetry 언어 API 및 SDK
- link: /tracing/trace_collection/dynamic_instrumentation/
  tag: Documentation
  text: Dynamic Instrumentation으로 코드 변경 없이 스팬 추가
title: OpenTelemetry API를 사용한 코드 기반 계측
---
## Overview {#overview}

제로 코드 계측은 지원되는 프레임워크 및 라이브러리를 포함합니다. 비즈니스 작업이나 커스텀 속성과 같은 자체 코드에 대한 가시성을 추가하려면 OpenTelemetry API로 스팬을 생성합니다.

계측은 OpenTelemetry API에 의존합니다. 애플리케이션의 OpenTelemetry SDK는 해당 API를 구현하고 스팬을 내보냅니다. [자동 주입 또는 수동 설정][1]을 통해 DDOT SDK 또는 업스트림 OpenTelemetry SDK를 설치합니다. 이 페이지의 예제는 두 SDK 모두에서 동일한 API를 사용하므로 계측을 변경하지 않고도 SDK를 전환할 수 있습니다. 각 예제는 코드 뒤에 SDK별 초기화 내용을 나열합니다.

## API 선택 {#choose-an-api}

<span id="add-custom-metrics-and-logs"></span>
<span id="metrics-and-logs"></span>

- **[Traces API][6]**: 스팬 생성, 속성 추가 및 이벤트 기록. 이 페이지의 예제는 스팬을 다룹니다.
- **[Metrics API][8]**: DogStatsD의 대안으로 커스텀 애플리케이션 메트릭 전송.
- **[Logs API][9]**: Datadog 로그 주입의 대안으로 커스텀 애플리케이션 로그 전송.

각 참조는 언어 필터를 제공하며 DDOT SDK와 Datadog SDK를 다룹니다. 업스트림 OpenTelemetry SDK의 경우 [해당 언어에 대한 OpenTelemetry 문서][7]를 참조하세요.

## 스팬 생성 {#create-a-span}

애플리케이션의 종속성에 OpenTelemetry API를 추가한 다음, 트레이서를 가져와 스팬을 생성합니다. [언어 페이지][3]의 핵심 구성 및 SDK부터 시작합니다.

{{< programming-lang-wrapper langs="java,.net,nodejs,python,go" >}}

{{< programming-lang lang="java" >}}

종속성에 OpenTelemetry API(`io.opentelemetry:opentelemetry-api`)를 추가합니다. OpenTelemetry SDK를 추가하지 않습니다. DDOT SDK Java Agent 또는 업스트림 OpenTelemetry SDK Java Agent가 이를 제공합니다.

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

- **DDOT SDK**: 추가 설정이 필요 없습니다.
- **업스트림 OpenTelemetry SDK**: 추가 설정이 필요 없습니다.

{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}

.NET에서 OpenTelemetry 트레이싱 API는 `System.Diagnostics.ActivitySource`이며, 이는 .NET 런타임의 일부입니다.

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

- **DDOT SDK**: 추가 설정이 필요 없습니다.
- **업스트림 OpenTelemetry SDK**: `ActivitySource`의 이름을 `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES`에 등록합니다(예: `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES=MyCompany.MyApp`).

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

종속성에 OpenTelemetry API(`@opentelemetry/api`)를 추가합니다.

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

- **DDOT SDK**: 애플리케이션 시작 시 스팬을 생성하는 코드보다 먼저 DDOT SDK의 `TracerProvider`을 한 번 등록합니다.

  ```javascript
  const tracer = require('dd-trace')
  new tracer.TracerProvider().register()
  ```

- **업스트림 OpenTelemetry SDK**: 추가 설정이 필요 없습니다.

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

DDOT SDK와 업스트림 OpenTelemetry SDK 모두 OpenTelemetry API(`opentelemetry-api`)를 포함합니다.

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

- **DDOT SDK**: 추가 설정이 필요 없습니다.
- **업스트림 OpenTelemetry SDK**: 추가 설정이 필요 없습니다.

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

모듈에 OpenTelemetry API(`go.opentelemetry.io/otel`)를 추가합니다.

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

- **DDOT SDK**: `main` 시작 부분에서 DDOT SDK의 `TracerProvider`을 전역 트레이서 공급자로 설정합니다.

  ```go
  import ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"

  provider := ddotel.NewTracerProvider()
  defer provider.Shutdown()
  otel.SetTracerProvider(provider)
  ```

- **업스트림 OpenTelemetry SDK**: `otelc`은 빌드 시점에 업스트림 OpenTelemetry SDK를 설정합니다. [OpenTelemetry Go 컴파일 타임 계측](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation)을 참조하세요.

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

호출하는 함수에 컨텍스트를 전달하여 해당 스팬이 동일한 트레이스에 결합되도록 합니다. 속성 이름은 [OpenTelemetry Semantic Conventions][5]을 따릅니다(예: `http.request.method` 또는 `db.system.name`).

## 코드 변경 없이 스팬 추가 {#add-spans-without-code-changes}

<span id="datadog-specific-span-customization"></span>

애플리케이션 코드를 변경하거나 재배포하지 않고 Datadog에서 스팬을 추가하려면 [Dynamic Instrumentation][2]을 사용하세요. Dynamic Instrumentation은 DDOT SDK 및 DDOT SDK 애드온용 Datadog Agent와 함께 작동합니다.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/instrument/
[2]: /ko/tracing/trace_collection/dynamic_instrumentation/
[3]: /ko/opentelemetry/instrument/manually_managed_sdks/
[5]: https://opentelemetry.io/docs/specs/semconv/
[6]: /ko/opentelemetry/instrument/code_based_instrumentation/traces/
[7]: https://opentelemetry.io/docs/languages/
[8]: /ko/opentelemetry/instrument/code_based_instrumentation/metrics/
[9]: /ko/opentelemetry/instrument/code_based_instrumentation/logs/