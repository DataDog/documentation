---
aliases:
- /ko/tracing/trace_collection/custom_instrumentation/android/otel
code_lang: otel
code_lang_weight: 1
description: OpenTelemetry API를 사용하여 Android 및 Android TV 애플리케이션을 계측하고 Datadog으로 트레이스를
  전송하세요.
further_reading:
- link: tracing/glossary/
  tag: 설명서
  text: 서비스, 리소스, 트레이스 둘러보기
- link: /opentelemetry/guide/otel_api_tracing_interoperability
  tag: 설명서
  text: OpenTelemetry API 상호 운용성 및 Datadog의 계측된 트레이스
title: OpenTelemetry API를 사용하는 Android 및 Android TV 커스텀 계측
type: multi-code-lang
---
{{% otel-custom-instrumentation-lang %}}

## 요구 사항 및 제한 사항 {#requirements-and-limitations}

- [dd-sdk-android-trace][1] 및 [dd-sdk-android-trace-otel][2] 종속성을 다운로드해야 하며, 버전은
2.11.0 이상이어야 합니다.

## 설정 {#setup}

1. [Android Trace][1] 및 [Android Trace OpenTelemetry][2] 종속성을 **애플리케이션 모듈의** `build.gradle` 파일에 추가하세요.


```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-trace-otel:x.x.x"
    //(...)
}
```

**참고**: Android API 레벨 24 미만을 타겟팅하는 경우 `build.gradle` 파일에 다음 줄을 추가하여 디슈가링(desugaring)을 활성화하세요.

```groovy
android {
    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        // ...
    }

    dependencies {
        coreLibraryDesugaring "com.android.tools:desugar_jdk_libs:[latest_version]"
        // ...
    }
}
```

2. 애플리케이션 컨텍스트, 추적 동의 및 [Datadog 클라이언트 토큰][4]을 사용하여 Datadog SDK를 초기화하세요. 보안상의 이유로 Datadog SDK를 구성할 때는 [Datadog API 키][5]가 아닌 클라이언트 토큰을 사용해야 합니다.


{{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                 clientToken = <CLIENT_TOKEN>,
                 env = <ENV_NAME>,
                 variant = <APP_VARIANT_NAME>
            ).build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="eu" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.EU1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.EU1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us3" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US3)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US3)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us5" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US5)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US5)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="gov" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US1_FED)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US1_FED)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

{{< site-region region="gov2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US2_FED)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US2_FED)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.AP1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.AP1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.AP2)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.AP2)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="uk1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.UK1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.UK1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   GDPR을 준수하기 위해 SDK는 초기화 시 추적 동의 값이 필요합니다.
   추적 동의 값은 다음 중 하나입니다([추적 동의 참조][6]).
   * `TrackingConsent.PENDING`: SDK는 데이터 수집 및 일괄 처리를 시작하지만 데이터 수집 엔드포인트로 전송하지는 않습니다.
     수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지 결정합니다.
   * `TrackingConsent.GRANTED`: SDK는 데이터 수집을 시작하고 해당 데이터를 데이터 수집 엔드포인트로 전송합니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 로그, 트레이스 또는
     수동으로 전송할 수 없습니다.

   SDK 초기화 후 추적 동의를 업데이트하려면 `Datadog.setTrackingConsent(<NEW CONSENT>)`를 호출하세요.
   SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적 동의가 `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:
   * `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 데이터 수집 엔드포인트로 직접 전송합니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 일괄 처리된 모든 데이터를 삭제하고 향후 데이터를 수집하지 않습니다.

   유틸리티 메서드 `isInitialized`를 사용하여 SDK가 제대로 초기화되었는지 확인합니다.

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```
   애플리케이션을 작성할 때 `setVerbosity` 메서드를 호출하여 개발 로그를 활성화할 수 있습니다. 라이브러리의 모든 내부 메시지 가운데, 우선순위가 제공된 수준과 같거나 높은 메시지가 Android의 Logcat에 기록됩니다.
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. 트레이스 기능 구성 및 활성화

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val traceConfig = TraceConfiguration.Builder().build()
Trace.enable(traceConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
final TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
Trace.enable(traceConfig);
```
{{% /tab %}}
{{< /tabs >}}

4. Datadog SDK는 [OpenTelemetry 표준][18]을 구현합니다. `OtelTracerProvider`을 생성하고 `onCreate()` 메서드에서 `GlobalOpenTelemetry`에 `OpenTelemetrySdk`을 등록하세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
GlobalOpenTelemetry.set(object : OpenTelemetry {
    private val tracerProvider = OtelTracerProvider.Builder()
        .setService([BuildConfig.APPLICATION_ID])
        .build()

    override fun getTracerProvider(): TracerProvider {
        return tracerProvider
    }

    override fun getPropagators(): ContextPropagators {
        return ContextPropagators.noop()
    }
})
// and later on if you want to access the tracer
val tracer = GlobalOpenTelemetry.get().getTracer(instrumentationName = "<instrumentation_name>")
```
{{% /tab %}}
{{% tab "Java" %}}

```java
GlobalOpenTelemetry.set(new OpenTelemetry() {
    private final TracerProvider tracerProvider = new OtelTracerProvider.Builder()
            .setService(BuildConfig.APPLICATION_ID)
            .build();

    @Override
    public TracerProvider getTracerProvider() {
        return tracerProvider;
    }

    @Override
    public ContextPropagators getPropagators() {
        return ContextPropagators.noop();
    }
});
// and later on if you want to access the tracer
final Tracer tracer = GlobalOpenTelemetry.get().getTracer("<instrumentation_name>");
```
{{% /tab %}}
{{< /tabs >}}

**참고**: `GlobalOpenTelemetry.set` API가 프로세스당 한 번만 호출되는지 확인하세요. 그렇지 않으면 `TracerProvider`을 생성하여 프로젝트에서 싱글톤으로 사용할 수 있습니다.

**참고**: `setService` 메서드는 트레이서 공급자의 서비스 이름을 설정하는 데 사용됩니다. 서비스 이름은 Datadog UI에서 애플리케이션을 식별하는 데 사용됩니다. `GlobalOpenTelemetry`을 사용하여 `TracerProvider`의 단일 인스턴스를 유지하거나 자체 인스턴스를 생성하여 필요에 따라 애플리케이션 코드에서 사용할 수 있습니다.

5. OpenTelemetry API로 코드를 계측하세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val span = tracer.spanBuilder(spanName = "<span_name>").startSpan()
// do something you want to measure ...
// ... then, when the operation is finished:
span.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span span = tracer.spanBuilder("<span_name>").startSpan();
// do something you want to measure ...
// ... then, when the operation is finished:
span.end();
```
{{% /tab %}}
{{< /tabs >}}

6. (선택 사항) 스팬 간의 자식-부모 관계 설정:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val childSpan = tracer.spanBuilder(spanName = "response decoding")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan()

// ... do your logic here ...
childSpan.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span childSpan = tracer.spanBuilder("<span_name>")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan();

// ... do your logic here ...
childSpan.end();
```
{{% /tab %}}
{{< /tabs >}}

7. (선택 사항) 스팬과 함께 추가 속성 제공:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
tracer.spanBuilder(spanName = "<span_name>").setAttribute(key = "<key_name>", value = <key_value>).startSpan()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
tracer.spanBuilder("<span_name>").setAttribute("<key_name>", <key_value>).startSpan();
```
{{% /tab %}}
{{< /tabs >}}

8. (선택 사항) 스팬에 오류 연결:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
span.setStatus(StatusCode.ERROR, description = "<error_description>")

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
span.setStatus(StatusCode.ERROR, "<error_description>");

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{< /tabs >}}

9. (선택 사항) 스팬에 스팬 링크 추가:

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val linkedSpan = tracer.spanBuilder(spanName = "linked span").startSpan()
linkedSpan.end()

val spanWithLinks = tracer.spanBuilder(spanName = "span with links")
    .addLink(spanContext = linkedSpan.spanContext)
    .startSpan()
spanWithLinks.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span linkedSpan = tracer.spanBuilder("linked span").startSpan();
linkedSpan.end();

final Span spanWithLinks = tracer.spanBuilder("span with links")
        .addLink(linkedSpan.getSpanContext())
        .startSpan();
spanWithLinks.end();
```
{{% /tab %}}
{{< /tabs >}}

10. (선택 사항) RUM의 OkHttp 요청 주위에 생성된 스팬에 로컬 부모 스팬 추가:

먼저 프로젝트 종속성에 OpenTelemetry OkHttp 확장 모듈을 추가해야 합니다.

```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-okhttp-otel:x.x.x"
    //(...)
}
```

`OkHttp` `Request`을 생성한 후 요청에 부모 스팬을 연결할 수 있습니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val parentSpan = tracer.spanBuilder(spanName = "parent span").startSpan()
parentSpan.end()
val request = Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span parentSpan = tracer.spanBuilder("parent span").startSpan();
parentSpan.end();
final Request request = new Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

11. (선택 사항) RxJava

RxJava 스트림 내에서 연속적인 추적을 제공하려면 아래 단계를 따라야 합니다.
1. [OpenTelemetry for RxJava][19] 종속성을 프로젝트에 추가하고 **Readme** 파일에서
   for instructions. 예를 들어, 연속적인 추적을 위해 다음을 추가합니다.
   ```kotlin
   TracingAssembly.enable()
   ```
2. 그런 다음 프로젝트에서 Observable이 구독될 때 범위를 열고 완료될 때 닫으세요. 모든 스팬
   스트림 연산자 내부에서 생성된 스팬은 이 범위(상위 스팬) 내에 표시됩니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
Single.fromSupplier { }
  .subscribeOn(Schedulers.io())
  .map {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    // ...
    span.end()
  }
  .doOnSubscribe {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    spanScope = span.makeCurrent()
  }
  .doFinally {
    Span.current()?.end()
    spanScope?.close()
  }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
Single.fromSupplier({})
  .subscribeOn(Schedulers.io())
  .map(data -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        // ...
        span.end();
        // ...
  })
  .doOnSubscribe(disposable -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        Scope spanScope = span.makeCurrent();
        scopeStorage.set(spanScope);
  })
  .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
  });
```
{{% /tab %}}
{{< /tabs >}}

12. (선택 사항) RxJava + Retrofit
네트워크 요청에 Retrofit을 사용하는 RxJava 스트림 내의 연속적인 추적을 위해:
    * [Datadog Interceptor](#okhttp) 구성
    * 네트워크 요청에 동기식 Observable을 사용하려면 [Retrofit RxJava][20] 어댑터를 사용하세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
new Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

* 다음과 같이 Rx 스트림 주위에 범위를 여세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map {
        // ...
    }
    .doOnSuccess {
        localDataSource.persistData(it)
    }
    .doOnSubscribe {
        val span = GlobalOpenTelemetry.get().getTracer("...")
          .spanBuilder("<YOUR_OP_NAME>")
          .startSpan()
        spanScope = span.makeCurrent()
    }
    .doFinally {
        Span.current()?.end()
        spanScope?.close()
    }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map(data -> {
        // ...
    })
    .doOnSuccess(data -> {
        localDataSource.persistData(data);
    })
    .doOnSubscribe(disposable -> {
         final Span span = GlobalOpenTelemetry.get().getTracer("...")
           .spanBuilder("<YOUR_OP_NAME>")
           .startSpan();
         Scope spanScope = span.makeCurrent();
         scopeStorage.set(spanScope);
    })
    .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
    });
```
{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace-otel
[3]: https://app.datadoghq.com/rum/application/create
[4]: /ko/account_management/api-app-keys/#client-tokens
[5]: /ko/account_management/api-app-keys/#api-keys
[6]: /ko/real_user_monitoring/setup/install/?platform=android
[7]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[8]: https://opentelemetry.io/docs/concepts/signals/traces/#span-links
[9]: https://opentelemetry.io/docs/concepts/signals/traces/#attributes
[10]: https://opentelemetry.io/docs/concepts/signals/traces/#span-events
[11]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-processor
[12]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-exporter
[13]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[14]: /ko/account_management/api-app-keys/#client-tokens
[15]: /ko/account_management/api-app-keys/#api-keys
[16]: /ko/real_user_monitoring/setup/install/?platform=android
[17]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[18]: https://opentelemetry.io/docs/concepts/signals/traces/
[19]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/rxjava
[20]: https://github.com/square/retrofit/tree/master/retrofit-adapters/rxjava3