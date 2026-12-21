---
description: メソッドや関数にカスタムインスツルメンテーションを追加して、ビジネスロジックやアプリケーションのパフォーマンスを詳細に可視化する方法を学びます。
further_reading:
- link: /tracing/guide/alert_anomalies_p99_database/
  tag: 3分
  text: データベースサービスの異常な p99 レイテンシーに関するアラートの設定
- link: /tracing/guide/week_over_week_p50_comparison/
  tag: 2分
  text: サービスのレイテンシーを前週と比較する
- link: /tracing/guide/slowest_request_daily/
  tag: 3分
  text: Web サービスで最も遅いエンドポイントの最も遅いトレースのデバッグ
- link: /tracing/guide/
  tag: ''
  text: すべてのガイド
- link: https://learn.datadoghq.com/courses/create-custom-spans-and-tags
  tag: '[Learning Center](ラーニングセンター)'
  text: APM によるカスタムスパンとスパンタグの作成
title: カスタムメソッドのインスツルメントによるビジネスロジックの詳細な可視化
---
_完了まで 8 分_

{{< img src="tracing/guide/custom_span/custom_span_1_cropped.png" alt="[Analytics View](分析ビュー)" style="width:90%;">}}

<div class="alert alert-danger">このページでは、OpenTracing を使用してアプリケーションをカスタムインスツルメントする方法について説明します。OpenTracing は非推奨です。ここで紹介する概念は引き続き適用されますが、代わりに各言語向けの <a href="/tracing/trace_collection/otel_instrumentation/">OpenTelemetry を使用したカスタムインスツルメンテーション</a>の手順と例に従います。</div>

ビジネスロジックを詳細に可視化するために、Datadog APM では、ニーズや実装に合わせてトレースを構成するスパンをカスタマイズできます。これにより、コードベース内の任意のメソッドや、メソッド内の特定のコンポーネントまでトレースできるようになります。これを使用して、アプリケーションの重要な領域を、最適な粒度で最適化および監視できます。

Datadog は、Web サービス、データベース、キャッシュなど、多くのフレームワークを標準でインスツルメントします。また、独自のビジネスロジックをインスツルメントして、必要な可視性を正確に得ることもできます。メソッドのスパンを作成することで、APM のフレームチャートとモニターを使用して、実行時間の最適化とエラーの追跡を行うことができます。

## コードのインスツルメンテーション{#instrumenting-your-code}

**例に従ってコードをインスツルメントします**。

これらの例では、`BackupLedger.write` メソッド全体をトレースして、その実行時間とステータスを測定する方法を説明します。`BackupLedger.write` は、新たな顧客への請求を決済データベースに計上するために呼び出しを行う前に、取引台帳の現在の状態をメモリに保存する処理です。これは、決済サービスの `charge` エンドポイントが呼び出されたときに発生します。

{{< img src="tracing/guide/custom_span/custom_span_2_cropped.png" alt="[Analytics View]" style="width:90%;">}}

`http.request POST /charge/` スパンは、直接の子スパンを持たずに多くの時間を消費しています。これは、このリクエストの動作をより深く理解するために、さらなるインスツルメンテーションが必要であることを示す手がかりです。使用しているプログラミング言語に応じて、関数を異なる方法でデコレートする必要があります。
{{< programming-lang-wrapper langs="java,python,ruby,go,nodejs,.NET,php" >}}
{{< programming-lang lang="java" >}}

Java では、Datadog APM を使用して、メソッドデコレーターを使用するか、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

**デコレーターを使用してメソッドをインスツルメントする**:

この例では、取引台帳に行を追加する `BackupLedger.write` メソッドにスパンを追加します。記帳されたすべてのトランザクションを 1 つの単位として追跡するために、1 つのスパンが追加されます。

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

**特定のコードブロックをインスツルメントする**:

この例では、上記で作成された `BackupLedger.write` スパンに子スパンを追加します。このメソッドは、台帳内の各トランザクションに子スパンを追加し、それぞれのトランザクション ID を含む [カスタムタグ][1] を付けます。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

Python では、Datadog APM を使用して、メソッドデコレーターを使用するか、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

**デコレーターを使用してメソッドをインスツルメントする**:

この例では、取引台帳に行を追加する `BackupLedger.write` メソッドにスパンを追加します。記帳されたすべてのトランザクションを 1 つの単位として追跡するために、1 つのスパンが追加されます。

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

**特定のコードブロックをインスツルメントする**:

この例では、上記で作成された `BackupLedger.write` スパンに子スパンを追加します。このメソッドは、台帳内の各トランザクションに子スパンを追加し、それぞれのトランザクション ID を含む [カスタムタグ][1] を付けます。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

  Ruby では、Datadog APM を使用して、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

  この例では、`BackupLedger.write` メソッドの呼び出しに対して新しいスパンを作成し、台帳に記帳された各トランザクションに対して、そのトランザクション ID を含む [カスタムタグ][1] 付きの子スパンを作成します。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

  Go では、Datadog APM を使用して、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

  この例では、台帳に記帳された各トランザクションに対して新しいスパンを作成し、そのスパンに該当するトランザクション ID を含む [カスタムタグ][1] を追加します。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[2]: /ja/tracing/trace_collection/custom_instrumentation/go/migration

{{< /programming-lang >}}
{{< programming-lang lang="nodejs" >}}

  Node.js では、Datadog APM を使用して、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

この例では、`BackupLedger.write` メソッドの呼び出しに対して新しいスパンを作成し、台帳に記帳された各トランザクションに対して、そのトランザクション ID を含む [カスタムタグ][1] 付きの子スパンを作成します。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

  .NET では、Datadog APM を使用して、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

この例では、台帳に記帳された各トランザクションに対して新しいスパンを作成し、そのスパンに該当するトランザクション ID を含む [カスタムタグ][1] を追加します。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

PHP では、Datadog APM を使用して、メソッドラッパーを使用するか、特定のコードブロックをインスツルメントすることで、カスタムスパンを生成するようにコードをインスツルメントできます。

**ラッパーを使用してメソッドをインスツルメントする**:

この例では、取引台帳に新しい行を追加する `BackupLedger.write` メソッドにスパンを追加します。`DDTrace\trace_method()` 関数を使用して、記帳されたすべてのトランザクションを 1 つの単位として追跡するスパンを 1 つ追加します。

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

**特定のコードブロックをインスツルメントする**:

この例では、上記で作成された `BackupLedger.write` スパンに子スパンを追加します。このメソッドは、台帳内の各トランザクションに子スパンを追加し、それぞれのトランザクション ID を含む [カスタムタグ][1] を付けます。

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

[1]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Datadog UIを活用して新しいカスタムスパンを確認する {#leverage-the-datadog-ui-to-see-your-new-custom-spans}

ビジネスロジックのインスツルメントが完了したので、Datadog APM UI で結果を確認します。

1. [{{< ui >}}Catalog{{< /ui >}}][1] に移動し、カスタムスパンを追加したサービスをクリックして、そのサービスページを開きます。サービスページで、追加した **特定のリソース** をクリックし、時間フィルターを `The past 15 minutes` に変更して、下にスクロールしてスパンサマリーテーブルを表示します。

    {{< img src="tracing/guide/custom_span/custom_span_3.png" alt="スパンサマリーテーブル" style="width:90%;">}}

スパンサマリーテーブルには、トレースを構成するスパンに関する集計情報が表示されます。ここでは、異常な回数繰り返されるスパンを特定し、ループやデータベースアクセスの非効率性([`n+1` の問題][2] など)を確認できます。

2. 下にスクロールして {{< ui >}}Traces list{{< /ui >}} を見つけ、トレースのいずれかをクリックします。

    {{< img src="tracing/guide/custom_span/custom_span_4_cropped.png" alt="[Analytics View]" style="width:90%;">}}

これでコードベースにカスタムスパンが正常に追加され、フレームチャートや [App Analytics][3] で利用できるようになりました。これは、Datadog のツールを最大限に活用するための第 1 歩です。これで、[スパンにカスタムタグを追加][4]して、さらに強力に活用できるようになりました。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services
[2]: https://bojanv91.github.io/posts/2018/06/select-n-1-problem
[3]: https://app.datadoghq.com/apm/traces?viz=timeseries
[4]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/