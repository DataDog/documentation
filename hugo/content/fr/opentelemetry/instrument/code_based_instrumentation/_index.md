---
aliases:
- /fr/opentelemetry/instrument/ddot_sdks/api_support/
- /fr/opentelemetry/instrument/dd_sdks/api_support/
- /fr/opentelemetry/instrument/dd_otel_sdks/api_support/
- /fr/opentelemetry/interoperability/api_support
- /fr/opentelemetry/instrument/api_support/
description: Créez des spans et des attributs personnalisés avec l'API OpenTelemetry.
  Le même code fonctionne avec les SDK DDOT et les SDK OpenTelemetry amont.
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/traces/
  tag: Documentation
  text: API Traces OpenTelemetry avec les SDK DDOT
- link: https://opentelemetry.io/docs/languages/
  tag: Site externe
  text: API et SDK de langage OpenTelemetry
- link: /tracing/trace_collection/dynamic_instrumentation/
  tag: Documentation
  text: Ajouter des spans sans modifier le code avec Dynamic Instrumentation
title: Instrumentation basée sur le code avec l'API OpenTelemetry
---
## Présentation {#overview}

L'instrumentation sans code couvre les frameworks et bibliothèques pris en charge. Pour améliorer la visibilité sur votre propre code, notamment sur les opérations métier ou les attributs personnalisés, créez des spans avec l'API OpenTelemetry.

Votre instrumentation dépend de l'API OpenTelemetry. Le SDK OpenTelemetry de votre application implémente cette API et exporte les spans. Installez un SDK DDOT ou un SDK OpenTelemetry amont avec [l'injection automatique ou la configuration manuelle][1]. Les exemples de cette page utilisent la même API avec l'un ou l'autre SDK, vous pouvez donc changer de SDK sans modifier votre instrumentation. Chaque exemple liste toute initialisation spécifique au SDK après le code.

## Choisissez une API {#choose-an-api}

<span id="add-custom-metrics-and-logs"></span>
<span id="metrics-and-logs"></span>

- **[API Traces][6]** : Créez des spans, ajoutez des attributs et enregistrez des événements. Les exemples de cette page couvrent les spans.
- **[API Metrics][8]** : Envoyez des métriques d'application personnalisées, comme alternative à DogStatsD.
- **[API Logs][9]** : Envoyez des logs d'application personnalisés, comme alternative à l'injection de logs Datadog.

Chaque référence couvre les SDK DDOT et les SDK Datadog, avec un filtre de langue. Avec les SDK OpenTelemetry amont, consultez la [documentation OpenTelemetry pour votre langage][7].

## Créer un span {#create-a-span}

Ajoutez l'API OpenTelemetry aux dépendances de votre application, puis obtenez un traceur et créez des spans. Commencez par la configuration de base et le SDK sur la [page consacrée à votre langage][3].

{{< programming-lang-wrapper langs="java,.net,nodejs,python,go" >}}

{{< programming-lang lang="java" >}}

Ajoutez l'API OpenTelemetry (`io.opentelemetry:opentelemetry-api`) à vos dépendances. N'ajoutez pas le SDK OpenTelemetry. L'agent Java du SDK DDOT ou l'agent Java du SDK OpenTelemetry amont le fournit.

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

- **SDK DDOT** : Aucune configuration supplémentaire.
- **SDK OpenTelemetry amont** : Aucune configuration supplémentaire.

{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}

Dans .NET, l'API de traçage OpenTelemetry est `System.Diagnostics.ActivitySource`, qui fait partie du runtime .NET.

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

- **SDK DDOT** : Aucune configuration supplémentaire.
- **SDK OpenTelemetry amont** : Enregistrez le nom de votre `ActivitySource` avec `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES`, par exemple `OTEL_DOTNET_AUTO_TRACES_ADDITIONAL_SOURCES=MyCompany.MyApp`.

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

Ajoutez l'API OpenTelemetry (`@opentelemetry/api`) à vos dépendances.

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

- **SDK DDOT** : Enregistrez le `TracerProvider` du SDK DDOT une fois au démarrage de l'application, avant le code qui crée des spans :

  ```javascript
  const tracer = require('dd-trace')
  new tracer.TracerProvider().register()
  ```

- **SDK OpenTelemetry amont** : Aucune configuration supplémentaire.

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

Le SDK DDOT et le SDK OpenTelemetry amont incluent tous deux l'API OpenTelemetry (`opentelemetry-api`).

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

- **SDK DDOT** : Aucune configuration supplémentaire.
- **SDK OpenTelemetry amont** : Aucune configuration supplémentaire.

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

Ajoutez l'API OpenTelemetry (`go.opentelemetry.io/otel`) à votre module.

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

- **SDK DDOT** : Au démarrage de `main`, définissez le `TracerProvider` du SDK DDOT comme fournisseur de traceur global :

  ```go
  import ddotel "github.com/DataDog/dd-trace-go/v2/ddtrace/opentelemetry"

  provider := ddotel.NewTracerProvider()
  defer provider.Shutdown()
  otel.SetTracerProvider(provider)
  ```

- **SDK OpenTelemetry amont** : `otelc` configure le SDK OpenTelemetry amont au moment de la compilation. Consultez [l'instrumentation au moment de la compilation OpenTelemetry Go](https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation).

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

Transmettez le contexte aux fonctions que vous appelez afin que leurs spans rejoignent la même trace. Pour les noms d'attributs, suivez les [Conventions sémantiques OpenTelemetry][5], par exemple `http.request.method` ou `db.system.name`.

## Ajouter des spans sans modifier le code {#add-spans-without-code-changes}

<span id="datadog-specific-span-customization"></span>

Pour ajouter des spans depuis Datadog sans modifier ni redéployer le code de l'application, utilisez [Dynamic Instrumentation][2]. Dynamic Instrumentation fonctionne avec les SDK DDOT et le Datadog Agent pour les modules complémentaires du SDK DDOT.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/
[2]: /fr/tracing/trace_collection/dynamic_instrumentation/
[3]: /fr/opentelemetry/instrument/manually_managed_sdks/
[5]: https://opentelemetry.io/docs/specs/semconv/
[6]: /fr/opentelemetry/instrument/code_based_instrumentation/traces/
[7]: https://opentelemetry.io/docs/languages/
[8]: /fr/opentelemetry/instrument/code_based_instrumentation/metrics/
[9]: /fr/opentelemetry/instrument/code_based_instrumentation/logs/