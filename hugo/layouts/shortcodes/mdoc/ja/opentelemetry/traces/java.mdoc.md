<!--
This partial contains Java traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## セットアップ {% #setup-otel-java %}

{% alert level="info" %}
OpenTelemetry は、バージョン 1.24.0 以降の Java でサポートされています。
{% /alert %}

OpenTelemetry で Datadog トレースプロバイダーを使用するように設定するには: 

1. 自動インスツルメンテーションとセットアップの手順をまだ読んでいない場合は、[Java セットアップ手順][100]から始めます。

2. OpenTelemetry API のみに依存し、OpenTelemetry SDK には依存しないようにしてください。

3. `dd.trace.otel.enabled` システムプロパティまたは `DD_TRACE_OTEL_ENABLED` 環境変数を `true` に設定します。

## スパンタグを追加する {% #adding-span-tags-otel-java %}

### カスタムスパンタグを追加する {% #add-custom-span-tags-otel-java %}

`customer.id` など、アプリケーションコード内の動的な値に対応するカスタムタグをスパンに追加します。

```java
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setAttribute("user-name", "Some User");
}
```

### すべてのスパンにグローバルにタグを追加する {% #adding-tags-globally-otel-java %}

`dd.tags`プロパティを使用すると、アプリケーションで生成されるすべてのスパンにタグを設定できます。これは、アプリケーションやデータセンターなど、Datadog で確認したいタグを使って統計をグループ化するのに役立ちます。

```shell
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
    -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
    -jar <YOUR_APPLICATION_PATH>.jar
```

### スパンにエラーを設定する {% #setting-errors-on-span-otel-java %}

スパンにエラーを設定するには、`setStatus` メソッドを使用します: 

```java
import static io.opentelemetry.api.trace.StatusCode.ERROR;
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setStatus(ERROR, "Some error details...");
}
```

### 子スパンからルートスパンにタグとエラーを設定する {% #setting-tags-errors-root-span-otel-java %}

子スパン内からルートスパンにタグやエラーを設定する場合は、OpenTelemetry Context API を使用できます: 

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Context;
import io.opentelemetry.context.ContextKey;
import io.opentelemetry.context.Scope;

public class Example {

  private final static ContextKey<Span> CONTEXT_KEY =
    ContextKey.named("opentelemetry-traces-local-root-span");

  public void begin() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span parentSpan = tracer.spanBuilder("begin").startSpan();
    try (Scope scope = parentSpan.makeCurrent()) {
      createChildSpan();
    } finally {
      parentSpan.end();
    }
  }

  private void createChildSpan() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span childSpan = tracer.spanBuilder("child-span").startSpan();
    try {
      Span rootSpan = Context.current().get(CONTEXT_KEY);
        if (null != rootSpan) {
          rootSpan.setAttribute("my-attribute", "my-attribute-value");
          rootSpan.setStatus(StatusCode.ERROR, "Some error details...");
        }
    } finally {
      childSpan.end();
    }
  }

}
```

## スパンを追加する {% #adding-spans-otel-java %}

[サポートされているフレームワークのインスツルメンテーション][101]を使用していない場合、またはアプリケーションの[トレース][102]をより詳細に把握したい場合は、コードにカスタムインスツルメンテーションを追加すると、完全なフレイムチャートを作成したり、コードの一部の実行時間を測定したりできます。

アプリケーションコードを変更できない場合は、環境変数 `dd.trace.methods` を使用して、これらのメソッドを詳細に指定します。

既存の `@Trace` または同様のアノテーションがある場合や、Datadog 内の不完全なトレースを補完するためにアノテーションを使用したい場合は、Trace Annotations を使用します。

### Trace Annotations {% #trace-annotations-otel-java %}

メソッドに `@WithSpan` を追加すると、OpenTelemetry と `dd-java-agent.jar` の実行時にそれらがトレースされるようになります。Agent がアタッチされていない場合、このアノテーションはアプリケーションに影響を与えません。

OpenTelemetry の `@WithSpan` アノテーションは、`opentelemetry-instrumentation-annotations` 依存関係によって提供されます。

```java
import io.opentelemetry.instrumentation.annotations.WithSpan;

public class SessionManager {

  @WithSpan
  public static void saveSession() {
    // your method implementation here
  }
}
```

### 新しいスパンの手動作成 {% #manually-creating-a-new-span-otel-java %}

現在のトレースコンテキスト内で手動で新しいスパンを作成するには: 

```java
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import io.opentelemetry.context.Scope;

public class Example {

  public void doSomething() {
    Tracer tracer = GlobalOpenTelemetry.getTracer("my-scope", "0.1.0");
    Span span = tracer.spanBuilder("my-resource").startSpan();
    try (Scope scope = span.makeCurrent()) {
      // do some work
    } catch (Throwable t) {
      span.recordException(t);
      throw t;
    } finally {
      span.end();
    }
  }
}
```

## スパンイベントの追加 {% #adding-span-events-otel-java %}

{% alert level="info" %}
スパンイベントを追加するには、SDK バージョン 1.40.0 以降が必要です。
{% /alert %}

`addEvent` API を使用してスパンイベントを追加できます。このメソッドには `name` パラメータが必要であり、オプションで `attributes` および `timestamp` パラメータを受け入れます。このメソッドは、指定されたプロパティを持つ新しいスパンイベントを作成し、対応するスパンに関連付けます。

- **名前** [_必須_]: イベント名を表す文字列。
- **属性** [_オプション_]: キーが空でない文字列で、値がプリミティブ型または同じプリミティブ型の値で構成される配列であるキーと値のペア。
- **タイムスタンプ** [_オプション_]: イベントの発生時刻を表す UNIX タイムスタンプ。`Instant` オブジェクトを受け取ります。

```java
Attributes eventAttributes = Attributes.builder()
    .put(AttributeKey.longKey("int_val"), 1L)
    .put(AttributeKey.stringKey("string_val"), "two")
    .put(AttributeKey.longArrayKey("int_array"), Arrays.asList(3L, 4L))
    .put(AttributeKey.stringArrayKey("string_array"), Arrays.asList("5", "6"))
    .put(AttributeKey.booleanArrayKey("bool_array"), Arrays.asList(true, false))
    .build();

span.addEvent("Event With No Attributes");
span.addEvent("Event With Some Attributes", eventAttributes);
```

詳細については、[イベントの追加に関する OpenTelemetry 仕様][103]を参照します。

### 例外の記録 {% #recording-exceptions-otel-java %}

例外を記録するには、`recordException` API を使用します: 

```java
span.recordException(new Exception("Error Message"));
span.recordException(new Exception("Error Message"),
    Attributes.builder().put(AttributeKey.stringKey("status"), "failed").build());
```

詳細については、[例外の記録に関する OpenTelemetry 仕様][104]を参照します。

## トレースクライアントおよびエージェントの設定 {% #trace-client-agent-config-otel-java %}

トレースクライアントと Datadog Agent の両方で、コンテキスト伝播のための追加設定オプションが提供されています。ヘルスチェックに関連するトレースなど、算出されるメトリクスに含めたくないトレースがある場合は、特定のリソースからのトレースを Datadog への送信対象から除外することもできます。

### ヘッダーの抽出と挿入によるコンテキストの伝播 {% #propagating-context-otel-java %}

ヘッダーを抽出および挿入することで、分散トレースのコンテキスト伝播を設定できます。詳細については、[トレースコンテキストの伝播][105]を参照します。

### リソースのフィルタリング {% #resource-filtering-otel-java %}

ヘルスチェックなどのシンセティックトラフィックが Datadog にトレースとして報告されないように、リソース名に基づいてトレースを除外できます。この設定やその他のセキュリティ設定、微調整の設定については、[Security][106] ページまたは [Ignoring Unwanted Resources][107] を参照します。

[100]: /ja/tracing/setup/java/
[101]: /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /ja/tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /ja/tracing/trace_collection/trace_context_propagation/
[106]: /ja/tracing/security
[107]: /ja/tracing/guide/ignoring_apm_resources/
