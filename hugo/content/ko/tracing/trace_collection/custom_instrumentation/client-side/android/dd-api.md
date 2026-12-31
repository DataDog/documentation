---
aliases:
- /ko/tracing/trace_collection/custom_instrumentation/android/dd-api
code_lang: dd-api
code_lang_weight: 2
description: Datadog API로 코드를 계측하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-android
  tag: 소스 코드
  text: dd-sdk-android Source code
- link: tracing/visualization/
  tag: 설명서
  text: 서비스, 리소스, 트레이스 둘러보기
title: Datadog API를 사용하는 Android 및 Android TV 사용자 지정 계측
type: multi-code-lang
---
Android 애플리케이션에서 [트레이스][1]를 Datadog으로 전송하려면 [Datadog의
`dd-sdk-android-trace` 클라이언트 측 SDK][2]를 사용하고 다음 기능을 활용하세요.

* 애플리케이션 내 작업을 위한 사용자 지정 [스팬][3]을 생성합니다.
* 전송한 각 스팬에 `context` 및 추가 사용자 지정 속성을 추가합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량 최적화

{{% otel-custom-instrumentation-lang %}}

{{% android-trace-datadog-api-waning %}}
{{% android-otel-note %}}

## 설정 {#setup}

1. `build.gradle` 파일에서 라이브러리를 종속성으로 선언하여 Gradle 종속성을 추가합니다.
   ```groovy
   dependencies {
     implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
   }
   ```
2. 애플리케이션 컨텍스트, 추적 동의 및
   [Datadog 클라이언트 토큰][4]을 통해 Datadog SDK를 초기화합니다. 보안상의 이유로 클라이언트 토큰을 사용해야 합니다. 다음 키로는
   [Datadog API 키][5]를 사용하여 Datadog SDK를 구성할 수 없습니다. 이 키가 클라이언트 측의
   Android 애플리케이션 APK 바이트 코드에 노출되기 때문입니다. 클라이언트 토큰 설정에 대한 자세한 내용은
   [클라이언트 토큰 문서][4]를 참조하세요.
   {{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
              Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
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
               clientToken = "<CLIENT_TOKEN>",
               env = "<ENV_NAME>",
               variant = "<APP_VARIANT_NAME>"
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
          Configuration configuration = new Configuration.Builder("<CLIENT_TOKEN>", "<ENV_NAME>", "<APP_VARIANT_NAME>")
            .useSite(DatadogSite.UK1)
            .build();

          Datadog.initialize(this, configuration, trackingConsent);
      }
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   GDPR 규정을 준수하려면 SDK 초기화 시 추적 동의 값이
   필요합니다.
   추적 동의는 다음 값 중 하나를 선택할 수 있습니다.
   * `TrackingConsent.PENDING`: SDK는 데이터를 수집하고 일괄 처리하지만
   전송하지는 않습니다.
   수집 엔드포인트로 전송하지 않습니다. SDK는 새로운 추적 동의 값을 기다리며, 일괄 처리된 데이터를 어떻게 처리할지
   결정합니다.
   * `TrackingConsent.GRANTED`: SDK는 데이터 수집을 시작하고 해당 데이터를 전송합니다.
   수집 엔드포인트로 전송하지 않습니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 데이터를 수집하지 않습니다. 수동으로
   로그나 트레이스를 전송할 수 없습니다.
   수동으로 전송할 수 없습니다.

   SDK 초기화 후 추적 동의를 업데이트하려면
   `Datadog.setTrackingConsent(<NEW CONSENT>)`를 호출합니다.
   SDK는 새로운 동의 값에 따라 동작을 변경합니다. 예를 들어, 현재 추적
   `TrackingConsent.PENDING`이고 이를 다음과 같이 업데이트하는 경우:
   * `TrackingConsent.GRANTED`: SDK는 현재 일괄 처리된 모든 데이터와 향후 데이터를 직접
   데이터 수집 엔드포인트로 전송합니다.
   * `TrackingConsent.NOT_GRANTED`: SDK는 일괄 처리된 모든 데이터를 삭제하고 향후 데이터를
   수집하지 않습니다.

   **참고**: 초기화에 필요한 자격 증명에는 애플리케이션 변형 이름이
   필수이며, `BuildConfig.FLAVOR` 값을 사용해야 합니다(변형 이름이 없는 경우 빈 문자열 사용)
   . 이는 빌드 시 올바른 ProGuard `mapping.txt` 파일이
   자동으로 업로드되어 난독화가 해제된 RUM 오류 스택 트레이스를 조회할 수 있게 해주므로 중요합니다. 자세한 정보는
   [Android 소스 매핑 파일 업로드 가이드][7]를 참조하세요.

   유틸리티 메서드 `isInitialized`를 사용하여 SDK가 제대로 초기화되었는지 확인합니다.

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```

   애플리케이션을 작성할 때 `setVerbosity` 메서드를 호출하여 개발 로그를 활성화할 수 있습니다.
   그러면 라이브러리의 모든 내부 메시지 가운데, 우선순위가 제공된 수준과 같거나 높은 메시지가
   Android의 Logcat에 기록됩니다.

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
   TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
   Trace.enable(traceConfig);
   ```
   {{% /tab %}}
   {{< /tabs >}}
4. `DatadogTracer`를 구성하고 등록합니다. 일반적으로
   애플리케이션의 `onCreate()` 메서드에서 한 번만 수행하면 됩니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   import com.datadog.android.trace.GlobalDatadogTracer
   import com.datadog.android.trace.DatadogTracing

   GlobalDatadogTracer.registerIfAbsent(
     DatadogTracing.newTracerBuilder()
       .build()
   )
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   import com.datadog.android.trace.GlobalDatadogTracer;
   import com.datadog.android.trace.DatadogTracing;

   GlobalDatadogTracer.registerIfAbsent(
     DatadogTracing.newTracerBuilder(Datadog.getInstance()).build()
   );
   ```
   {{% /tab %}}
   {{< /tabs >}}

5. (선택 사항) - SDK의 워크로드를 최적화하려면 부분 플러시 임계값을 설정합니다. 기준은
   애플리케이션이 생성하는 스팬 수입니다. 라이브러리는 완료된 스팬 수가 임계값을 초과할 때까지 기다린 후
   디스크에 기록합니다. 이 값을 `1`로 설정하면 각 스팬이 완료되는 즉시
   기록됩니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = DatadogTracing.newTracerBuilder()
     .withPartialFlushMinSpans(10)
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = DatadogTracing.newTracerBuilder(Datadog.getInstance())
     .withPartialFlushMinSpans(10)
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

6. 다음 메서드를 사용하여 사용자 지정 스팬을 시작합니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME>").start();
   // Do something ...
   // ...
   // Then when the span should be closed
   span.finish();
   ```
   {{% /tab %}}
   {{< /tabs >}}
7. 동기 호출에서 스코프 사용:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try {
     val scope = tracer.activateSpan(span)
     scope?.use {
       // Do something ...
       // ...
       // Start a new Scope
       val childSpan = tracer.buildSpan("<SPAN_NAME2>").start()
       try {
         val innerScope = tracer.activateSpan(childSpan).use { innerScope ->
           // Do something ...
         }
       } catch (e: Throwable) {
         childSpan.logThrowable(e)
       } finally {
         childSpan.finish()
       }
     }
   } catch (e: Throwable) {
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
     DatadogScope scope = tracer.activateSpan(span);
     try {
       // Do something ...
       // ...
       // Start a new Scope
       DatadogSpan childSpan = tracer.buildSpan("<SPAN_NAME2>").start();
       try {
         DatadogScope innerScope = tracer.activateSpan(childSpan);
         try {
           // Do something ...
         }
         finally {
           innerScope.close();
         }
       } catch (Throwable e) {
         childSpan.logThrowable(e);
       } finally {
         childSpan.finish();
       }
     }
     finally {
       scope.close();
     }
   } catch (Throwable e){
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}

8. 비동기 호출에서 스코프 사용:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val span = tracer.buildSpan("<SPAN_NAME1>").start()
   try {
     val scope = tracer.activateSpan(span)
     scope.use {
       // Do something ...
       Thread {
         // Step 2: reactivate the Span in the worker thread
         tracer.activateSpan(span).use {
           // Do something ...
         }
       }.start()
     }
   } catch (e: Throwable) {
     span.logThrowable(e)
   } finally {
     span.finish()
   }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME1>").start();
   try {
       DatadogScope scope = tracer.activateSpan(span);
       try {
           // Do something ...
           new Thread(() ->{
               // Step 2: reactivate the Span in the worker thread
               DatadogScope scopeContinuation = tracer.activateSpan(span);
               try {
                   // Do something
               } finally {
                   scope.close();
               }
           }).start();

       } finally {
           scope.close();
       }
   } catch (Throwable e) {
         span.logThrowable(e);
   } finally {
         span.finish();
   }
   ```
   {{% /tab %}}
   {{< /tabs >}}
9. (선택 사항) 환경 간에 트레이스를 수동으로 분산하려면(예: 프론트엔드에서
   백엔드로):
   1. 클라이언트 요청에 트레이서 컨텍스트를 주입합니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val span = tracer.buildSpan("<SPAN_NAME>").start()
   val tracedRequestBuilder = Request.Builder()
   tracer.propagate().inject<Request.Builder?>(
     span.context(),
     tracedRequestBuilder
   ) { builder, key, value ->
     builder?.addHeader(key, value)
   }
   val request = tracedRequestBuilder.build()
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpan span = tracer.buildSpan("<SPAN_NAME>").start();
   Request.Builder tracedRequestBuilder = new Request.Builder();
   tracer.propagate().inject(
     span.context(),
     tracedRequestBuilder,
     new Function3<Request.Builder,String,String,Unit>(){
       @Override
       public Unit invoke(Request.Builder builder, String key, String value) {
         builder.addHeader(key, value);
         return Unit.INSTANCE;
       }
     });
   Request request = tracedRequestBuilder.build();
   // Dispatch the request and finish the span after.
   ```
   {{% /tab %}}
   {{< /tabs >}}
   1. 서버 코드의 헤더에서 클라이언트 트레이서 컨텍스트를 추출합니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracer = GlobalDatadogTracer.get()
   val extractedContext = tracer.propagate()
     .extract(request) { carrier, classifier ->
       val headers = carrier.headers.toMultimap()
         .map { it.key to it.value.joinToString(";") }
         .toMap()

       for ((key, value) in headers) classifier(key, value)
     }

   val serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").withParentContext(extractedContext).start()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   DatadogTracer tracer = GlobalDatadogTracer.get();
   DatadogSpanContext extractedContext = tracer.propagate()
     .extract(request,
       new Function2<Request, Function2<? super String, ? super String, Boolean>, Unit>() {
         @Override
         public Unit invoke(
           Request carrier,
           Function2<? super String, ? super String, Boolean> classifier
         ) {
           request.headers().forEach(pair -> {
             String key = pair.component1();
             String value = pair.component2();

             classifier.invoke(key, value);
           });

           return Unit.INSTANCE;
         }
       });
   DatadogSpan serverSpan = tracer.buildSpan("<SERVER_SPAN_NAME>").withParentContext(extractedContext).start();
   ```
   {{% /tab %}}
   {{< /tabs >}}

   **참고**: OkHttp 클라이언트를 사용하는 코드 베이스의 경우, Datadog은
   [구현](#okhttp)을 제공합니다.

10. (선택 사항) 스팬과 함께 추가 태그 제공:
    ```kotlin
    span.setTag("http.url", url)
    ```
11. (선택 사항) 스팬에 오류가 있는 것으로 표시하려면 해당 메서드를 사용하여 기록합니다.
    ```kotlin
    span.logThrowable(throwable)
    ```
    ```kotlin
    span.logErrorMessage(message)
    ```
12. 배치 처리 전에 스팬 이벤트의 일부 속성을 수정해야 한다면
    Trace 기능을 활성화할 때 `SpanEventMapper` 구현을 제공하면 됩니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val traceConfig = TraceConfiguration.Builder()
     // ...
     .setEventMapper(spanEventMapper)
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   TraceConfiguration config = new TraceConfiguration.Builder()
     // ...
     .setEventMapper(spanEventMapper)
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

## 코틀린 확장 {#kotlin-extensions}

### 스팬 내 람다 실행 {#running-a-lambda-within-a-span}

특정 람다의 성능을 모니터링하려면 `withinSpan()` 메서드를 사용할 수 있습니다. 기본적으로 하나의
스팬에 대한 범위가 생성되지만, `activate`
매개변수를 false로 설정하여 이 동작을 비활성화할 수 있습니다.

```kotlin
import com.datadog.android.trace.withinSpan
import com.datadog.android.trace.api.span.DatadogSpan

withinSpan("<SPAN_NAME>", parentSpan, activate) {
  // Your code here
}
```

### SQLite 트랜잭션 추적 {#tracing-sqlite-transaction}

`SQLiteDatabase`를 사용하여 데이터를 로컬에 저장하는 경우 데이터베이스 트랜잭션을
다음 메서드로 추적할 수 있습니다.

```kotlin
import com.datadog.android.trace.sqlite.transactionTraced
import android.database.sqlite.SQLiteDatabase

sqliteDatabase.transactionTraced("<SPAN_NAME>", isExclusive) { database ->
  // Your queries here
  database.insert("<TABLE_NAME>", null, contentValues)

  // Decorate the Span
  setTag("<TAG_KEY>", "<TAG_VALUE>")
}
```

이 메서드는 `core-ktx` AndroidX 패키지에서 제공하는 `SQLiteDatabase.transaction` 메서드와 동일하게 작동하며,
스팬 작업 이름만 필요합니다.

## Integrations {#integrations}

수동 추적 외에도 Datadog SDK는 다음 통합을 제공합니다.

### OkHttp {#okhttp}

OkHttp 요청을 추적하려면 제공된 [Interceptor][6]( 라이브러리에
`dd-sdk-android-okhttp`포함됨)를 다음과 같이 추가할 수 있습니다.

1. `dd-sdk-android-okhttp`모듈 수준의
   `build.gradle` 파일에  라이브러리의 Gradle 종속성을 추가합니다.
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```
2. `OkHttpClient`에 `DatadogInterceptor`를 추가합니다.
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val tracedHosts = listOf("example.com", "example.eu")
   val okHttpClient = OkHttpClient.Builder()
     .addInterceptor(
       DatadogInterceptor.Builder(tracedHosts)
         .setTraceSampleRate(20f)
         .build()
     )
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
   OkHttpClient okHttpClient = new OkHttpClient.Builder()
     .addInterceptor(
       new DatadogInterceptor.Builder(tracedHosts)
         .setTraceSampleRate(20f)
         .build()
     )
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

이는 OkHttpClient에서 처리하는 각 요청(제공된 호스트와 일치하는 요청)에 대해 스팬을 생성하며,
모든 관련 정보(URL, 메서드, 상태 코드, 오류)가 자동으로 채워지고,
Datadog 내에서 통합된 추적을 얻기 위해 추적 정보를 백엔드로 전파합니다.

네트워크 트레이스는 조정 가능한 샘플링 비율로 수집됩니다. 100% 샘플링이
기본적으로 적용됩니다.

인터셉터는 애플리케이션 수준에서 요청을 추적합니다. 또한 네트워크 수준에 `TracingInterceptor`를
추가하여 리디렉션을 따라갈 때와 같은 상황에서 더 자세한 정보를 얻을 수 있습니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val tracedHosts = listOf("example.com", "example.eu")
val okHttpClient = OkHttpClient.Builder()
  .addInterceptor(
    DatadogInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .addNetworkInterceptor(
    TracingInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(100f)
      .build()
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
List<String> tracedHosts = Arrays.asList("example.com", "example.eu");
OkHttpClient okHttpClient = new OkHttpClient.Builder()
  .addInterceptor(
    new DatadogInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .addNetworkInterceptor(
    new TracingInterceptor.Builder(tracedHosts)
      .setTraceSampleRate(20f)
      .build()
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

이 경우 특정 요청에 대해 업스트림 인터셉터가 내린 추적 샘플링 결정은
다운스트림 인터셉터에도 그대로 적용됩니다.

OkHttp 요청이 실행되는 방식(스레드 풀 사용) 때문에 요청 스팬은
요청을 트리거한 스팬과 자동으로 연결되지 않습니다. 에 부모
스팬을 `OkHttp Request.Builder`수동으로 지정할 수 있습니다. 방법은 `Request.Builder.parentSpan` 확장
메서드를 사용하는 것입니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val request = Request.Builder()
  .url(requestUrl)
  .parentSpan(parentSpan)
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
Request.Builder requestBuilder = new Request.Builder()
  .url(requestUrl);
Request request = OkHttpRequestExtKt
  .parentSpan(requestBuilder, parentSpan)
  .build();
```
{{% /tab %}}
{{< /tabs >}}

**참고**:

* 여러 인터셉터를 사용하는 경우 이 인터셉터를 가장 먼저 호출해야 합니다.
* Datadog 구성에서 사용자 지정 추적 헤더 유형을 정의하고
  `GlobalDatadogTracer`에 등록된 SDK를 사용하는 경우, 동일한 추적 헤더 유형을 사용 중인
  트레이서에도 설정해야 합니다.

### Cronet {#cronet}

OkHttp 대신 Cronet을 사용하는 경우 `CronetEngine`을 계측하여 분산
추적을 수행할 수 있습니다.

1. 모듈 수준 `build.gradle` 파일에 Gradle 종속성을 추가합니다.
   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
   }
   ```
2. `CronetEngine.Builder` 계측:
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   val cronetEngine = CronetEngine.Builder(context)
     .configureDatadogInstrumentation(
       apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
         tracedHosts = listOf("example.com", "example.eu")
       )
     )
     .build()
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   CronetEngine.Builder builder = new CronetEngine.Builder(context);
   CronetEngine cronetEngine = CronetIntegrationPluginKt
     .configureDatadogInstrumentation(
       builder,
       null,
       new ApmNetworkInstrumentationConfiguration(
         Arrays.asList("example.com", "example.eu")
       )
     )
     .build();
   ```
   {{% /tab %}}
   {{< /tabs >}}

이는 제공된 호스트와 일치하는 `CronetEngine`에서 처리하는 각 요청과 관련하여 스팬을 생성합니다.
 모든 관련 정보(URL, 메서드, 상태 코드, 오류)가 자동으로 채워지며,
추적 정보가 백엔드로 전파됩니다.

#### 리디렉션 추적 {#tracing-redirects}

기본적으로 추적은 애플리케이션 수준에서 적용됩니다. 리디렉션된 요청도 추적하려면,
추적 범위를 `ALL`로 설정하세요.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu"),
    )
    .setTraceScope(ApmNetworkTracingScope.ALL)
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    null,
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setTraceScope(ApmNetworkTracingScope.ALL)
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

#### 헤더 전파 전용 {#header-propagation-only}

로컬 스팬을 생성하지 않고 트레이스 헤더를 전파하려면 헤더 전파 전용 모드를 사용하세요.

**참고**: 이 모드를 사용하려면 RUM을 활성화해야 합니다. 리소스 추적은 RUM에서 처리되기 때문입니다.
instrumentation. `RumNetworkInstrumentationConfiguration`을 제공해야 하는 위치는
`configureDatadogInstrumentation` 호출입니다.

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    rumInstrumentationConfiguration = RumNetworkInstrumentationConfiguration(),
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu")
    ).setHeaderPropagationOnly()
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    new RumNetworkInstrumentationConfiguration(),
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setHeaderPropagationOnly()
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

#### 샘플링 비율 {#sampling-rate}

트레이스 샘플링 속도 구성:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val cronetEngine = CronetEngine.Builder(context)
  .configureDatadogInstrumentation(
    apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
      tracedHosts = listOf("example.com", "example.eu")
    ).setTraceSampleRate(20f)
  )
  .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
CronetEngine.Builder builder = new CronetEngine.Builder(context);
CronetEngine cronetEngine = CronetIntegrationPluginKt
  .configureDatadogInstrumentation(
    builder,
    null,
    new ApmNetworkInstrumentationConfiguration(
      Arrays.asList("example.com", "example.eu")
    ).setTraceSampleRate(20f)
  )
  .build();
```
{{% /tab %}}
{{< /tabs >}}

**알려진 제한 사항**:
* Cronet API 제한으로 인해 리디렉션된 요청에 대해서는 트레이스 헤더가 전파되지 않습니다.
* 재시도는 계측이 불가합니다.

## 일괄 처리 수집 {#batch-collection}

모든 스팬은 먼저 로컬 장치에 일괄 저장됩니다. 각 배치는 수집
사양을 따릅니다. 네트워크를 사용할 수 있고 배터리가 충분할 때 전송되어,
Datadog SDK가 최종 사용자의 경험에 영향을 주지 않도록 합니다. 애플리케이션이 포그라운드에 있는 동안 네트워크를 사용할 수 없거나
데이터 업로드가 실패하면 배치는 성공적으로 전송될 때까지
보관됩니다.

따라서 사용자가 오프라인 중에 애플리케이션을 열어도 데이터 손실이 없습니다.

디스크에 저장된 데이터가 너무 오래되면 자동으로 삭제되어 SDK가
디스크 공간을 너무 많이 사용하지 않도록 합니다.

## 초기화 {#initialization}
`DatadogTracerBuilder`의 다음 메서드는 `DatadogTracer` 초기화 과정에서 사용할 수 있습니다.

| 메서드                                            | 설명                                                                                                                                                                                  |
|---------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `withServiceName(<SERVICE_NAME>)	`                | 값을 `service`설정합니다.                                                                                                                                                             |
| `withPartialFlushMinSpans(<INT>)`                 | 이 임계값에 도달하면(특정 개수의 스팬이 `<INT>` 닫힌 상태로 대기 중인 경우), 플러시 메커니즘이 트리거되고 보류 상태의 모든 닫힌 스팬이 처리되어 수집 포인트로 전송됩니다. |
| `withTag(<KEY>, <VALUE>)`                         | Tracer를 통해 생성된 스팬에 추가할 `<KEY>:<VALUE>` 태그 쌍을 설정합니다.                                                                                                               |
| `setBundleWithRumEnabled(true)`                   | 를 `true`로 설정하면 현재 RUM View 정보로 스팬을 보강할 수 있습니다. 이를 통해 RUM 탐색기에서 특정 View 수명 주기에 생성된 모든 스팬을 확인할 수 있습니다.   |
| `withSampleRate(<FLOAT>)`                         | 수집할 트레이스의 백분율을 정의하려면 `0-100` 값을 설정합니다.                                                                                                                           |
| `withTracingHeadersTypes(Set<TracingHeaderType>)` | Tracer를 통해 주입될 수 있는 트레이스 헤더 스타일을 설정합니다.                                                                                                                           |
| `setTraceRateLimit(<INT>)`                        | 트레이스 속도 제한을 설정합니다. 이는 허용되는 초당 최대 트레이스 수입니다.                                                                                            |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/visualization/#trace

[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace

[3]: /ko/tracing/visualization/#spans

[4]: /ko/account_management/api-app-keys/#client-tokens

[5]: /ko/account_management/api-app-keys/#api-keys

[6]: https://square.github.io/okhttp/interceptors/

[7]: /ko/error_tracking/frontend/mobile/android/?tab=us#upload-your-mapping-file