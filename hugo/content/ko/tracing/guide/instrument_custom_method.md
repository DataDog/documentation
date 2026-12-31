---
description: 메서드와 함수에 사용자 지정 계측을 추가하여 비즈니스 로직과 애플리케이션 성능에 대한 상세한 가시성을 확보하는 방법을 알아보세요.
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3분
  text: 데이터베이스 서비스의 비정상적인 p99 지연 시간에 대한 경보 설정
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2분
  text: 서비스의 지연 시간을 지난주와 비교
- link: /tracing/guide/slowest_request_daily/
  tag: 3분
  text: 웹 서비스의 가장 느린 엔드포인트에서 가장 느린 트레이스 디버깅
- link: /tracing/guide/
  tag: ''
  text: 모든 가이드
- link: https://learn.datadoghq.com/courses/create-custom-spans-and-tags
  tag: 학습 센터
  text: APM으로 사용자 지정 스팬 및 스팬 태그 생성
title: 사용자 지정 메서드를 계측하여 비즈니스 로직에 대한 심층 가시성 확보
---
_완료까지 8분 소요_

{{< img src="tracing/guide/custom_span/custom_span_1_cropped.png" alt="Analytics View" style="width:90%;">}}

<div class="alert alert-danger">이 페이지에서는 OpenTracing을 사용하여 애플리케이션을 사용자 지정 계측하는 방법을 설명합니다. OpenTracing은 더 이상 사용되지 않습니다. 여기에 제시된 개념은 여전히 적용되지만, 대신 사용 중인 언어에 대한 <a href="/tracing/trace_collection/otel_instrumentation/">OpenTelemetry를 사용한 사용자 지정 계측</a> 지침과 예제를 따르세요. </div>

비즈니스 로직에 대한 심층적인 가시성을 제공하기 위해 Datadog APM은 필요와 구현에 따라 트레이스를 구성하는 스팬을 사용자 지정할 수 있도록 지원합니다. 이를 통해 코드베이스의 모든 메서드와 메서드 내의 특정 구성 요소까지도 트레이싱할 수 있습니다. 이를 사용하여 애플리케이션의 중요한 영역을 원하는 세분성으로 최적화하고 모니터링할 수 있습니다.

Datadog은 웹 서비스, 데이터베이스, 캐시와 같은 많은 프레임워크를 즉시 계측하며, 사용자가 직접 비즈니스 로직을 계측하여 필요한 정확한 가시성을 확보할 수 있도록 지원합니다. 메서드에 대한 스팬을 생성하면 APM 플레임 차트와 모니터를 사용하여 타이밍을 최적화하고 오류를 추적할 수 있습니다.

## 코드 계측 {#instrumenting-your-code}

**예제를 따라 코드를 계측하세요**.

이 예제들은 `BackupLedger.write` 메서드 전체를 추적하여 실행 시간과 상태를 측정하는 방법을 단계별로 설명합니다. `BackupLedger.write`는 새 고객 청구를 게시하기 위해 결제 데이터베이스를 호출하기 전에 트랜잭션 원장의 현재 상태를 메모리에 저장하는 작업입니다. 이는 결제 서비스의 `charge` 엔드포인트가 호출될 때 발생합니다.

{{< img src="tracing/guide/custom_span/custom_span_2_cropped.png" alt="Analytics View" style="width:90%;">}}

`http.request POST /charge/` 스팬은 직접적인 자식 스팬 없이 많은 시간을 소요하고 있습니다. 이는 이 요청의 동작에 대한 더 나은 통찰력을 얻기 위해 추가적인 계측이 필요하다는 단서입니다. 사용 중인 프로그래밍 언어에 따라 함수를 다르게 데코레이트해야 합니다.
{{< programming-lang-wrapper langs="java,python,ruby,go,nodejs,.NET,php" >}}
{{< programming-lang lang="java" >}}

Java에서 Datadog APM을 사용하면 메서드 데코레이터를 사용하거나 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

**데코레이터를 사용하여 메서드 계측**:

이 예제는 트랜잭션 원장에 새 행을 추가하는 `BackupLedger.write` 메서드에 스팬을 추가합니다. 원장에 기록된 모든 트랜잭션을 단일 단위로 추적하기 위해 하나의 스팬이 추가됩니다.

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

**특정 코드 블록 계측**:

이 예제는 위에서 생성된 `BackupLedger.write` 스팬에 자식 스팬을 추가합니다. 이 메서드는 원장의 모든 트랜잭션에 대해 자식 스팬을 추가하고 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]를 추가합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

Python에서 Datadog APM을 사용하면 메서드 데코레이터를 사용하거나 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

**데코레이터를 사용하여 메서드 계측**:

이 예제는 트랜잭션 원장에 새 행을 추가하는 `BackupLedger.write` 메서드에 스팬을 추가합니다. 원장에 기록된 모든 트랜잭션을 단일 단위로 추적하기 위해 하나의 스팬이 추가됩니다.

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

**특정 코드 블록 계측**:

이 예제는 위에서 생성된 `BackupLedger.write` 스팬에 자식 스팬을 추가합니다. 이 메서드는 원장의 모든 트랜잭션에 대해 자식 스팬을 추가하고 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]를 추가합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

  Ruby에서 Datadog APM을 사용하면 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

  이 예제는 `BackupLedger.write` 메서드 호출을 위한 새 스팬을 생성하고, 원장에 기록된 각 트랜잭션에 대해 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]가 있는 자식 스팬을 생성합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

  Go에서 Datadog APM을 사용하면 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

  이 예제는 원장에 기록된 각 트랜잭션에 대해 새 스팬을 생성하고 해당 스팬에 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]를 추가합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[2]: /ko/tracing/trace_collection/custom_instrumentation/go/migration

{{< /programming-lang >}}
{{< programming-lang lang="nodejs" >}}

  Node.js에서 Datadog APM을 사용하면 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

이 예제는 `BackupLedger.write` 메서드 호출을 위한 새 스팬을 생성하고, 원장에 기록된 각 트랜잭션에 대해 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]가 있는 자식 스팬을 생성합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

  .NET에서 Datadog APM을 사용하면 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

이 예제는 원장에 기록된 각 트랜잭션에 대해 새 스팬을 생성하고 해당 스팬에 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]를 추가합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

PHP에서 Datadog APM을 사용하면 메서드 래퍼를 사용하거나 특정 코드 블록을 계측하여 사용자 지정 스팬을 생성하도록 코드를 계측할 수 있습니다.

**래퍼로 메서드 계측**:

이 예제는 트랜잭션 원장에 새 행을 추가하는 `BackupLedger.write` 메서드에 스팬을 추가합니다. `DDTrace\trace_method()` 함수를 사용하여 원장에 기록된 모든 트랜잭션을 단일 단위로 추적하기 위해 스팬 하나가 추가됩니다.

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

**특정 코드 블록 계측**:

이 예제는 위에서 생성된 `BackupLedger.write` 스팬에 자식 스팬을 추가합니다. 이 메서드는 원장의 모든 트랜잭션에 대해 자식 스팬을 추가하고 특정 트랜잭션 ID가 포함된 [사용자 지정 태그][1]를 추가합니다.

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

[1]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Datadog UI를 활용하여 새로운 사용자 지정 스팬 확인{#leverage-the-datadog-ui-to-see-your-new-custom-spans}

비즈니스 로직을 계측했으므로 이제 Datadog APM UI에서 결과를 확인할 차례입니다.

1. [{{< ui >}}Catalog{{< /ui >}}][1]로 이동하여 사용자 지정 스팬을 추가한 서비스를 클릭하면 서비스 페이지가 열립니다. 서비스 페이지에서 추가한 **특정 리소스**를 클릭하고 시간 필터를 `The past 15 minutes`로 변경한 다음 아래로 스크롤하여 스팬 요약 표를 확인하세요.

    {{< img src="tracing/guide/custom_span/custom_span_3.png" alt="스팬 요약 표" style="width:90%;">}}

스팬 요약 표는 트레이스를 구성하는 스팬에 대한 집계 정보를 제공합니다. 여기에서 비정상적으로 많이 반복되는 스팬을 찾아 루프나 데이터베이스 액세스의 비효율성([`n+1` 문제][2] 등)을 파악할 수 있습니다.

2. {{< ui >}}Traces list{{< /ui >}}까지 아래로 스크롤한 다음 트레이스 중 하나를 클릭하세요.

    {{< img src="tracing/guide/custom_span/custom_span_4_cropped.png" alt="Analytics View" style="width:90%;">}}

이제 코드베이스에 사용자 지정 스팬을 성공적으로 추가했으며, 이를 플레임 차트와 [App Analytics][3]에서 사용할 수 있습니다. 이는 Datadog 도구를 최대한 활용하기 위한 첫 번째 단계입니다. 이제 [스팬에 사용자 지정 태그를 추가][4]하여 더욱 강력하게 만들 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services
[2]: https://bojanv91.github.io/posts/2018/06/select-n-1-problem
[3]: https://app.datadoghq.com/apm/traces?viz=timeseries
[4]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/