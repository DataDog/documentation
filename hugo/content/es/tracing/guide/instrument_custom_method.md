---
description: Aprenda a agregar instrumentación personalizada a métodos y funciones
  para obtener una visibilidad detallada de su lógica de negocio y el rendimiento
  de su aplicación.
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3 minutos
  text: Alertar sobre latencia p99 anómala de un servicio de base de datos
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2 minutos
  text: Comparar la latencia de un servicio con la semana anterior
- link: /tracing/guide/slowest_request_daily/
  tag: 3 minutos
  text: Depurar la traza más lenta en el punto de conexión más lento de un servicio
    web
- link: /tracing/guide/
  tag: ''
  text: Todas las guías
- link: https://learn.datadoghq.com/courses/create-custom-spans-and-tags
  tag: Centro de aprendizaje
  text: Crear tramos y etiquetas de tramo personalizados con APM
title: Instrumentar un método personalizado para obtener una visibilidad profunda
  de su lógica de negocio
---
_8 minutos para completar_

{{< img src="tracing/guide/custom_span/custom_span_1_cropped.png" alt="Analytics View" style="width:90%;">}}

<div class="alert alert-danger">Esta página describe el uso de OpenTracing para instrumentar aplicaciones de forma personalizada. OpenTracing está obsoleto. Los conceptos presentados aquí siguen siendo válidos, pero, en su lugar, siga las instrucciones y los ejemplos de <a href="/tracing/trace_collection/otel_instrumentation/">Instrumentación personalizada con OpenTelemetry</a> para su lenguaje. </div>

Para brindarle una visibilidad profunda de su lógica de negocio, Datadog APM le permite personalizar los tramos que conforman sus trazas según sus necesidades e implementación. Esto le permite rastrear cualquier método en su base de código e incluso componentes específicos dentro de los métodos. Puede usar esto para optimizar y monitorear áreas críticas de su aplicación con la granularidad que mejor le funcione.

Datadog instrumenta muchos marcos de trabajo de forma predeterminada, como servicios web, bases de datos y cachés, y le permite instrumentar su propia lógica de negocio para tener la visibilidad exacta que necesita. Al crear tramos para métodos, puede optimizar los tiempos y rastrear errores usando el gráfico de llamas y los monitores de APM.

## Instrumentación de su código {#instrumenting-your-code}

**Siga el ejemplo para instrumentar su código**.

Estos ejemplos explican cómo realizar el seguimiento de todo el método `BackupLedger.write` para medir su tiempo de ejecución y estado. `BackupLedger.write` es una acción que guarda el estado actual de un libro mayor de transacciones en la memoria antes de realizar una llamada a una base de datos de pagos para registrar un nuevo cargo al cliente. Esto sucede cuando se accede al punto de conexión `charge` del servicio de pagos:

{{< img src="tracing/guide/custom_span/custom_span_2_cropped.png" alt="Analytics View" style="width:90%;">}}

El tramo `http.request POST /charge/` tarda mucho tiempo sin tener ningún tramo secundario directo. Esta es una señal de que esta solicitud requiere instrumentación adicional para comprender mejor su comportamiento. Dependiendo del lenguaje de programación que esté utilizando, necesita decorar sus funciones de manera diferente:
{{< programming-lang-wrapper langs="java,python,ruby,go,nodejs,.NET,php" >}}
{{< programming-lang lang="java" >}}

En Java, Datadog APM le permite instrumentar su código para generar tramos personalizados, ya sea mediante el uso de decoradores de métodos o instrumentando bloques de código específicos.

**Instrumente un método con un decorador**:

Este ejemplo añade un tramo al método `BackupLedger.write`, el cual agrega nuevas filas a un libro mayor de transacciones. Se añade un tramo para rastrear todas las transacciones registradas como una sola unidad.

```java
import datadog.trace.api.Trace

public class BackupLedger {

  // Use @Trace annotation to trace custom methods
  @Trace
  public void write(List<Transaction> transactions) {
    for (Transaction transaction : transactions) {
      ledger.put(transaction.getId(), transaction);
    }

    // [...]
  }
}
```

**Instrumente un bloque de código específico**:

Este ejemplo añade tramos secundarios al tramo `BackupLedger.write` creado anteriormente. Este método añade un tramo secundario para cada transacción en el libro mayor y una [etiqueta personalizada][1] con el ID de transacción específico.

```java
import datadog.trace.api.Trace;
import io.opentracing.Scope;
import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

public class BackupLedger {

  // Use `@Trace` annotation to trace custom methods
  @Trace
  public void write(List<Transaction> transactions) {
    for (Transaction transaction : transactions) {
      // Use `GlobalTracer` to trace blocks of inline code
      Tracer tracer = GlobalTracer.get();
      // Note: The scope in the try with resource block below
      // will be automatically closed at the end of the code block.
      // If you do not use a try with resource statement, you need
      // to call scope.close().
      try (Scope scope = tracer.buildSpan("BackupLedger.persist").startActive(true)) {
        // Add custom metadata to the span
        scope.span().setTag("transaction.id", transaction.getId());
        ledger.put(transaction.getId(), transaction);
      }
    }

    // [...]
  }
}
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

En Python, Datadog APM le permite instrumentar su código para generar tramos personalizados, ya sea mediante el uso de decoradores de métodos o instrumentando bloques de código específicos.

**Instrumente un método con un decorador**:

Este ejemplo añade un tramo al método `BackupLedger.write`, el cual agrega nuevas filas a un libro mayor de transacciones. Se añade un tramo para rastrear todas las transacciones registradas como una sola unidad.

```python
from ddtrace import tracer

class BackupLedger:

    # Use `tracer.wrap` decorator to trace custom methods
    @tracer.wrap()
    def write(self, transactions):
        for transaction in transactions:
            self.ledger[transaction.id] = transaction

        # [...]
```

**Instrumente un bloque de código específico**:

Este ejemplo añade tramos secundarios al tramo `BackupLedger.write` creado anteriormente. Este método añade un tramo secundario para cada transacción en el libro mayor y una [etiqueta personalizada][1] con el ID de transacción específico.

```python
from ddtrace import tracer

class BackupLedger:

    # Use `tracer.wrap` decorator to trace custom methods
    @tracer.wrap()
    def write(self, transactions):
        for transaction in transactions:
            # Use `tracer.trace` context manager to trace blocks of inline code
            with tracer.trace('BackupLedger.persist') as span:
                # Add custom metadata to the "persist_transaction" span
                span.set_tag('transaction.id', transaction.id)
                self.ledger[transaction.id] = transaction

        # [...]
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

  En Ruby, Datadog APM le permite instrumentar su código para generar tramos personalizados instrumentando bloques de código específicos.

  Este ejemplo crea un nuevo tramo para la llamada al método `BackupLedger.write` y un tramo secundario para cada transacción registrada en el libro mayor con una [etiqueta personalizada][1] con el ID de transacción específico.

```ruby
require 'ddtrace'

class BackupLedger

  def write(transactions)
    # Use global `Datadog::Tracing.trace` to trace blocks of inline code
    Datadog::Tracing.trace('BackupLedger.write') do |method_span|
      transactions.each do |transaction|
        Datadog::Tracing.trace('BackupLedger.persist') do |span|
          # Add custom metadata to the "persist_transaction" span
          span.set_tag('transaction.id', transaction.id)
          ledger[transaction.id] = transaction
        end
      end
    end

    # [...]
  end
end
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

  En Go, Datadog APM le permite instrumentar su código para generar tramos personalizados instrumentando bloques de código específicos.

  Este ejemplo crea un nuevo tramo para cada transacción registrada en el libro mayor y añade una [etiqueta personalizada][1] con el ID de transacción específico al tramo.

  {{% tracing-go-v2 %}}

```go
package ledger

import (
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
)

// [...]

func (bl *BackupLedger) write(ctx context.Context, transactions []*Transaction) (err error) {
  // Trace the `write` function and capture the error if present
  span, ctx := tracer.StartSpanFromContext(ctx, "BackupLedger.write")
  defer func() {
    span.Finish(tracer.WithError(err))
  }()

  for _, t := range transactions {
    if err := bl.persistTransaction(ctx, t); err != nil {
      return err
    }
  }
  return nil
}

// persistTransaction is an inner function you may want to Trace. You can use the
// same approach as before because the `ctx` you pass down includes out-of-the-box span
// references to create a parent/child relationships.
func (bl *BackupLedger) persistTransaction(ctx context.Context, transaction *Transaction) error {
  id := transaction.ID
  span, _ := tracer.StartSpanFromContext(ctx, "BackupLedger.persist", tracer.Tag("transaction_id", id))
  defer span.Finish()

  if t, ok := bl.transactions[id]; ok {
    return errors.New("duplicate entry")
  }
  bl.transactions[id] = transaction
  return nil
}
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[2]: /es/tracing/trace_collection/custom_instrumentation/go/migration

{{< /programming-lang >}}
{{< programming-lang lang="nodejs" >}}

  En Node.js, Datadog APM le permite instrumentar su código para generar tramos personalizados mediante la instrumentación de bloques de código específicos.

Este ejemplo crea un nuevo tramo para la llamada al método `BackupLedger.write` y un tramo secundario para cada transacción registrada en el libro mayor con una [etiqueta personalizada][1] con el ID de transacción específico.

```javascript
const tracer = require('dd-trace')

function write (transactions) {
  // Use `tracer.trace` context manager to trace blocks of inline code
  tracer.trace('BackupLedger.write', () => {
    for (const transaction of transactions) {
      tracer.trace('BackupLedger.persist' , (span) => {
        // Add custom metadata to the "persist_transaction" span
        span.setTag('transaction.id', transaction.id)
        this.ledger[transaction.id] = transaction
      })
    }
  })

  // [...]
}
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

  En .NET, Datadog APM le permite instrumentar su código para generar tramos personalizados mediante la instrumentación de bloques de código específicos.

Este ejemplo crea un nuevo tramo para cada transacción registrada en el libro mayor y añade una [etiqueta personalizada][1] con el ID de transacción específico al tramo.

```csharp
using Datadog.Trace;

public void Write(List<Transaction> transactions)
{
    // Use global tracer to trace blocks of inline code
    using (var scope = Tracer.Instance.StartActive("BackupLedger.write"))
    {
        foreach (var transaction in transactions)
        {
            using (var scope = Tracer.Instance.StartActive("BackupLedger.persist"))
            {
                // Add custom metadata to the span
                scope.Span.SetTag("transaction.id", transaction.Id);
                this.ledger[transaction.Id] = transaction;
            }
        }
    }

    // [...]
}
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

En PHP, Datadog APM le permite instrumentar su código para generar tramos personalizados, ya sea mediante el uso de envoltorios de métodos o mediante la instrumentación de bloques de código específicos.

**Instrumente un método con un envoltorio**:

Este ejemplo añade un tramo al método `BackupLedger.write`, el cual agrega nuevas filas a un libro mayor de transacciones. Se agrega un tramo para rastrear todas las transacciones registradas como una sola unidad mediante el uso de la función `DDTrace\trace_method()`.

```php
<?php
  class BackupLedger {

    public function write(array $transactions) {
      foreach ($transactions as $transaction) {
        $this->transactions[$transaction->getId()] = $transaction;
      }

      # [...]
    }
  }

  // For ddtrace < v0.47.0 use \dd_trace_method()
  \DDTrace\trace_method('BackupLedger', 'write', function (\DDTrace\SpanData $span) {
    // SpanData::$name defaults to 'ClassName.methodName' if not set (>= v0.47.0)
    $span->name = 'BackupLedger.write';
    // SpanData::$resource defaults to SpanData::$name if not set (>= v0.47.0)
    $span->resource = 'BackupLedger.write';
    $span->service = 'php';
  });
?>
```

**Instrumente un bloque de código específico**:

Este ejemplo añade tramos secundarios al tramo `BackupLedger.write` creado anteriormente. Este método añade un tramo secundario para cada transacción en el libro mayor y una [etiqueta personalizada][1] con el ID de transacción específico.

```php
<?php
  class BackupLedger {

    public function write(array $transactions) {
      foreach ($transactions as $transaction) {
        // Use global tracer to trace blocks of inline code
        $span = \DDTrace\start_span();
        $span->name = 'BackupLedger.persist';

        // Add custom metadata to the span
        $span->meta['transaction.id'] = $transaction->getId();
        $this->transactions[$transaction->getId()] = $transaction;

        // Close the span
        \DDTrace\close_span();
      }

      # [...]
    }
  }

  // For ddtrace < v0.47.0 use \dd_trace_method()
  \DDTrace\trace_method('BackupLedger', 'write', function (\DDTrace\SpanData $span) {
    // SpanData::$name defaults to 'ClassName.methodName' if not set (>= v0.47.0)
    $span->name = 'BackupLedger.write';
    // SpanData::$resource defaults to SpanData::$name if not set (>= v0.47.0)
    $span->resource = 'BackupLedger.write';
    $span->service = 'php';
  });
?>
```

[1]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Aproveche la interfaz de usuario de Datadog para ver sus nuevos tramos personalizados {#leverage-the-datadog-ui-to-see-your-new-custom-spans}

Ahora que ha instrumentado su lógica de negocio, es momento de ver los resultados en la interfaz de usuario de Datadog APM.

1. Vaya a [{{< ui >}}Catalog{{< /ui >}}][1] y haga clic en el servicio al que agregó tramos personalizados para abrir su página de servicio. En la página del servicio, haga clic en el **recurso específico** que agregó, cambie el filtro de tiempo a `The past 15 minutes` y desplácese hacia abajo hasta la tabla de resumen de tramo:

    {{< img src="tracing/guide/custom_span/custom_span_3.png" alt="Tabla de resumen de tramo" style="width:90%;">}}

La tabla de resumen de tramo proporciona información agregada sobre los tramos que conforman sus trazas. Aquí puede identificar los tramos que se repiten una cantidad anormal de veces, lo que indica alguna ineficiencia en los bucles o en el acceso a la base de datos (como el problema de [`n+1`][2]).

2. Desplácese hacia abajo hasta el {{< ui >}}Traces list{{< /ui >}} y haga clic en una de sus trazas.

    {{< img src="tracing/guide/custom_span/custom_span_4_cropped.png" alt="Analytics View" style="width:90%;">}}

Ahora ha agregado correctamente tramos personalizados a su base de código, haciéndolos disponibles en el gráfico de llamas y en [App Analytics][3]. Este es el primer paso para aprovechar al máximo las herramientas de Datadog. Ahora puede [agregar etiquetas personalizadas a sus tramos][4] para hacerlos aún más potentes.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services
[2]: https://bojanv91.github.io/posts/2018/06/select-n-1-problem
[3]: https://app.datadoghq.com/apm/traces?viz=timeseries
[4]: /es/tracing/trace_collection/custom_instrumentation/otel_instrumentation/