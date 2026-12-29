<!--
This partial contains Java custom instrumentation content for the Datadog API.
-->

{% alert level="info" %}
Datadog Java 트레이서는 사용자 지정 계측을 위해 `opentracing-api` 라이브러리와 상호 운용됩니다. 사용자 지정 계측에 OpenTelemetry API를 사용하려면 대신 [Java Custom Instrumentation using OpenTelemetry][13]를 참조하세요.
{% /alert %}

## 전제 조건 {% #prerequisites-java %}

- 자동 계측을 위한 설정 지침을 읽지 않았다면 [Java Setup Instructions][11]부터 시작하세요.
- 이 페이지의 예제를 컴파일하려면 프로젝트에 [opentracing-api][12] 종속성을 추가하세요.

## 태그 추가 {% #adding-tags-java %}

Datadog 내에서 관측 가능성을 사용자 지정하려면 [스팬][2]에 사용자 지정 [스팬 태그][1]를 추가하세요. 스팬 태그는 수신 트레이스에 적용되므로 가맹점 등급, 결제 금액 또는 사용자 ID와 같은 코드 수준 정보와 관찰된 동작을 연관시킬 수 있습니다.

### 사용자 지정 스팬 태그 추가 {% #add-custom-span-tags-java %}

애플리케이션 코드 내의 `customer.id`와 같은 모든 동적 값에 해당하는 사용자 지정 태그를 스팬에 추가하세요.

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

### 모든 스팬에 전역적으로 태그 추가 {% #adding-tags-globally-java %}

`dd.tags` 속성을 사용하면 애플리케이션에 대해 생성된 모든 스팬에 태그를 설정할 수 있습니다. 이는 애플리케이션, 데이터 센터 또는 Datadog UI 내에서 확인하려는 기타 태그에 대한 통계를 그룹화하는 데 유용할 수 있습니다.

```text
java -javaagent:<DD-JAVA-AGENT-PATH>.jar \
     -Ddd.tags=datacenter:njc,<TAG_KEY>:<TAG_VALUE> \
     -jar <YOUR_APPLICATION_PATH>.jar
```

### 스팬에 오류 설정 {% #set-errors-on-a-span-java %}

스팬과 관련된 오류를 사용자 지정하려면 스팬에 오류 태그를 설정하고 `Span.log()`을 사용하여 '오류 이벤트'를 설정하세요. 오류 이벤트는 `Fields.ERROR_OBJECT->Throwable` 항목, `Fields.MESSAGE->String` 또는 둘 다를 포함하는 `Map<String,Object>`입니다.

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

**참고**: `Span.log()`은 현재 타임스탬프에 이벤트를 연결하기 위한 일반적인 OpenTracing 메커니즘입니다. Java 트레이서는 오류 이벤트 로깅만 지원합니다.
또는 `log()` 없이 스팬에 직접 오류 태그를 설정할 수 있습니다.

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

**참고**: [trace view docs][3]에 나열된 관련 오류 메타데이터를 추가할 수 있습니다. 현재 스팬이 루트 스팬이 아닌 경우, `dd-trace-api` 라이브러리를 사용하여 `MutableSpan`로 루트 스팬을 가져온 다음 `setError(true)`를 사용하여 오류로 표시하세요. 자세한 내용은 [루트 스팬에 태그 및 오류 설정][4] 섹션을 참조하세요.

### 자식 스팬에서 루트 스팬에 태그 및 오류 설정 {% #set-tags-errors-root-span-java %}

다운스트림에서 이벤트나 조건이 발생할 때, 해당 동작이나 값이 최상위 또는 루트 스팬의 태그로 반영되기를 원할 수 있습니다. 이는 오류 수를 세거나 성능을 측정하거나, 관측 가능성을 위해 동적 태그를 설정하는 데 유용할 수 있습니다.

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

스팬을 수동으로 생성하지 않는 경우에도 `GlobalTracer`을 통해 루트 스팬에 액세스할 수 있습니다.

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

**참고**: `MutableSpan`와 `Span`는 많은 유사한 메서드를 공유하지만, 서로 다른 유형입니다. `MutableSpan`는 Datadog 전용이며 OpenTracing API의 일부가 아닙니다.

## 스팬 추가 {% #adding-spans-java %}

[지원되는 프레임워크 계측][5]을 사용하지 않거나 애플리케이션의 [트레이스][3]를 더 자세히 살펴보고 싶다면, 완전한 플레임 차트를 생성하거나 코드 일부의 실행 시간을 측정하기 위해 코드에 사용자 지정 계측을 추가할 수 있습니다.

애플리케이션 코드를 수정할 수 없는 경우, 환경 변수 `dd.trace.methods`을 사용하여 이러한 메서드를 자세히 지정하세요.

기존 `@Trace` 또는 유사한 어노테이션이 있거나 Datadog 내에서 불완전한 트레이스를 완성하기 위해 어노테이션을 사용하려면 Trace Annotations를 사용하세요.

### Datadog 트레이스 메서드 {% #datadog-trace-methods-java %}

`dd.trace.methods` 시스템 속성을 사용하면 애플리케이션 코드를 변경하지 않고도 지원되지 않는 프레임워크에 대한 가시성을 확보할 수 있습니다.

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession] -jar path/to/application.jar
```

동일한 클래스 내의 여러 함수를 트레이싱하려면 다음 구문을 사용하세요.

```text
java -javaagent:/path/to/dd-java-agent.jar -Ddd.env=prod -Ddd.service.name=db-app -Ddd.trace.methods=store.db.SessionManager[saveSession,loadSession] -jar path/to/application.jar
```

이 접근 방식과 `@Trace` 주석을 사용하는 방식의 유일한 차이점은 작업 및 리소스 이름에 대한 사용자 지정 옵션입니다. DD Trace Methods에서 `operationName`는 `trace.annotation`이고 `resourceName`는 `SessionManager.saveSession`입니다.

### 트레이스 주석 {% #trace-annotations-java %}

`dd-java-agent.jar`와 함께 실행할 때 메서드가 트레이싱되도록 하려면 메서드에 `@Trace`을 추가하세요. Agent가 연결되어 있지 않으면 이 주석은 애플리케이션에 아무런 영향을 미치지 않습니다.

Datadog의 Trace 어노테이션은 [dd-trace-api 종속성][6]을 통해 제공됩니다.

`@Trace` 어노테이션에 사용할 수 있는 인수는 다음과 같습니다.

- `operationName`: 트레이스의 작업 이름을 설정합니다(기본값: 메서드 이름).
- `resourceName`: 트레이스의 리소스 이름을 설정합니다(기본값: `operationName`과 동일한 값).
- `noParent`: 해당 메서드에서 항상 새 트레이스를 시작하려면 `true`로 설정합니다. `dd-trace-java`의 v1.22.0 이상부터 지원됩니다(기본값: `false`).

```java
import datadog.trace.api.Trace;

public class SessionManager {

    @Trace(operationName = "database.persist", resourceName = "SessionManager.saveSession")
    public static void saveSession() {
        // your method implementation here
    }
}
```

**참고**: `dd.trace.annotations` 시스템 속성을 통해 다른 트레이싱 메서드 어노테이션을 Datadog에서 `@Trace`로 인식할 수 있습니다. 이전에 코드를 데코레이팅한 경우 [TraceAnnotationsInstrumentation.java][7]에서 목록을 찾을 수 있습니다.

### 수동으로 새 스팬 생성 {% #manually-creating-a-new-span-java %}

자동 계측, `@Trace` 어노테이션 및 `dd.trace.methods` 구성 외에도 코드 블록 주위에 스팬을 프로그래밍 방식으로 생성하여 관측 가능성을 사용자 지정할 수 있습니다. 이러한 방식으로 생성된 스팬은 다른 트레이싱 메커니즘과 자동으로 통합됩니다. 즉, 트레이스가 이미 시작된 경우 수동 스팬은 호출자를 부모 스팬으로 갖게 됩니다. 마찬가지로, 래핑된 코드 블록에서 호출되는 모든 트레이싱 대상 메서드는 수동 스팬을 부모로 갖게 됩니다.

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

### 트레이서 확장 {% #extending-tracers-java %}

트레이싱 라이브러리는 확장 가능하도록 설계되었습니다. 고객은 `TraceInterceptor`이라는 사용자 지정 후처리기 작성을 고려하여 스팬을 가로채고 그에 따라 조정하거나 삭제할 수 있습니다(예: 정규식을 기반으로 함). 다음 예제는 복잡한 후처리 로직을 위해 두 개의 인터셉터를 구현합니다.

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

애플리케이션 시작 부분 근처에서 다음을 사용하여 인터셉터를 등록하세요.

```java
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new FilteringInterceptor());
datadog.trace.api.GlobalTracer.get().addTraceInterceptor(new PricingInterceptor());
```

## 트레이스 클라이언트 및 Agent 구성 {% #trace-client-agent-config-java %}

컨텍스트 전파를 위해 트레이싱 클라이언트와 Datadog Agent 모두에 추가 구성을 적용할 수 있으며, 상태 확인 등의 트레이스가 계산된 메트릭에 포함되지 않도록 하려는 경우 특정 리소스의 트레이스가 Datadog으로 전송되지 않도록 구성할 수도 있습니다.

### 헤더 추출 및 삽입을 통한 컨텍스트 전파 {% #propagating-context-java %}

헤더를 삽입하고 추출하여 분산 트레이스의 컨텍스트 전파를 구성할 수 있습니다. 자세한 내용은 [트레이스 컨텍스트 전파][8]를 참조하세요.

### 리소스 필터링 {% #resource-filtering-java %}

상태 확인과 같은 합성 트래픽의 트레이스가 Datadog에 보고되지 않도록 리소스 이름을 기준으로 트레이스를 제외할 수 있습니다. 이 구성 및 기타 보안 및 미세 조정 구성은 [Security][9] 페이지나 [Ignoring Unwanted Resources][10]에서 확인할 수 있습니다.

[13]: /ko/tracing/trace_collection/custom_instrumentation/server-side/?api_type=otel_api&prog_lang=java
[1]: /ko/tracing/glossary/#span-tags
[2]: /ko/tracing/glossary/#spans
[3]: /ko/tracing/glossary/#trace
[4]: /ko/tracing/custom_instrumentation/java/#set-tags-errors-on-a-root-span-from-a-child-span
[5]: /ko/tracing/setup/java/#compatibility
[6]: https://mvnrepository.com/artifact/com.datadoghq/dd-trace-api
[7]: https://github.com/DataDog/dd-trace-java/blob/master/dd-java-agent/instrumentation/trace-annotation/src/main/java/datadog/trace/instrumentation/trace_annotation/TraceAnnotationsInstrumentation.java#L37
[8]: /ko/tracing/trace_collection/trace_context_propagation/
[9]: /ko/tracing/security
[10]: /ko/tracing/guide/ignoring_apm_resources/
[11]: /ko/tracing/setup/java/
[12]: https://mvnrepository.com/artifact/io.opentracing/opentracing-api
