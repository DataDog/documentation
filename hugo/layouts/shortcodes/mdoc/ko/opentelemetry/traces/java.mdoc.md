<!--
This partial contains Java traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 설정 {% #setup-otel-java %}

{% alert level="info" %}
OpenTelemetry는 1.24.0 버전 이후의 Java에서 지원됩니다.
{% /alert %}

OpenTelemetry가 Datadog 트레이스 공급자를 사용하도록 구성하려면.

1. 자동 계측 및 설정에 대한 지침을 아직 읽지 않았다면 [Java 설정 지침][100]부터 시작하세요.

2. OpenTelemetry API에만 의존하고 OpenTelemetry SDK에는 의존하지 않도록 하세요.

3. `dd.trace.otel.enabled` 시스템 속성 또는 `DD_TRACE_OTEL_ENABLED` 환경 변수의 값을 `true`로 설정하세요.

## 스팬 태그 추가 {% #adding-span-tags-otel-java %}

### 사용자 지정 스팬 태그 추가 {% #add-custom-span-tags-otel-java %}

`customer.id`와 같이 애플리케이션 코드 내의 모든 동적 값에 해당하는 사용자 지정 태그를 스팬에 추가하세요.

```java
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setAttribute("user-name", "Some User");
}
```

### 모든 스팬에 전역적으로 태그 추가 {% #adding-tags-globally-otel-java %}

`dd.tags` 속성을 사용하면 애플리케이션에서 생성된 모든 스팬에 태그를 설정할 수 있습니다. 이는 애플리케이션, 데이터 센터 또는 Datadog에서 확인하려는 기타 태그에 대한 통계를 그룹화하는 데 유용합니다.

```shell
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
    -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
    -jar <YOUR_APPLICATION_PATH>.jar
```

### 스팬에 오류 설정 {% #setting-errors-on-span-otel-java %}

스팬에 오류를 설정하려면 `setStatus` 메서드를 사용합니다.

```java
import static io.opentelemetry.api.trace.StatusCode.ERROR;
import io.opentelemetry.api.trace.Span;

public void doSomething() {
  Span span = Span.current();
  span.setStatus(ERROR, "Some error details...");
}
```

### 자식 스팬에서 루트 스팬에 태그 및 오류 설정 {% #setting-tags-errors-root-span-otel-java %}

자식 스팬 내에서 루트 스팬에 태그나 오류를 설정하려면 OpenTelemetry Context API를 사용할 수 있습니다.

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

## 스팬 추가 {% #adding-spans-otel-java %}

[지원되는 프레임워크 계측][101]을 사용하지 않거나 애플리케이션의 [트레이스][102]를 더 자세히 분석하려는 경우, 완전한 플레임 차트를 얻거나 코드 조각의 실행 시간을 측정하기 위해 코드에 사용자 지정 계측을 추가할 수 있습니다.

애플리케이션 코드를 수정할 수 없는 경우, 환경 변수 `dd.trace.methods`을 사용하여 이러한 메서드를 자세히 지정하세요.

기존 `@Trace` 또는 유사한 주석이 있거나 주석을 사용하여 Datadog 내의 불완전한 트레이스를 완료하려는 경우, Trace Annotations를 사용하세요.

### 트레이스 주석 {% #trace-annotations-otel-java %}

OpenTelemetry와 `dd-java-agent.jar`을 실행할 때 메서드가 추적되도록 메서드에 `@WithSpan`을 추가하세요. Agent가 연결되어 있지 않으면 이 주석은 애플리케이션에 아무런 영향을 미치지 않습니다.

OpenTelemetry의 `@WithSpan` 주석은 `opentelemetry-instrumentation-annotations` 종속성에서 제공됩니다.

```java
import io.opentelemetry.instrumentation.annotations.WithSpan;

public class SessionManager {

  @WithSpan
  public static void saveSession() {
    // your method implementation here
  }
}
```

### 새 스팬 수동 생성 {% #manually-creating-a-new-span-otel-java %}

현재 트레이스 컨텍스트 내에서 새 스팬을 수동으로 생성하려면.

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

## 스팬 이벤트 추가 {% #adding-span-events-otel-java %}

{% alert level="info" %}
스팬 이벤트를 추가하려면 SDK 버전 1.40.0 이상이 필요합니다.
{% /alert %}

`addEvent` API를 사용하여 스팬 이벤트를 추가할 수 있습니다. 이 메서드는 `name` 매개변수가 필요하며, 선택적으로 `attributes` 및 `timestamp` 매개변수를 허용합니다. 이 메서드는 지정된 속성으로 새 스팬 이벤트를 생성하고 이를 해당 스팬과 연결합니다.

- **이름** [_필수_]: 이벤트 이름을 나타내는 문자열입니다.
- **속성** [_선택 사항_]: 키는 비어 있지 않은 문자열이고 값은 기본 유형 또는 기본 값의 동종 배열인 키-값 쌍입니다.
- **타임스탬프** [_선택 사항_]: 이벤트 발생 시간을 나타내는 UNIX 타임스탬프입니다. `Instant` 객체가 필요합니다.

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

자세한 내용은 [OpenTelemetry 이벤트 추가 사양][103]을 읽어보세요.

### 예외 기록 {% #recording-exceptions-otel-java %}

예외를 기록하려면 `recordException` API를 사용합니다.

```java
span.recordException(new Exception("Error Message"));
span.recordException(new Exception("Error Message"),
    Attributes.builder().put(AttributeKey.stringKey("status"), "failed").build());
```

자세한 내용은 [OpenTelemetry 예외 기록 사양][104]을 읽어보세요.

## 트레이스 클라이언트 및 Agent 구성 {% #trace-client-agent-config-otel-java %}

트레이스 클라이언트와 Datadog Agent 모두 컨텍스트 전파를 위한 추가 구성 옵션을 제공합니다. 상태 확인과 같이 계산된 메트릭에 포함하고 싶지 않은 트레이스가 있다면, 특정 리소스가 Datadog으로 트레이스를 전송하지 않도록 제외할 수도 있습니다.

### 헤더 추출 및 삽입을 통한 컨텍스트 전파 {% #propagating-context-otel-java %}

헤더를 삽입하고 추출하여 분산 트레이스에 대한 컨텍스트 전파를 구성할 수 있습니다. 자세한 내용은 [트레이스 컨텍스트 전파][105]를 참조하세요.

### 리소스 필터링 {% #resource-filtering-otel-java %}

상태 확인과 같은 인위적으로 생성된 트래픽의 트레이스가 Datadog에 보고되지 않도록 리소스 이름을 기준으로 트레이스를 제외할 수 있습니다. 이 설정과 기타 보안 및 미세 조정 설정은 [Security][106] 페이지나 [원치 않는 리소스 무시][107]에서 확인할 수 있습니다.

[100]: /ko/tracing/setup/java/
[101]: /ko/tracing/trace_collection/automatic_instrumentation/dd_libraries/java/?tab=wget#compatibility
[102]: /ko/tracing/glossary/#trace
[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[105]: /ko/tracing/trace_collection/trace_context_propagation/
[106]: /ko/tracing/security
[107]: /ko/tracing/guide/ignoring_apm_resources/
