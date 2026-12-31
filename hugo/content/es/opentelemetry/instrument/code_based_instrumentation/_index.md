---
aliases:
- /es/opentelemetry/instrument/ddot_sdks/api_support/
- /es/opentelemetry/instrument/dd_sdks/api_support/
- /es/opentelemetry/instrument/dd_otel_sdks/api_support/
- /es/opentelemetry/interoperability/api_support
- /es/opentelemetry/instrument/api_support/
description: Cree tramos y atributos personalizados con la API de OpenTelemetry. El
  mismo código funciona con los SDK de DDOT y los SDK de OpenTelemetry upstream.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/traces/
  tag: Documentación
  text: API de Traces de OpenTelemetry con SDK de DDOT
- link: https://opentelemetry.io/docs/languages/
  tag: Sitio externo
  text: API y SDK de lenguajes de OpenTelemetry
- link: /tracing/trace_collection/dynamic_instrumentation/
  tag: Documentación
  text: Agregue tramos sin cambios de código con Dynamic Instrumentation
title: Instrumentación basada en código con la API de OpenTelemetry
---
## Descripción general {#overview}

La instrumentación sin código cubre los frameworks y bibliotecas compatibles. Para agregar visibilidad a su propio código, como operaciones comerciales o atributos personalizados, cree tramos con la API de OpenTelemetry.

Su instrumentación depende de la API de OpenTelemetry. El SDK de OpenTelemetry en su aplicación implementa esa API y exporta los tramos. Instale un SDK de DDOT o un SDK de OpenTelemetry upstream con [inyección automática o configuración manual][1]. Los ejemplos en esta página utilizan la misma API con cualquiera de los SDK, por lo que puede cambiar de SDK sin modificar su instrumentación. Cada ejemplo enumera cualquier inicialización específica del SDK después del código.

## Elija una API {#choose-an-api}

<span id="add-custom-metrics-and-logs"></span>
<span id="metrics-and-logs"></span>

- **[API de Traces][6]**: Cree tramos, agregue atributos y registre eventos. Los ejemplos en esta página cubren los tramos.
- **[API de Metrics][8]**: Envíe métricas de aplicación personalizadas, como alternativa a DogStatsD.
- **[API de registros][9]**: Envíe registros de aplicación personalizados, como alternativa a la inyección de registros de Datadog.

Cada referencia cubre los SDK de DDOT y los SDK de Datadog, con un filtro de lenguaje. Con los SDK de OpenTelemetry upstream, consulte la [documentación de OpenTelemetry para su lenguaje][7].

## Crear un tramo {#create-a-span}

Agregue la API de OpenTelemetry a las dependencias de su aplicación, luego obtenga un rastreador y cree tramos. Comience desde la configuración principal y el SDK en su [página de lenguaje][3].

{{< programming-lang-wrapper langs="java,.net,nodejs,python,go" >}}

{{< programming-lang lang="java" >}}

Agregue la API de OpenTelemetry (`io.opentelemetry:opentelemetry-api`) a sus dependencias. No agregue el SDK de OpenTelemetry. El agente Java del SDK de DDOT o el agente Java del SDK de OpenTelemetry upstream lo proporcionan.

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

- **SDK de DDOT**: Sin configuración adicional.
- **SDK de OpenTelemetry upstream**: Sin configuración adicional.

{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}

En .NET, la API de rastreo de OpenTelemetry es `System.Diagnostics.ActivitySource`, la cual es parte del tiempo de ejecución de .NET.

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

- **SDK de DDOT**: Sin configuración adicional.
- **SDK de OpenTelemetry upstream**: Registre el nombre de su `ActivitySource` con `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES`, por ejemplo `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES=MyCompany.MyApp`.

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

Agregue la API de OpenTelemetry (`@opentelemetry/api`) a sus dependencias.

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

- **SDK de DDOT**: Registre el `TracerProvider` del SDK de DDOT una vez al inicio de la aplicación, antes del código que crea tramos:

  ```javascript
  const tracer = require('dd-trace')
  new tracer.TracerProvider().register()
  ```

- **SDK de OpenTelemetry upstream**: Sin configuración adicional.

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

Tanto el SDK de DDOT como el SDK de OpenTelemetry upstream incluyen la API de OpenTelemetry (`opentelemetry-api`).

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

- **SDK de DDOT**: Sin configuración adicional.
- **SDK de OpenTelemetry upstream**: Sin configuración adicional.

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

Agregue la API de OpenTelemetry (`go.opentelemetry.io/otel`) a su módulo.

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

- **SDK de DDOT**: Al inicio de `main`, establezca el `TracerProvider` del SDK de DDOT como el proveedor de rastreador global:

  ```go
  import ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"

  provider := ddotel.NewTracerProvider()
  defer provider.Shutdown()
  otel.SetTracerProvider(provider)
  ```

- **SDK de OpenTelemetry upstream**: `otelc` configura el SDK de OpenTelemetry upstream en tiempo de compilación. Consulte [instrumentación en tiempo de compilación de OpenTelemetry Go](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation).

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

Pase el contexto a las funciones que llame para que sus tramos formen parte de la misma traza. Para los nombres de atributos, siga las [Convenciones Semánticas de OpenTelemetry][5], por ejemplo `http.request.method` o `db.system.name`.

## Agregue tramos sin realizar cambios en el código {#add-spans-without-code-changes}

<span id="datadog-specific-span-customization"></span>

Para agregar tramos de Datadog sin cambiar ni volver a desplegar el código de la aplicación, utilice [Dynamic Instrumentation][2]. Dynamic Instrumentation funciona con los SDK de DDOT y el Datadog Agent para los complementos del SDK de DDOT.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/instrument/
[2]: /es/tracing/trace_collection/dynamic_instrumentation/
[3]: /es/opentelemetry/instrument/manually_managed_sdks/
[5]: https://opentelemetry.io/docs/specs/semconv/
[6]: /es/opentelemetry/instrument/code_based_instrumentation/traces/
[7]: https://opentelemetry.io/docs/languages/
[8]: /es/opentelemetry/instrument/code_based_instrumentation/metrics/
[9]: /es/opentelemetry/instrument/code_based_instrumentation/logs/