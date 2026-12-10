---
title: Code-Based Instrumentation with the OpenTelemetry API
description: Create custom spans and attributes with the OpenTelemetry API. The same code works with DDOT SDKs and upstream OpenTelemetry SDKs.
aliases:
    - /opentelemetry/instrument/ddot_sdks/api_support/
    - /opentelemetry/instrument/dd_sdks/api_support/
    - /opentelemetry/instrument/dd_otel_sdks/api_support/
    - /opentelemetry/interoperability/api_support
    - /opentelemetry/instrument/api_support/
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/traces/'
      text: 'OpenTelemetry Traces API with DDOT SDKs'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/languages/'
      text: 'OpenTelemetry language APIs and SDKs'
      tag: 'External Site'
    - link: '/tracing/trace_collection/dynamic_instrumentation/'
      text: 'Add spans without code changes with Dynamic Instrumentation'
      tag: 'Documentation'
---

## Overview

Zero-code instrumentation covers the supported frameworks and libraries. To add visibility into your own code, such as business operations or custom attributes, create spans with the OpenTelemetry API.

Your instrumentation depends on the OpenTelemetry API. The OpenTelemetry SDK in the application implements that API and exports the spans. Install a DDOT SDK or an upstream OpenTelemetry SDK with [automatic injection or manual setup][1]. The examples below use the same API with either OpenTelemetry SDK, so you can switch OpenTelemetry SDKs without changing your instrumentation; initialization specific to an OpenTelemetry SDK is shown separately.

## Create a span

Add the OpenTelemetry API to your application's dependencies, then get a tracer and create spans. Start from the core configuration and the OpenTelemetry SDK of your [language page][3].

{{< programming-lang-wrapper langs="java,.net,nodejs,python,go" >}}

{{< programming-lang lang="java" >}}

Add the OpenTelemetry API, `io.opentelemetry:opentelemetry-api`, to your dependencies. Don't add the OpenTelemetry SDK: the DDOT SDK Java agent or the upstream OpenTelemetry SDK Java agent provides it.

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

- **DDOT SDK**: no additional setup.
- **Upstream OpenTelemetry SDK**: no additional setup.

{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}

In .NET, the OpenTelemetry tracing API is `System.Diagnostics.ActivitySource`, part of the .NET runtime.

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

- **DDOT SDK**: no additional setup.
- **Upstream OpenTelemetry SDK**: register the name of your `ActivitySource` with `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES`, for example `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES=MyCompany.MyApp`.

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

Add the OpenTelemetry API, `@opentelemetry/api`, to your dependencies.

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

- **DDOT SDK**: register the DDOT SDK's `TracerProvider` once, at the start of the application, before the code that creates spans:

  ```javascript
  const tracer = require('dd-trace')
  new tracer.TracerProvider().register()
  ```

- **Upstream OpenTelemetry SDK**: no additional setup.

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

The OpenTelemetry API, `opentelemetry-api`, comes with the DDOT SDK and the upstream OpenTelemetry SDK.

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

- **DDOT SDK**: no additional setup.
- **Upstream OpenTelemetry SDK**: no additional setup.

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

Add the OpenTelemetry API, `go.opentelemetry.io/otel`, to your module.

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

- **DDOT SDK**: set the DDOT SDK's `TracerProvider` as the global one, at the start of `main`:

  ```go
  import ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"

  provider := ddotel.NewTracerProvider()
  defer provider.Shutdown()
  otel.SetTracerProvider(provider)
  ```

- **Upstream OpenTelemetry SDK**: `otelc` sets up the upstream OpenTelemetry SDK at build time; see the [OpenTelemetry Go compile-time instrumentation](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation).

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

Pass the context to the functions you call, so their spans join the same trace. Follow the [OpenTelemetry Semantic Conventions][5] for attribute names, for example `http.request.method` or `db.system.name`.

## Metrics and logs

For custom metrics and logs with DDOT SDKs, see the [OpenTelemetry Metrics API][8], [OpenTelemetry Logs API][9], and [OpenTelemetry Traces API][6] references. With upstream OpenTelemetry SDKs, see the [OpenTelemetry documentation for your language][7].

## Datadog-specific span customization

With DDOT SDKs and the Datadog Agent for the DDOT SDK add-ons, [Dynamic Instrumentation][2] lets you add spans from Datadog without changing or redeploying application code.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[2]: /tracing/trace_collection/dynamic_instrumentation/
[3]: /opentelemetry/instrument/manually_managed_sdks/
[5]: https://opentelemetry.io/docs/specs/semconv/
[6]: /opentelemetry/instrument/code_based_instrumentation/traces/
[7]: https://opentelemetry.io/docs/languages/
[8]: /opentelemetry/instrument/code_based_instrumentation/metrics/
[9]: /opentelemetry/instrument/code_based_instrumentation/logs/
