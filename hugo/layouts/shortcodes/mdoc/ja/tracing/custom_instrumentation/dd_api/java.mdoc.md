<!--
This partial contains Java custom instrumentation content for the Datadog API.
-->

{% alert level="info" %}
Datadog Java トレーサーは、カスタムインスツルメンテーションのために `opentracing-api` ライブラリと相互運用します。カスタムインスツルメンテーションに OpenTelemetry API を使用したい場合は、代わりに [Java Custom Instrumentation using OpenTelemetry][13] を参照します。
{% /alert %}

## 前提条件{% #prerequisites-java %}

- 自動インスツルメンテーションのセットアップ手順をまだ読んでいない場合は、[Java Setup Instructions][11] から始めます。
- このページの例をコンパイルするには、[opentracing-api][12] の依存関係をプロジェクトに追加します。

## タグの追加{% #adding-tags-java %}

カスタム [スパンタグ][1] を [スパン][2] に追加して、Datadog 内での可観測性をカスタマイズします。スパンタグは受信トレースに適用されるため、観測された動作を、加盟店ランク、チェックアウト金額、ユーザー ID などのコードレベルの情報と関連付けることができます。

### カスタムスパンタグを追加する{% #add-custom-span-tags-java %}

アプリケーションコード内の動的な値に対応するカスタムタグをスパンに追加します（例: `customer.id`）。

```java
import org.apache.cxf.transport.servlet.AbstractHTTPServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

@WebServlet
class ShoppingCartServlet extends AbstractHttpServlet {
    @Override
    void doGet(HttpServletRequest req, HttpServletResponse resp) {
        // Get the active span
        final Span span = GlobalTracer.get().activeSpan();
        if (span != null) {
          // customer_id -> 254889
          // customer_tier -> platinum
          // cart_value -> 867
          span.setTag("customer.id", customer_id);
          span.setTag("customer.tier", customer_tier);
          span.setTag("cart.value", cart_value);
        }
        // [...]
    }
}
```

### すべてのスパンにグローバルにタグを追加する{% #adding-tags-globally-java %}

`dd.tags`プロパティを使用すると、アプリケーションに対して生成されるすべてのスパンにタグを設定できます。これは、アプリケーション、データセンター、または Datadog UI 内で確認したいその他のタグの統計をグループ化するのに役立ちます。

```text
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
     -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
     -jar <YOUR_APPLICATION_PATH>.jar
```

### スパンにエラーを設定する{% #set-errors-on-a-span-java %}

スパンに関連付けられたエラーをカスタマイズするには、スパンにエラータグを設定し、`Span.log()` を使用して「エラーイベント」を設定します。エラーイベントは、`Fields.ERROR_OBJECT->Throwable` エントリ、`Fields.MESSAGE->String`、またはその両方を含む `Map<String,Object>` です。

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import io.opentracing.log.Fields;
...
    // Get active span if not available in current method
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.log(Collections.singletonMap(Fields.ERROR_OBJECT, ex));
    }
```

**注**: `Span.log()` は、現在のタイムスタンプにイベントを関連付けるための汎用的な OpenTracing メカニズムです。Java トレーサーは、エラーイベントのログ記録のみをサポートしています。
あるいは、`log()` を使用せずに、スパンに直接エラータグを設定することもできます: 

```java
import io.opentracing.Span;
import io.opentracing.tag.Tags;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.DDTags;
import java.io.PrintWriter;
import java.io.StringWriter;

...
    final Span span = GlobalTracer.get().activeSpan();
    if (span != null) {
      span.setTag(Tags.ERROR, true);
      span.setTag(DDTags.ERROR_MSG, ex.getMessage());
      span.setTag(DDTags.ERROR_TYPE, ex.getClass().getName());

      final StringWriter errorString = new StringWriter();
      ex.printStackTrace(new PrintWriter(errorString));
      span.setTag(DDTags.ERROR_STACK, errorString.toString());
    }
```

**注**: [trace view docs][3] に記載されている関連するエラーメタデータを追加できます。現在のスパンがルートスパンでない場合は、`dd-trace-api` ライブラリを使用して `MutableSpan` でルートスパンを取得し、`setError(true)` を使用してルートスパンをエラーとしてマークします。詳細については、[ルートスパンへのタグとエラーの設定][4]セクションを参照してください。

### 子スパンからルートスパンにタグとエラーを設定する{% #set-tags-errors-root-span-java %}

ダウンストリームでイベントや条件が発生したときに、その動作や値をトップレベルまたはルートスパンのタグとして反映させたい場合があります。これは、エラーのカウントやパフォーマンスの測定、あるいは可観測性のための動的なタグの設定に役立ちます。

```java
import java.util.Collections;
import io.opentracing.Span;
import io.opentracing.Scope;
import datadog.trace.api.interceptor.MutableSpan;
import io.opentracing.log.Fields;
import io.opentracing.util.GlobalTracer;
import io.opentracing.util.Tracer;

Tracer tracer = GlobalTracer.get();
final Span span = tracer.buildSpan("<OPERATION_NAME>").start();
// Note: The scope in the try with resource block below
// will be automatically closed at the end of the code block.
// If you do not use a try with resource statement, you need
// to call scope.close().
try (final Scope scope = tracer.activateSpan(span)) {
    // exception thrown here
} catch (final Exception e) {
    // Set error tag on span as normal
    span.log(Collections.singletonMap(Fields.ERROR_OBJECT, e));

    // Set error on root span
    if (span instanceof MutableSpan) {
        MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
        localRootSpan.setError(true);
        localRootSpan.setTag("some.other.tag", "value");
    }
} finally {
    // Close span in a finally block
    span.finish();
}
```

スパンを手動で作成していない場合でも、`GlobalTracer` を通じてルートスパンにアクセスできます。

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;
import datadog.trace.api.interceptor.MutableSpan;

...

final Span span = GlobalTracer.get().activeSpan();
if (span != null && (span instanceof MutableSpan)) {
    MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
    // do stuff with root span
}
```

**注**: `MutableSpan` と `Span` は多くの類似したメソッドを共有していますが、これらは異なる型です。`MutableSpan` は Datadog 固有のものであり、OpenTracing API の一部ではありません。

## スパンの追加{% #adding-spans-java %}

[サポートされているフレームワークのインスツルメンテーション][5] を使用していない場合、またはアプリケーションの [トレース][3] をより詳細に把握したい場合は、コードにカスタムインスツルメンテーションを追加して、完全なフレームチャートを作成したり、コードの一部の実行時間を測定したりすることができます。

アプリケーションコードを変更できない場合は、環境変数 `dd.trace.methods` を使用してこれらのメソッドを詳細に計測します。

既存の `@Trace` や同様のアノテーションがある場合、または Datadog 内で不完全なトレースを補完するためにアノテーションを使用したい場合は、Trace Annotations を使用します。

### Datadogトレースメソッド{% #datadog-trace-methods-java %}

`dd.trace.methods` システムプロパティを使用すると、アプリケーションコードを変更せずに、サポートされていないフレームワークの可視性を確保できます。

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession] -jar path/to/application.jar
```

同じクラス内の複数の関数をトレースするには、次の構文を使用します。

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession,loadSession] -jar path/to/application.jar
```

このアプローチと `@Trace` アノテーションを使用する場合の唯一の違いは、オペレーション名とリソース名のカスタマイズオプションです。DD トレースメソッドでは、`operationName` は `trace.annotation` であり、`resourceName` は `SessionManager.saveSession` です。

### トレースアノテーション{% #trace-annotations-java %}

`dd-java-agent.jar` で実行する際にメソッドをトレースするには、`@Trace` を追加します。Agent が接続されていない場合、このアノテーションはアプリケーションに影響を与えません。

Datadog の Trace アノテーションは、[dd-trace-api 依存関係][6] によって提供されます。

`@Trace` アノテーションで使用可能な引数は以下の通りです。

- `operationName`: トレースのオペレーション名を設定します (デフォルト: メソッド名)。
- `resourceName`: トレースのリソース名を設定します (デフォルト: `operationName` と同じ値)。
- `noParent`: そのメソッドで常に新しいトレースを開始するには、`true` に設定します。`dd-trace-java` の v1.22.0 以降でサポートされています (デフォルト: `false`)。

```java
import datadog.trace.api.Trace;

public class SessionManager {

    @Trace(operationName = "database.persist", resourceName = "SessionManager.saveSession")
    public static void saveSession() {
        // your method implementation here
    }
}
```

**注**: `dd.trace.annotations` システムプロパティを使用すると、他のトレーシングメソッドアノテーションも Datadog によって `@Trace` として認識されるようになります。以前にコードを装飾したことがある場合は、[TraceAnnotationsInstrumentation.java][7] でリストを確認できます。

### 手動で新しいスパンを作成する{% #manually-creating-a-new-span-java %}

自動インスツルメンテーション、`@Trace` アノテーション、および `dd.trace.methods` 設定に加えて、コードの任意のブロックを囲むスパンをプログラムで作成することで、可観測性をカスタマイズできます。このようにして作成されたスパンは、他のトレーシングメカニズムと自動的に統合されます。言い換えると、トレースが既に開始されている場合、手動で作成されたスパンの親スパンは、その呼び出し元になります。同様に、ラップされたコードブロックから呼び出されたトレース対象のメソッドは、手動で作成されたスパンを親スパンとします。

```java
import datadog.trace.api.DDTags;
import io.opentracing.Scope;
import io.opentracing.Span;
import io.opentracing.Tracer;
import io.opentracing.util.GlobalTracer;

class SomeClass {
    void someMethod() {
        Tracer tracer = GlobalTracer.get();

        // Service and resource name tags are required.
        // You can set them when creating the span:
        Span span = tracer.buildSpan("<OPERATION_NAME>")
            .withTag(DDTags.SERVICE_NAME, "<SERVICE_NAME>")
            .withTag(DDTags.RESOURCE_NAME, "<RESOURCE_NAME>")
            .start();
        // Note: The scope in the try with resource block below
        // will be automatically closed at the end of the code block.
        // If you do not use a try with resource statement, you need
        // to call scope.close().
        try (Scope scope = tracer.activateSpan(span)) {
            // Alternatively, set tags after creation
            span.setTag("my.tag", "value");

            // The code you're tracing

        } catch (Exception e) {
            // Set error on span
        } finally {
            // Close span in a finally block
            span.finish();
        }
    }
}
```

### トレーサーの拡張{% #extending-tracers-java %}

トレーシングライブラリは拡張可能に設計されています。`TraceInterceptor` と呼ばれるカスタムポストプロセッサを作成してスパンをインターセプトし、必要に応じて調整または破棄することを検討できます (例えば正規表現に基づいて)。次の例では、2 つのインターセプターを実装して、複雑なポストプロセッシングロジックを実現しています。

```java
import java.util.List;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import datadog.trace.api.interceptor.TraceInterceptor;
import datadog.trace.api.interceptor.MutableSpan;

class FilteringInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        List<MutableSpan> filteredTrace = new ArrayList<>();
        for (final MutableSpan span : trace) {
          String orderId = (String) span.getTags().get("order.id");

          // Drop spans when the order id starts with "TEST-"
          if (orderId == null || !orderId.startsWith("TEST-")) {
            filteredTrace.add(span);
          }
        }

        return filteredTrace;
    }

    @Override
    public int priority() {
        // some high unique number so this interceptor is last
        return 100;
    }
}

class PricingInterceptor implements TraceInterceptor {
    @Override
    public Collection<? extends MutableSpan> onTraceComplete(
            Collection<? extends MutableSpan> trace) {

        for (final MutableSpan span : trace) {
          Map<String, Object> tags = span.getTags();
          Double originalPrice = (Double) tags.get("order.price");
          Double discount = (Double) tags.get("order.discount");

          // Set a tag from a calculation from other tags
          if (originalPrice != null && discount != null) {
            span.setTag("order.value", originalPrice - discount);
          }
        }

        return trace;
    }

    @Override
    public int priority() {
        return 20; // some unique number
    }
}
```

アプリケーションの起動直後に、以下のようにインターセプターを登録します: 

```java
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new FilteringInterceptor());
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new PricingInterceptor());
```

## トレースクライアントと Agent の設定{% #trace-client-agent-config-java %}

トレーシングクライアントと Datadog Agent では、コンテキスト伝播に関する追加設定に加え、ヘルスチェックなどのトレースを算出されるメトリクスに含めたくない場合に、特定のリソースのトレースを Datadog への送信対象から除外する設定も可能です。

### ヘッダーの抽出と注入によるコンテキストの伝播 {% #propagating-context-java %}

ヘッダーを注入および抽出することで、分散トレースのコンテキスト伝播を設定できます。詳細については、[Trace Context Propagation][8] を参照します。

### リソースのフィルタリング {% #resource-filtering-java %}

ヘルスチェックなどの模擬トラフィックが Datadog にトレースとして報告されないように、リソース名に基づいてトレースを除外できます。この設定やその他のセキュリティおよび微調整に関する設定は、[Security][9] ページまたは [Ignoring Unwanted Resources][10] で確認できます。

[13]: /ja/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=java
[1]: /ja/tracing/glossary/#span-tags
[2]: /ja/tracing/glossary/#spans
[3]: /ja/tracing/glossary/#trace
[4]: /ja/tracing/custom_instrumentation/java/#set-tags-errors-on-a-root-span-from-a-child-span
[5]: /ja/tracing/setup/java/#compatibility
[6]: https://mvnrepository.com/artifact/com.datadoghq/dd-trace-api
[7]: https://github.com/DataDog/dd-trace-java/blob/master/dd-java-agent/instrumentation/trace-annotation/src/main/java/datadog/trace/instrumentation/trace_annotation/TraceAnnotationsInstrumentation.java#L37
[8]: /ja/tracing/trace_collection/trace_context_propagation/
[9]: /ja/tracing/security
[10]: /ja/tracing/guide/ignoring_apm_resources/
[11]: /ja/tracing/setup/java/
[12]: https://mvnrepository.com/artifact/io.opentracing/opentracing-api
